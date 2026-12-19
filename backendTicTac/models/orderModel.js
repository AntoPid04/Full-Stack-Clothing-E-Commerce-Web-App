const db = require("../db/db");
const Address = require("./addressModel");

const Order = {
  getAll: () => new Promise((resolve, reject) => {
    db.all(`
      SELECT
        o.id as order_id,
        datetime(o.data) as data,
        o.status,
        u.nome,
        u.cognome,
        u.email,
        o.spedizione_via as via,
        o.spedizione_citta as citta,
        o.spedizione_cap as cap
      FROM orders o
      JOIN users u ON o.user_id = u.id
      ORDER BY o.data DESC
    `, [], async (err, orders) => {
      if (err) return reject(err);

      try {
        const ordersWithItems = await Promise.all(
          orders.map((order) =>
            new Promise((res, rej) => {
              db.all(`
                SELECT
                  oi.id as item_id,
                  oi.quantita,
                  oi.prezzo_unitario,
                  oi.nome_prodotto_ordinato as prodotto,
                  p.immagine,
                  oi.colore_ordinato as colore,
                  oi.taglia_ordinata as taglia
                FROM order_items oi
                JOIN products p ON oi.product_id = p.id
                WHERE oi.order_id = ?
              `, [order.order_id], (err2, items) => {
                if (err2) rej(err2);
                else res({ ...order, items });
              });
            })
          )
        );
        resolve(ordersWithItems);
      } catch (e) {
        reject(e);
      }
    });
  }),

  getByUser: (userId) => new Promise((resolve, reject) => {
    db.all(`
      SELECT
        o.id as order_id,
        datetime(o.data) as data,
        o.status,
        o.spedizione_via as via,
        o.spedizione_citta as citta,
        o.spedizione_cap as cap
      FROM orders o
      WHERE o.user_id = ?
      ORDER BY o.data DESC
    `, [userId], async (err, orders) => {
      if (err) return reject(err);

      try {
        const ordersWithItems = await Promise.all(
          orders.map((order) =>
            new Promise((res, rej) => {
              db.all(`
                SELECT
                  oi.id as item_id,
                  oi.quantita,
                  oi.prezzo_unitario,
                  oi.nome_prodotto_ordinato as prodotto,
                  p.immagine,
                  oi.colore_ordinato as colore,
                  oi.taglia_ordinata as taglia
                FROM order_items oi
                JOIN products p ON oi.product_id = p.id
                WHERE oi.order_id = ?
              `, [order.order_id], (err2, items) => {
                if (err2) rej(err2);
                else res({ ...order, items });
              });
            })
          )
        );
        resolve(ordersWithItems);
      } catch (e) {
        reject(e);
      }
    });
  }),

  getById: (orderId) => new Promise((resolve, reject) => {
    db.get(`SELECT * FROM orders WHERE id = ?`, [orderId], (err, order) => {
      if (err) return reject(err);
      if (!order) return resolve(null);

      db.all(`
        SELECT
          oi.id as item_id,
          oi.quantita,
          oi.prezzo_unitario,
          p.id as product_id,
          oi.nome_prodotto_ordinato as prodotto,
          p.immagine,
          oi.colore_ordinato as colore,
          oi.taglia_ordinata as taglia
        FROM order_items oi
        JOIN products p ON oi.product_id = p.id
        WHERE oi.order_id = ?
      `, [orderId], (err2, items) => {
        if (err2) reject(err2);
        else resolve({ ...order, items });
      });
    });
  }),

  create: (userId, addressId, items) => new Promise(async (resolve, reject) => {
    try {
      
      let addr = null;
      if (addressId) {
        addr = await Address.getById(addressId);
      }

      db.serialize(() => {
        db.run("BEGIN TRANSACTION");

        db.run(
          `INSERT INTO orders
             (user_id, address_id, spedizione_via, spedizione_citta, spedizione_cap, spedizione_provincia, spedizione_paese)
           VALUES (?, ?, ?, ?, ?, ?, ?)`,
          [
            userId,
            addressId || null,
            addr ? addr.via : null,
            addr ? addr.citta : null,   
            addr ? addr.cap : null,     
            addr ? addr.provincia : null,
            addr ? addr.paese : null,
          ],
          function (err) {
            if (err) {
              db.run("ROLLBACK");
              return reject(err);
            }

            const orderId = this.lastID;
            const stmt = db.prepare(
              `INSERT INTO order_items 
                 (order_id, product_id, variant_id, quantita, prezzo_unitario, nome_prodotto_ordinato, taglia_ordinata, colore_ordinato) 
               VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
            );

            let hasError = false;
            let pending = items.length;

            if (pending === 0) {
              stmt.finalize(() => {
                db.run("ROLLBACK");
                reject(new Error("Nessun item da inserire"));
              });
              return;
            }

            items.forEach((item) => {
              
              db.get(
                `SELECT p.nome as nome_prodotto, v.taglia, v.colore
                 FROM products p
                 LEFT JOIN product_variants v ON v.id = ?
                 WHERE p.id = ?`,
                [item.variant_id || null, item.product_id],
                (errSnap, snap) => {
                  stmt.run(
                    [
                      orderId,
                      item.product_id,
                      item.variant_id || null,
                      item.quantita,
                      item.prezzo_unitario,
                      snap ? snap.nome_prodotto : null,
                      snap ? snap.taglia : null,
                      snap ? snap.colore : null,
                    ],
                    (err2) => {
                      if (err2 || errSnap) hasError = true;
                      pending--;
                      if (pending === 0) {
                        stmt.finalize((err3) => {
                          if (err3 || hasError) {
                            db.run("ROLLBACK");
                            return reject(err3 || new Error("Errore nell'inserimento degli items"));
                          }
                          db.run("COMMIT");
                          resolve({ id: orderId });
                        });
                      }
                    }
                  );
                }
              );
            });
          }
        );
      });
    } catch (e) {
      reject(e);
    }
  }),

  updateStatus: (orderId, status) => new Promise((resolve, reject) => {
    const validStatuses = ["pending", "confirmed", "shipped", "delivered", "cancelled"];
    if (!validStatuses.includes(status)) {
      return reject(new Error("Status non valido"));
    }
    db.run(`UPDATE orders SET status = ? WHERE id = ?`, [status, orderId], function (err) {
      if (err) reject(err);
      else resolve({ changes: this.changes });
    });
  }),
};

module.exports = Order;