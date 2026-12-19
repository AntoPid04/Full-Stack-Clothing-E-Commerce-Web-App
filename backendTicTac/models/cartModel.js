const db = require("../db/db");

const Cart = {
  getByUser: (userId) => new Promise((resolve, reject) => {
    db.all(`
      SELECT
        c.id,
        c.quantita,
        c.variant_id,
        p.id as product_id,
        p.nome,
        p.descrizione,
        p.prezzo,
        p.immagine,
        v.colore,
        v.taglia,
        (c.quantita * p.prezzo) as subtotale
      FROM cart c
      JOIN products p ON c.product_id = p.id
      LEFT JOIN product_variants v ON c.variant_id = v.id
      WHERE c.user_id = ? AND p.disponibile = 1
    `, [userId], (err, rows) => {
      if (err) reject(err);
      else resolve(rows);
    });
  }),

  addOrUpdate: (userId, productId, variantId, quantita) => new Promise((resolve, reject) => {
    db.run(`
      INSERT INTO cart (user_id, product_id, variant_id, quantita)
      VALUES (?, ?, ?, ?)
      ON CONFLICT(user_id, product_id, variant_id)
      DO UPDATE SET quantita = quantita + excluded.quantita
    `, [userId, productId, variantId, quantita], function (err) {
      if (err) reject(err);
      else resolve({ id: this.lastID });
    });
  }),

  setQuantity: (userId, cartItemId, quantita) => new Promise((resolve, reject) => {
    db.run(`
      UPDATE cart SET quantita = ? WHERE user_id = ? AND id = ?
    `, [quantita, userId, cartItemId], function (err) {
      if (err) reject(err);
      else resolve({ changes: this.changes });
    });
  }),

  removeItem: (userId, cartItemId) => new Promise((resolve, reject) => {
    db.run(`DELETE FROM cart WHERE user_id = ? AND id = ?`, [userId, cartItemId], function (err) {
      if (err) reject(err);
      else resolve({ changes: this.changes });
    });
  }),

  clear: (userId) => new Promise((resolve, reject) => {
    db.run(`DELETE FROM cart WHERE user_id = ?`, [userId], function (err) {
      if (err) reject(err);
      else resolve({ changes: this.changes });
    });
  }),
};

module.exports = Cart;