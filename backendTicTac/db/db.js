const sqlite3 = require("sqlite3").verbose();
const bcrypt = require("bcrypt");

const db = new sqlite3.Database("./db/database.sqlite", (err) => {
  if (err) console.error("Errore di connessione:", err.message);
  else console.log("Connected to SQLite DB");
});

db.serialize(() => {

  db.run("PRAGMA foreign_keys = ON");

  db.run(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      nome TEXT,
      cognome TEXT,
      email TEXT UNIQUE,
      password TEXT,
      role TEXT DEFAULT 'client'
    )
  `, (err) => { if (err) console.error("Errore tabella users:", err.message); });

  db.run(`
    CREATE TABLE IF NOT EXISTS categories (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      nome TEXT NOT NULL UNIQUE
    )
  `, (err) => { if (err) console.error("Errore tabella categories:", err.message); });

  db.run(`
    CREATE TABLE IF NOT EXISTS products (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      nome TEXT NOT NULL,
      descrizione TEXT,
      prezzo REAL NOT NULL CHECK(prezzo >= 0),
      immagine TEXT,
      disponibile INTEGER DEFAULT 1,
      category_id INTEGER,
      FOREIGN KEY(category_id) REFERENCES categories(id)
    )
  `, (err) => { if (err) console.error("Errore tabella products:", err.message); });

  db.run(`
    CREATE TABLE IF NOT EXISTS product_variants (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      product_id INTEGER NOT NULL,
      taglia TEXT NOT NULL,
      colore TEXT NOT NULL,
      colore_hex TEXT DEFAULT '#cccccc',
      quantita INTEGER DEFAULT 0,
      UNIQUE(product_id, taglia, colore),
      FOREIGN KEY(product_id) REFERENCES products(id) ON DELETE CASCADE
    )
  `, (err) => { if (err) console.error("Errore tabella product_variants:", err.message); });

  db.run(`
    CREATE TABLE IF NOT EXISTS addresses (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      via TEXT NOT NULL,
      citta TEXT NOT NULL,
      cap TEXT NOT NULL,
      provincia TEXT,
      paese TEXT DEFAULT 'Italia',
      FOREIGN KEY(user_id) REFERENCES users(id)
    )
  `, (err) => { if (err) console.error("Errore tabella addresses:", err.message); });

  db.run(`
    CREATE TABLE IF NOT EXISTS orders (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      data TEXT DEFAULT (datetime('now', '+2 hours')),
      status TEXT DEFAULT 'pending',
      address_id INTEGER,
      spedizione_via TEXT,
      spedizione_citta TEXT,
      spedizione_cap TEXT,
      spedizione_provincia TEXT,
      spedizione_paese TEXT,
      FOREIGN KEY(user_id) REFERENCES users(id),
      FOREIGN KEY(address_id) REFERENCES addresses(id) ON DELETE SET NULL
    )
  `, (err) => { if (err) console.error("Errore tabella orders:", err.message); });

  db.run(`
    CREATE TABLE IF NOT EXISTS order_items (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      order_id INTEGER NOT NULL,
      product_id INTEGER NOT NULL,
      variant_id INTEGER,
      quantita INTEGER DEFAULT 1 CHECK(quantita > 0),
      prezzo_unitario REAL NOT NULL,
      nome_prodotto_ordinato TEXT,
      taglia_ordinata TEXT,
      colore_ordinato TEXT,
      FOREIGN KEY(order_id) REFERENCES orders(id),
      FOREIGN KEY(product_id) REFERENCES products(id),
      FOREIGN KEY(variant_id) REFERENCES product_variants(id) ON DELETE SET NULL
    )
  `, (err) => { if (err) console.error("Errore tabella order_items:", err.message); });

  db.run(`
    CREATE TABLE IF NOT EXISTS cart (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      product_id INTEGER NOT NULL,
      variant_id INTEGER NOT NULL,
      quantita INTEGER DEFAULT 1 CHECK(quantita > 0),
      UNIQUE(user_id, product_id, variant_id),
      FOREIGN KEY(user_id) REFERENCES users(id),
      FOREIGN KEY(product_id) REFERENCES products(id),
      FOREIGN KEY(variant_id) REFERENCES product_variants(id) ON DELETE CASCADE
    )
  `, (err) => { if (err) console.error("Errore tabella cart:", err.message); });

  db.run(`
    CREATE TABLE IF NOT EXISTS reviews (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      product_id INTEGER NOT NULL,
      voto INTEGER CHECK(voto BETWEEN 1 AND 5),
      testo TEXT,
      data TEXT DEFAULT (datetime('now', '+2 hours')),
      UNIQUE(user_id, product_id),
      FOREIGN KEY(user_id) REFERENCES users(id),
      FOREIGN KEY(product_id) REFERENCES products(id)
    )
  `, (err) => {
    if (err) {
      console.error("Errore tabella reviews:", err.message);
    } else {
      insertInitialData();
    }
  });
});

async function insertInitialData() {
  try {
    const saltRounds = 10;
    const adminHash = await bcrypt.hash('SuperProfCheVuoleMettermi30!', saltRounds);
    const client1Hash = await bcrypt.hash('UmileStudenteCheSperaNel30!', saltRounds);

    db.run(
      `INSERT OR IGNORE INTO users (id, nome, cognome, email, password, role) VALUES (?, ?, ?, ?, ?, ?)`,
      [1, 'Luca', 'Cruciata', 'luca.cruciata@gmail.com', adminHash, 'admin'],
      (err) => {
        if (err) console.error("Errore inserimento Admin:", err.message);
        else console.log("Admin verificato/inserito correttamente nel DB");
      }
    );

    db.run(
      `INSERT OR IGNORE INTO users (id, nome, cognome, email, password, role) VALUES (?, ?, ?, ?, ?, ?)`,
      [2, 'Antonio', 'Piddini', 'antonio.piddini@gmail.com', client1Hash, 'client'],
      (err) => {
        if (err) console.error("Errore inserimento Cliente 1:", err.message);
        else console.log("Cliente 1 verificato/inserito correttamente nel DB");
      }
    );

    const categories = ["Abbigliamento uomo", "Abbigliamento donna", "Scarpe uomo", "Scarpe donna", "Accessori uomo", "Accessori donna", "Prodotti in saldo"];

    const insertCategoriesPromises = categories.map((nome) => {
      return new Promise((resolve) => {
        db.run(`INSERT OR IGNORE INTO categories (nome) VALUES (?)`, [nome], function() {
          resolve();
        });
      });
    });

    await Promise.all(insertCategoriesPromises);
    console.log("Categorie verificate/inserite.");

    db.get(`SELECT COUNT(*) as count FROM products`, [], (err, row) => {
      if (err) {
        console.error("Errore nel controllo dei prodotti:", err.message);
        return;
      }

      if (row.count === 0) {
        console.log("Tabella prodotti vuota. Avvio inserimento prodotti di test...");

        db.all(`SELECT id, nome FROM categories`, [], (err, rows) => {
          if (err) return console.error(err.message);

          const catMap = {};
          rows.forEach(r => catMap[r.nome] = r.id);

          const prodottiMock = [
            { nome: "Abito a fiori", descrizione: "Abito di seta con fiori", prezzo: 149.99, immagine: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQevTzt-CJ-rDhCBjE7fejXIHYIcpufteMFFYMOwn_BDA&s=10", cat: "Abbigliamento donna", tipoTaglie: "abbigliamento", colori: ["Blu", "Rosa"] },
            { nome: "Abito rosso", descrizione: "Abito rosso sgambato perfetto per serate di gala", prezzo: 199.99, immagine: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQkK5ALJ7TmOIx9TCh9t3E1yVIHQ1l_PnSEwsyXXNiaaA&s=10", cat: "Abbigliamento donna", tipoTaglie: "abbigliamento", colori: ["Rosso"] },
            { nome: "Abito bianco", descrizione: "Abito perfetto anche per eventi diurni", prezzo: 249.99, immagine: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRraAbU4X09jyOpZnLqGBWV3QYk9UUogRVyeK3vEH6JCA&s=10", cat: "Abbigliamento donna", tipoTaglie: "abbigliamento", colori: ["Bianco", "Oro"] },

            { nome: "Abito uomo grigio", descrizione: "Abito da uomo in questa colorazione grigia perfetto per eventi diurni", prezzo: 45.00, immagine: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTxf93cMafFi2-qw0YhT38sF1L-JhQMQgBTZnymj5mI-w&s=10", cat: "Abbigliamento uomo", tipoTaglie: "abbigliamento", colori: ["Grigio", "Nero"] },
            { nome: "Abito uomo super", descrizione: "Abito da uomo perfetto per le cene a corte col duca e il re luca", prezzo: 499.99, immagine: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTr18PKpKoOy_T9_f6qJrkCl117vMeZkuOVOAIwY6xFbw&s=10", cat: "Abbigliamento uomo", tipoTaglie: "abbigliamento", colori: ["Bordeaux", "Nero"] },
            { nome: "Smoking nero", descrizione: "Lo smoking è perfetto per qualsiasi evento serale, con questo non si sbaglia mai", prezzo: 290.00, immagine: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSLxWmJofIJpuTMHITq2WoFe-zbR10NHmV2xtyzVcREMA&s", cat: "Abbigliamento uomo", tipoTaglie: "abbigliamento", colori: ["Nero", "Marrone"] },

            { nome: "Scarpe sbrilluccicose", descrizione: "Scarpe super brillantinate per farsi notare come una vera diva", prezzo: 99.99, immagine: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRdwhiGpZjzNRGwZwk825QgbI0YlXC6IG6t_w5Xx3UptA&s=10", cat: "Scarpe donna", tipoTaglie: "scarpe", colori: ["Argento", "Oro"] },
            { nome: "Scarpe e diamanti", descrizione: "Scarpe con fascia in diamanti, importati direttamente dalla Repubblica Democratica Del Congo e montati da mio cugino", prezzo: 666.50, immagine: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQHpzzTMstU0OsR4HlbR-7_02zSM8lvk3Qpg3oRwkTB_Q&s=10", cat: "Scarpe donna", tipoTaglie: "scarpe", colori: ["Bianco"] },
            { nome: "Scarpe comode", descrizione: "Scarpe da donna comode, ottime per andare ovunque passando inosservati", prezzo: 29.00, immagine: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcR4XXKbDKDlZcVVhKc_Wtiz9URN6HTHFrz4IkfLzF0fCg&s=10", cat: "Scarpe donna", tipoTaglie: "scarpe", colori: ["Nero", "Beige"] },

            { nome: "Scarpa elegante", descrizione: "Scarpa elegante da uomo perfetta da abbinare con lo smoking presente nel nostro sito", prezzo: 89.90, immagine: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTmEBvIrIn1sVl8gI4jIElY3mIHRawi6TCDZVe0O7RH1w&s=10", cat: "Scarpe uomo", tipoTaglie: "scarpe", colori: ["Nero"] },
            { nome: "Scarpe bordeaux", descrizione: "Queste sono le scarpe perfette da abbinare con l'abito da uomo super per le cene a corte", prezzo: 290.67, immagine: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSBsU4nCZpBtGm-i983cYXy25Kr8aPo0iffr04Lao82Kg&s=10", cat: "Scarpe uomo", tipoTaglie: "scarpe", colori: ["Bordeaux"] },
            { nome: "Mocassino nero", descrizione: "Classico mocassino uomo, semplice ma d'effetto", prezzo: 75.00, immagine: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQ7aoMg5edhGD1yMcGR9jh5x4B0rc_eQYaP19GIV-GIdw&s=10", cat: "Scarpe uomo", tipoTaglie: "scarpe", colori: ["Nero", "Marrone"] },

            { nome: "Borsa nera", descrizione: "Borsa nera in pelle molto capiente", prezzo: 125.00, immagine: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQX1OM-eL199RBgc6v73soF81jboJ-LE5ZdnYODEp8vMg&s=10", cat: "Accessori donna", tipoTaglie: "unica", colori: ["Nero"] },
            { nome: "Borsa rossa", descrizione: "Questa borsa è perfetta da abbinare con la borsa rossa nel nostro sito", prezzo: 145.00, immagine: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTOEewx3Q9i5dizA0MkMURpmFy8G3gp0rR-r05fLAbppQ&s=10", cat: "Accessori donna", tipoTaglie: "unica", colori: ["Rosso"] },
            { nome: "Borsa elegante", descrizione: "Borsa super elegante, ideale per eventi speciali", prezzo: 199.00, immagine: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQFG0dk47m4aJmndNJmfbYf-mIQIwPo_UpixeN2rXmnbw&s=10", cat: "Accessori donna", tipoTaglie: "unica", colori: ["Oro", "Argento"] },

            { nome: "Papillon nero", descrizione: "Ottima qualità e perfetto come accessorio per i nostri abiti", prezzo: 45.00, immagine: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQgDCjauLgwR1GhKFM9tmLsmy7u_it0W4Z00GsTcjKEDQ&s=10", cat: "Accessori uomo", tipoTaglie: "unica", colori: ["Nero"] },
            { nome: "Papillon rosso", descrizione: "Molto appariscente", prezzo: 35.00, immagine: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSjyHuBn_Ii761h85ev11HWdvVrffsSOkQfgbGnAIs4iQ&s=10", cat: "Accessori uomo", tipoTaglie: "unica", colori: ["Rosso"] },
            { nome: "Cravatta oro", descrizione: "Fantastica cravatta oro e nero con i cani", prezzo: 67.67, immagine: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSfYRq5OC9OvmAem6aUnFptbB8sTekF7Wmz5nhrhNzkXA&s=10", cat: "Accessori uomo", tipoTaglie: "unica", colori: ["Oro"] },

            { nome: "Abito donna", descrizione: "Approfitta dei saldi e non lasciarti scappare questo abito da donna", prezzo: 85.00, immagine: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRXyHNkUDL4Q4Q57NUhRgrI3vNqaiWrTg-wGGWToO-piQ&s=10", cat: "Prodotti in saldo", tipoTaglie: "abbigliamento", colori: ["Bordeaux"] },
            { nome: "Abito uomo", descrizione: "Approfitta dei saldi e non lasciarti scappare questo abito da uomo", prezzo: 99.00, immagine: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSRFNa8abQfeh50ovKjw-FiOc03EM5z5odicArAtniQZw&s=10", cat: "Prodotti in saldo", tipoTaglie: "abbigliamento", colori: ["VerdeAcqua"] },
            { nome: "Borsa fenicottero", descrizione: "Fantastica borsa perfetta per qualsiasi occasione", prezzo: 55.00, immagine: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSF25U2QSf37PrnZEL5t5AUq8SNSBS3ywIqqrd5hMR1bQ&s=10", cat: "Prodotti in saldo", tipoTaglie: "unica", colori: ["Rosa"] },
          ];

          const stmt = db.prepare(`
            INSERT INTO products (nome, descrizione, prezzo, immagine, disponibile, category_id) 
            VALUES (?, ?, ?, ?, 1, ?)
          `);

          const taglieMap = {
            abbigliamento: ["XS", "S", "M", "L", "XL"],
            scarpe: ["38", "39", "40", "41", "42", "43", "44"],
            unica: ["Unica"]
          };

          const colorHexMap = {
            nero: "#1a1a1a", bianco: "#ffffff", rosso: "#d32f2f", bordeaux: "#6d071a",
            blu: "#1565c0", grigio: "#9e9e9e", rosa: "#f48fb1", oro: "#c9a227",
            argento: "#c0c0c0", beige: "#d8c3a5", marrone: "#6d4c33", verdeacqua: "#7FFFD4"
          };

          let index = 0;
          const insertNext = () => {
            if (index >= prodottiMock.length) {
              stmt.finalize((err) => {
                if (err) console.error("Errore inserimento prodotti:", err.message);
                else console.log("🎉 Prodotti di test e relative varianti inseriti con successo!");
              });
              return;
            }

            const p = prodottiMock[index];
            const categoryId = catMap[p.cat] || null;

            stmt.run([p.nome, p.descrizione, p.prezzo, p.immagine, categoryId], function (err) {
              if (err) {
                console.error("Errore inserimento prodotto:", err.message);
                index++;
                insertNext();
                return;
              }

              const productId = this.lastID;
              const taglie = taglieMap[p.tipoTaglie] || taglieMap.unica;

              const variantStmt = db.prepare(`
                INSERT OR IGNORE INTO product_variants (product_id, taglia, colore, colore_hex, quantita)
                VALUES (?, ?, ?, ?, ?)
              `);

              p.colori.forEach((colore) => {
                const hex = colorHexMap[colore.toLowerCase()] || "#cccccc";
                taglie.forEach((taglia) => {
                  variantStmt.run([productId, taglia, colore, hex, 10]);
                });
              });

              variantStmt.finalize(() => {
                index++;
                insertNext();
              });
            });
          };

          insertNext();
        });
      } else {
        console.log(`I prodotti sono già presenti nel DB (Totale: ${row.count})`);
      }
    });

  } catch (err) {
    console.error("Errore durante l'hashing della password:", err);
  }
}

module.exports = db;