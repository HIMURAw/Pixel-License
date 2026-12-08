const mysql = require('mysql2');
const config = require('../config.json');

// A pool reconnects by itself; a single connection dies with the first network hiccup.
const db = mysql.createPool({
    host: config.DB?.host ?? 'localhost',
    user: config.DB?.user ?? 'root',
    password: config.DB?.password ?? '',
    database: config.DB?.database ?? 'licensedb',
    waitForConnections: true,
    connectionLimit: 5,
});

db.query('SELECT 1', (err) => {
    if (err)
        console.error('Failed to connect to the database:', err.message);
    else
        console.log('Successfully connected to the database!');
});

module.exports = db;
