const Address = require("../models/addressModel");

exports.getMyAddresses = async (req, res) => {
  try {
    const addresses = await Address.getByUser(req.user.id);
    res.json(addresses);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.create = async (req, res) => {
  try {
    const { via, citta, cap, provincia, paese } = req.body;

    if (!via || !citta || !cap) {
      return res.status(400).json({ message: "Via, città e CAP sono obbligatori" });
    }

    const address = await Address.create(req.user.id, via, citta, cap, provincia, paese);
    res.status(201).json(address);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.update = async (req, res) => {
  try {
    const { via, citta, cap, provincia, paese } = req.body;

    if (!via || !citta || !cap) {
      return res.status(400).json({ message: "Via, città e CAP sono obbligatori" });
    }

    const address = await Address.getById(req.params.id);
    if (!address) return res.status(404).json({ message: "Indirizzo non trovato" });
    if (address.user_id !== req.user.id && req.user.role !== "admin") {
      return res.status(403).json({ message: "Non autorizzato" });
    }

    const result = await Address.update(req.params.id, via, citta, cap, provincia, paese);
    if (result.changes === 0) return res.status(404).json({ message: "Indirizzo non trovato" });

    res.json({ message: "Indirizzo aggiornato" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.delete = async (req, res) => {
  try {
    const address = await Address.getById(req.params.id);
    if (!address) return res.status(404).json({ message: "Indirizzo non trovato" });
    if (address.user_id !== req.user.id && req.user.role !== "admin") {
      return res.status(403).json({ message: "Non autorizzato" });
    }

    const result = await Address.delete(req.params.id);
    if (result.changes === 0) return res.status(404).json({ message: "Indirizzo non trovato" });

    res.json({ message: "Indirizzo eliminato" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};