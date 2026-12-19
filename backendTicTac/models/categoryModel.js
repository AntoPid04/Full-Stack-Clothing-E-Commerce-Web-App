const db = require("../db/db");

const Category = {
  getAll: () => new Promise((resolve, reject) => {
    db.all(`SELECT * FROM categories ORDER BY nome ASC`, [], (err, rows) => {
      if (err) reject(err);
      else resolve(rows);
    });
  }),

  getById: (id) => new Promise((resolve, reject) => {
    db.get(`SELECT * FROM categories WHERE id = ?`, [id], (err, row) => {
      if (err) reject(err);
      else resolve(row);
    });
  }),

  create: (nome) => new Promise((resolve, reject) => {
    db.run(`INSERT INTO categories (nome) VALUES (?)`, [nome], function (err) {
      if (err) reject(err);
      else resolve({ id: this.lastID, nome });
    });
  }),

  update: (id, nome) => new Promise((resolve, reject) => {
    db.run(`UPDATE categories SET nome = ? WHERE id = ?`, [nome, id], function (err) {
      if (err) reject(err);
      else resolve({ changes: this.changes });
    });
  }),

  delete: (id) => new Promise((resolve, reject) => {
    db.run(`DELETE FROM categories WHERE id = ?`, [id], function (err) {
      if (err) reject(err);
      else resolve({ changes: this.changes });
    });
  }),
};

module.exports = Category;