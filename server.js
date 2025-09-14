const express = require('express'); //módulo para o servidor gerenciar rotas e requisições e respostas
const path = require('path'); // trabalhar com caminhos de arquivo localizar diretorios arquivos estáticos
const multer = require('multer'); // nos ajuda a trabalhar com upload de arquivos 
const xlsx = require('xlsx'); //biblioteca para ler arquivo excel e converter para Json
const bcrypt = require('bcrypt'); //Criptografia de senha no banco de dados
const db = require('./db'); // importando o arquivo (função) de conexão com o banco de dados

// 2. Configurações iniciais
const app = express(); // iniciando nosso servidor
const PORT = 3000; // porta que desejamos utilizar para o nosso servidor

// Servir arquivos estáticos da pasta 'public'
app.use(express.static(path.join(__dirname, 'public')));

const storage = multer.memoryStorage(); // faz com que o multer armazene o arquivo enviado na memória ram
const upload = multer({ storage: storage }); // criando uma instância do multer para ser utilizada com as
//configurações definidas - salvar o arquivo na memória ram.

//definindo a rota upload do tipo post - indicando que queremos cadastrar algo
//multer começa a trabalhar, processando um único arquivo (single) que veio através do formulário
//que possui o input com o name arquivo_excel 
//Se a importação ocorrer com sucesso, ele adiciona as informações em req.file
app.post('/upload', upload.single('arquivo_excel'), async (req, res) => {
    
    //Verificando se o usuário escolheu um arquivo ou não
    if (!req.file) {//Se não escolheu nenhum arquivo, mostre o erro abaixo
        return res.status(400).send('Nenhum arquivo enviado.');
    }
    //caso o usuário escolheu o arquivo com sucesso, iremos seguir com a lógica.
    try {
        //iremos pegar o arquivo excel ler os dados brutos do arquivo que está em memória
        //e converter em uma representação da planilha - Workbook
        const workbook = xlsx.read(req.file.buffer, { type: 'buffer' });
        //Pega o nome da primeira aba da planilha - 1 arquivo excel pode possuir várias planilhas
        //iremos pegar a primeira planilha do arquivo excel
        const sheetName = workbook.SheetNames[0];
        //Acessando os dados da primeira planilha.
        const sheet = workbook.Sheets[sheetName];
        
        //Convertendo os dados da planilha em um arquivo Json de forma organizada
        const data = xlsx.utils.sheet_to_json(sheet);
        
        //Agora que possuimos os dados em formato Json, precisamos processar cada informação
        //realizar uma ação - no caso cadastrar cada informação no banco de dados
        //vamos iterar cada linha com os dados
        for (const row of data) {
            //criando as variáveis para armazenar as informações
            const { Nome, 'E-mail': Email, Usuario, Senha } = row;

            // Criptografa a senha antes de salvar no banco
            const saltRounds = 10;
            const senhaHash = await bcrypt.hash(String(Senha), saltRounds);

            // Monta a query SQL para inserir o usuário
            const query = 'INSERT INTO usuarios (nome, email, usuario, senha) VALUES (?, ?, ?, ?)';
            
            // Tenta inserir, ignorando se já existir um usuário/email duplicado
            try {
                await db.query(query, [Nome, Email, Usuario, senhaHash]);
            } catch (error) {
                // Chave duplicada (UNIQUE)
                if (error.code === 'ER_DUP_ENTRY') {
                    console.log(`Usuário duplicado ignorado: ${Email} ou ${Usuario}`);
                } else {
                    throw error; // Lança outros erros
                }
            }
        }
        
        // Redireciona de volta para a página inicial após o sucesso
        res.redirect('/?sucesso=true');

    } catch (error) {
        console.error('Erro ao processar o arquivo:', error);
        res.status(500).send('Erro ao processar o arquivo.');
    }
});

// 4. Rota de API para buscar todos os usuários do banco
app.get('/api/usuarios', async (req, res) => {
    try {
        // Query para selecionar os usuários. NUNCA selecione a senha!
        const [rows] = await db.query('SELECT id, nome, email, usuario FROM usuarios ORDER BY id');
        res.json(rows);
    } catch (error) {
        console.error('Erro ao buscar usuários:', error);
        res.status(500).json({ error: 'Erro interno do servidor' });
    }
});


// 5. Iniciar o servidor
app.listen(PORT, () => {
    console.log(`Servidor rodando em http://localhost:${PORT}`);
});