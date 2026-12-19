const db = require("../db/db");

const Address = {
  getByUser: (userId) => new Promise((resolve, reject) => {
    db.all(`SELECT * FROM addresses WHERE user_id = ?`, [userId], (err, rows) => {
      if (err) reject(err);
      else resolve(rows);
    });
  }),

  getById: (id) => new Promise((resolve, reject) => {
    db.get(`SELECT * FROM addresses WHERE id = ?`, [id], (err, row) => {
      if (err) reject(err);
      else resolve(row);
    });
  }),

  create: (userId, via, citta, cap, provincia, paese) => new Promise((resolve, reject) => {
    db.run(
      `INSERT INTO addresses (user_id, via, citta, cap, provincia, paese) VALUES (?, ?, ?, ?, ?, ?)`,
      [userId, via, citta, cap, provincia || null, paese || "Italia"],
      function (err) {
        if (err) reject(err);
        else resolve({ id: this.lastID, userId, via, citta, cap, provincia, paese });
      }
    );
  }),

  update: (id, via, citta, cap, provincia, paese) => new Promise((resolve, reject) => {
    db.run(
      `UPDATE addresses SET via = ?, citta = ?, cap = ?, provincia = ?, paese = ? WHERE id = ?`,
      [via, citta, cap, provincia || null, paese || "Italia", id],
      function (err) {
        if (err) reject(err);
        else resolve({ changes: this.changes });
      }
    );
  }),

  delete: (id) => new Promise((resolve, reject) => {
    db.run(`DELETE FROM addresses WHERE id = ?`, [id], function (err) {
      if (err) reject(err);
      else resolve({ changes: this.changes });
    });
  }),
};

module.exports = Address;