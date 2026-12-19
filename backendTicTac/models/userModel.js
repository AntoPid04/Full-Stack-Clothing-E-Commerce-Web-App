const db = require("../db/db");

const User = {
  create: (nome, cognome, email, password) => { 
    return new Promise((resolve, reject) => { 
      const query = `INSERT INTO users (nome, cognome, email, password) VALUES (?, ?, ?, ?)`;
      db.run(query, [nome, cognome, email, password], function (err) {
        if (err) reject(err);
        else resolve({ id: this.lastID, nome, cognome,  email });
      });
    });
  },

  findByEmail: (email) => {
    return new Promise((resolve, reject) => {
      const query = `SELECT * FROM users WHERE email = ?`;
      db.get(query, [email], (err, row) => {
        if (err) reject(err);
        else resolve(row);
      });
    });
  },

    findById: (id) => {
    return new Promise((resolve, reject) => {
      const query = `SELECT * FROM users WHERE id = ?`;
      db.get(query, [id], (err, row) => {
        if (err) reject(err);
        else resolve(row);
      });
    });
  },

update: (id, fields) => {
    return new Promise((resolve, reject) => {
      const allowed = ["nome", "cognome", "email", "password"];
      const keys = Object.keys(fields).filter(k => allowed.includes(k) && fields[k] !== undefined);
 
      if (keys.length === 0) return reject(new Error("Nessun campo valido da aggiornare"));
 
      const setClause = keys.map(k => `${k} = ?`).join(", ");
      const values = keys.map(k => fields[k]);
      values.push(id);
 
      db.run(`UPDATE users SET ${setClause} WHERE id = ?`, values, function (err) {
        if (err) reject(err);
        else resolve({ changes: this.changes });
      });
    });
  },

};



module.exports = User;
