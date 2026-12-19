const Category = require("../models/categoryModel");

exports.getAll = async (req, res) => {
  try {
    const categories = await Category.getAll();
    res.json(categories);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.getById = async (req, res) => {
  try {
    const category = await Category.getById(req.params.id);
    if (!category) return res.status(404).json({ message: "Categoria non trovata" });
    res.json(category);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.create = async (req, res) => {
  try {
    const { nome } = req.body;
    if (!nome) return res.status(400).json({ message: "Il nome è obbligatorio" });

    const category = await Category.create(nome);
    res.status(201).json(category);
  } catch (err) {
    if (err.message.includes("UNIQUE")) {
      return res.status(409).json({ message: "Categoria già esistente" });
    }
    res.status(500).json({ error: err.message });
  }
};

exports.update = async (req, res) => {
  try {
    const { nome } = req.body;
    if (!nome) return res.status(400).json({ message: "Il nome è obbligatorio" });

    const result = await Category.update(req.params.id, nome);
    if (result.changes === 0) return res.status(404).json({ message: "Categoria non trovata" });

    res.json({ message: "Categoria aggiornata" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.delete = async (req, res) => {
  try {
    const result = await Category.delete(req.params.id);
    if (result.changes === 0) return res.status(404).json({ message: "Categoria non trovata" });

    res.json({ message: "Categoria eliminata" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};