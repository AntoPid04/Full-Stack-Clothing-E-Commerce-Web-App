const Cart = require("../models/cartModel");

exports.getCart = async (req, res) => {
  try {
    const items = await Cart.getByUser(req.user.id);

    const totale = items.reduce((sum, item) => sum + item.subtotale, 0);

    res.json({ items, totale: parseFloat(totale.toFixed(2)) });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.addItem = async (req, res) => {
  try {
    const { product_id, variant_id, quantita } = req.body;

    if (!product_id || !variant_id) {
      return res.status(400).json({ message: "product_id e variant_id sono obbligatori" });
    }

    const qty = parseInt(quantita) || 1;
    await Cart.addOrUpdate(req.user.id, product_id, variant_id, qty);
    res.status(201).json({ message: "Variante prodotto aggiunta al carrello" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.updateItem = async (req, res) => {
  try {
    const { quantita } = req.body;
    const qty = parseInt(quantita);

    if (!qty || qty < 1) return res.status(400).json({ message: "Quantità non valida" });

    const result = await Cart.setQuantity(req.user.id, req.params.itemId, qty);
    if (result.changes === 0) return res.status(404).json({ message: "Prodotto non nel carrello" });

    res.json({ message: "Quantità aggiornata" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.removeItem = async (req, res) => {
  try {
    const result = await Cart.removeItem(req.user.id, req.params.itemId);
    if (result.changes === 0) return res.status(404).json({ message: "Prodotto non nel carrello" });

    res.json({ message: "Prodotto rimosso dal carrello" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.clearCart = async (req, res) => {
  try {
    await Cart.clear(req.user.id);
    res.json({ message: "Carrello svuotato" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};