-- Cria um novo banco de dados (se ainda não existir)
CREATE DATABASE IF NOT EXISTS importador_db;

-- Seleciona o banco de dados para uso
USE importador_db;

-- Cria a tabela de usuários
CREATE TABLE IF NOT EXISTS usuarios (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nome VARCHAR(100) NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    usuario VARCHAR(50) UNIQUE NOT NULL,
    senha VARCHAR(255) NOT NULL, -- Aumentado para armazenar o hash da senha
    data_cadastro TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

select * from usuarios;