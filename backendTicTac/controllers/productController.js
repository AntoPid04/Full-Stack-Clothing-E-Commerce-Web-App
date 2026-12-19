const Product = require("../models/productModel");
const Category = require("../models/categoryModel");

exports.getAll = async (req, res) => {
  try {
    const { category } = req.query;
    const products = await Product.getAll(category || null);
    res.json(products);
  } catch (err) {
    console.error(err)
    res.status(500).json({ error: err.message });
  }
};

exports.getById = async (req, res) => {
  try {
    const product = await Product.getById(req.params.id);
    if (!product) return res.status(404).json({ message: "Prodotto non trovato" });
    res.json(product);
  } catch (err) {
    console.error(err)
    res.status(500).json({ error: err.message });
  }
};

exports.create = async (req, res) => {
  try {
    const { nome, descrizione, prezzo, immagine, category_id, varianti } = req.body;
    
    if (!nome || prezzo === undefined) {
      return res.status(400).json({ message: "Nome e prezzo sono obbligatori" });
    }

    const product = await Product.create(nome, descrizione, prezzo, immagine, category_id);

    
    if (varianti && Array.isArray(varianti)) {
      for (const v of varianti) {
        if (!v.taglia || !v.colore) continue;
        await Product.addVariant(
          product.id,
          v.taglia,
          v.colore,
          v.colore_hex,
          v.quantita !== undefined ? v.quantita : 0
        );
      }
    }

    const productCompleto = await Product.getById(product.id);
    res.status(201).json(productCompleto);
  } catch (err) {
    console.error(err)
    res.status(500).json({ error: err.message });
  }
};

exports.update = async (req, res) => {
  try {
    const fields = req.body;
    const { varianti, ...baseFields } = fields;
    const existing = await Product.getById(req.params.id);
    if (!existing) return res.status(404).json({ message: "Prodotto non trovato" });

    if (baseFields.prezzo !== undefined && (typeof baseFields.prezzo !== "number" || isNaN(baseFields.prezzo) || baseFields.prezzo < 0)) {
      return res.status(400).json({ message: "Il prezzo deve essere un numero positivo" });
    }

    if (baseFields.category_id) {
      const categoryExists = await Category.getById(baseFields.category_id);
      if (!categoryExists) {
        return res.status(400).json({ message: "La categoria specificata non esiste" });
      }
    }

    
    await Product.update(req.params.id, baseFields);

   
    if (varianti !== undefined) {
      if (!Array.isArray(varianti)) {
        return res.status(400).json({ message: "Il campo varianti deve essere un array" });
      }
      await Product.replaceVariants(req.params.id, varianti);
    }

    res.json({ message: "Prodotto aggiornato" });
  } catch (err) {
    console.error(err)
    res.status(500).json({ error: err.message });
  }
};

exports.delete = async (req, res) => {
  try {
    const result = await Product.delete(req.params.id);
    if (result.changes === 0) return res.status(404).json({ message: "Prodotto non trovato" });
    res.json({ message: "Prodotto rimosso" });
  } catch (err) {
    console.error(err)
    res.status(500).json({ error: err.message });
  }
};