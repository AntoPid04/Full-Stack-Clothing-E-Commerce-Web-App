const db = require("../db/db");

const Product = {
  getAll: (categoryId = null) => new Promise((resolve, reject) => {
    let query = `
      SELECT p.*, c.nome as categoria
      FROM products p
      LEFT JOIN categories c ON p.category_id = c.id
      WHERE p.disponibile = 1
    `;
    const params = [];

    if (categoryId) {
      query += ` AND p.category_id = ?`;
      params.push(categoryId);
    }

    query += ` ORDER BY p.nome ASC`;

    db.all(query, params, (err, rows) => {
      if (err) reject(err);
      else resolve(rows);
    });
  }),

  getById: (id) => new Promise((resolve, reject) => {
    db.get(`
      SELECT p.*, c.nome as categoria
      FROM products p
      LEFT JOIN categories c ON p.category_id = c.id
      WHERE p.id = ?
    `, [id], (err, product) => {
      if (err) return reject(err);
      if (!product) return resolve(null);

     
      db.all(`SELECT id, taglia, colore, colore_hex, quantita FROM product_variants WHERE product_id = ? ORDER BY colore, taglia`, [id], (err2, variants) => {
        if (err2) reject(err2);
        else {
          product.varianti = variants;
          resolve(product);
        }
      });
    });
  }),


  addVariant: (productId, taglia, colore, colore_hex, quantita) => new Promise((resolve, reject) => {
    db.run(
      `INSERT OR IGNORE INTO product_variants (product_id, taglia, colore, colore_hex, quantita) VALUES (?, ?, ?, ?, ?)`, 
      [productId, taglia, colore, colore_hex || '#cccccc', quantita ?? 0], //si
      function (err) {
        if (err) reject(err);
        else resolve({ id: this.lastID });
      }
    );
  }),


  clearVariants: (productId) => new Promise((resolve, reject) => {
    db.run(`DELETE FROM product_variants WHERE product_id = ?`, [productId], (err) => {
      if (err) reject(err);
      else resolve();
    });
  }),

  replaceVariants: (productId, varianti) => new Promise(async (resolve, reject) => {
    try {
      await Product.clearVariants(productId);
      if (Array.isArray(varianti)) {
        for (const v of varianti) {
          if (!v.taglia || !v.colore) continue; 
          await Product.addVariant(
            productId,
            v.taglia,
            v.colore,
            v.colore_hex,
            v.quantita !== undefined ? v.quantita : 0
          );
        }
      }
      resolve();
    } catch (err) {
      reject(err);
    }
  }),

  create: (nome, descrizione, prezzo, immagine, category_id) => new Promise((resolve, reject) => {
    db.run(
      `INSERT INTO products (nome, descrizione, prezzo, immagine, category_id) VALUES (?, ?, ?, ?, ?)`,
      [nome, descrizione, prezzo, immagine, category_id || null],
      function (err) {
        if (err) reject(err);
        else resolve({ id: this.lastID, nome, descrizione, prezzo, immagine, category_id });
      }
    );
  }),

  update: (id, fields) => new Promise((resolve, reject) => {
    const allowed = ["nome", "descrizione", "prezzo", "immagine", "disponibile", "category_id"];
    const keys = Object.keys(fields).filter((k) => allowed.includes(k) && fields[k] !== undefined);

    if (keys.length === 0) return resolve({ changes: 0 });

    const setClause = keys.map((k) => `${k} = ?`).join(", ");
    const values = keys.map((k) => fields[k]);
    values.push(id);

    db.run(`UPDATE products SET ${setClause} WHERE id = ?`, values, function (err) {
      if (err) reject(err);
      else resolve({ changes: this.changes });
    });
  }),

  delete: (id) => new Promise((resolve, reject) => {
    db.run(`UPDATE products SET disponibile = 0 WHERE id = ?`, [id], function (err) {
      if (err) reject(err);
      else resolve({ changes: this.changes });
    });
  }),
};

module.exports = Product;