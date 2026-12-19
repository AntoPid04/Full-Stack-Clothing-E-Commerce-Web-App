const db = require("../db/db");

const Review = {
  getByProduct: (productId) => new Promise((resolve, reject) => {
    db.all(`
      SELECT
        r.id,
        r.user_id,
        r.voto,
        r.testo,
        r.data,
        u.nome,
        u.cognome
      FROM reviews r
      JOIN users u ON r.user_id = u.id
      WHERE r.product_id = ?
      ORDER BY r.data DESC
    `, [productId], (err, rows) => {
      if (err) reject(err);
      else resolve(rows);
    });
  }),

  getAvgByProduct: (productId) => new Promise((resolve, reject) => {
    db.get(`
      SELECT ROUND(AVG(voto), 1) as media, COUNT(*) as totale
      FROM reviews WHERE product_id = ?
    `, [productId], (err, row) => {
      if (err) reject(err);
      else resolve(row);
    });
  }),

  getByUser: (userId) => new Promise((resolve, reject) => {
    db.all(`
      SELECT r.*, p.nome as prodotto
      FROM reviews r
      JOIN products p ON r.product_id = p.id
      WHERE r.user_id = ?
      ORDER BY r.data DESC
    `, [userId], (err, rows) => {
      if (err) reject(err);
      else resolve(rows);
    });
  }),

  create: (userId, productId, voto, testo) => new Promise((resolve, reject) => {
    db.run(
      `INSERT INTO reviews (user_id, product_id, voto, testo) VALUES (?, ?, ?, ?)`,
      [userId, productId, voto, testo || null],
      function (err) {
        if (err) reject(err);
        else resolve({ id: this.lastID, userId, productId, voto, testo });
      }
    );
  }),

  update: (id, voto, testo) => new Promise((resolve, reject) => {
    db.run(
      `UPDATE reviews SET voto = ?, testo = ? WHERE id = ?`,
      [voto, testo || null, id],
      function (err) {
        if (err) reject(err);
        else resolve({ changes: this.changes });
      }
    );
  }),

  delete: (id) => new Promise((resolve, reject) => {
    db.run(`DELETE FROM reviews WHERE id = ?`, [id], function (err) {
      if (err) reject(err);
      else resolve({ changes: this.changes });
    });
  }),

  findById: (id) => new Promise((resolve, reject) => {
    db.get(`SELECT * FROM reviews WHERE id = ?`, [id], (err, row) => {
      if (err) reject(err);
      else resolve(row);
    });
  }),

canReview: (userId, productId) => new Promise((resolve, reject) => {
  db.get(`
    SELECT COUNT(*) as count
    FROM orders o
    JOIN order_items oi ON oi.order_id = o.id
    WHERE o.user_id = ?
      AND oi.product_id = ?
      AND o.status = 'delivered'
  `, [userId, productId], (err, row) => {
    if (err) return reject(err);
    if (row.count === 0) return resolve(false);

    db.get(
      `SELECT id FROM reviews WHERE user_id = ? AND product_id = ?`,
      [userId, productId],
      (err2, existing) => {
        if (err2) return reject(err2);
        resolve(!existing); 
      }
    );
  });
}),
};

module.exports = Review;