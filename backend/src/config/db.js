import mysql from 'mysql2/promise'; // Connects Node.js to MySQL
import dotenv from 'dotenv';

dotenv.config();

const pool = mysql.createPool({ //Creates reusable database connections
    host: process.env.DB_HOST,//Reads configuration from .env
    port: Number(process.env.DB_PORT || 3306),
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,

    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0
});

export default pool;
