// public/script.js

// Esta função será chamada assim que a página carregar
document.addEventListener('DOMContentLoaded', () => {
    carregarUsuarios();
});

async function carregarUsuarios() {
    try {
        // 1. Fazer uma requisição GET para a nossa API no backend
        const response = await fetch('/api/usuarios');
        const usuarios = await response.json();

        // 2. Pegar a referência do corpo da tabela (tbody)
        const tabelaBody = document.querySelector('#tabela-usuarios tbody');
        tabelaBody.innerHTML = ''; // Limpa a tabela antes de preencher

        // 3. Iterar sobre os usuários e criar as linhas da tabela
        usuarios.forEach(usuario => {
            const tr = document.createElement('tr');

            tr.innerHTML = `
                <td>${usuario.id}</td>
                <td>${usuario.nome}</td>
                <td>${usuario.email}</td>
                <td>${usuario.usuario}</td>
            `;

            tabelaBody.appendChild(tr);
        });

    } catch (error) {
        console.error('Erro ao carregar usuários:', error);
    }
}