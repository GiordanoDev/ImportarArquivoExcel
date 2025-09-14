// db.js
const mysql = require('mysql2/promise');

// Crie um "pool" de conexões para reutilizar conexões e melhorar a performance
const pool = mysql.createPool({
    host: 'localhost',
    user: 'root', // ou o usuário do seu MySQL
    password: '', // sua senha do MySQL
    database: 'importador_db',
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0
});

console.log("Pool de conexões com o MySQL criado com sucesso!");

module.exports = pool;