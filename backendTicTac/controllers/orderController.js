const Order = require("../models/orderModel");
const Cart = require("../models/cartModel");

exports.getAllOrders = async (req, res) => {
  try {
    const orders = await Order.getAll();
    res.json(orders);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.getMyOrders = async (req, res) => {
  try {
    const orders = await Order.getByUser(req.user.id);
    res.json(orders);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.getById = async (req, res) => {
  try {
    const order = await Order.getById(req.params.id);
    if (!order) return res.status(404).json({ message: "Ordine non trovato" });
    if (req.user.role !== "admin" && order.user_id !== req.user.id) {
      return res.status(403).json({ message: "Non autorizzato" });
    }

    res.json(order);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.createOrder = async (req, res) => {
  try {
    const { address_id, items, fromCart } = req.body;
    const userId = req.user.id;

    let orderItems = items;

    if (fromCart) {
      const cartItems = await Cart.getByUser(userId);
      if (!cartItems || cartItems.length === 0) {
        return res.status(400).json({ message: "Il carrello è vuoto" });
      }
      orderItems = cartItems.map((item) => ({
        product_id: item.product_id,
        variant_id: item.variant_id,
        quantita: item.quantita,
        prezzo_unitario: item.prezzo,
      }));
    }

    if (!orderItems || orderItems.length === 0) {
      return res.status(400).json({ message: "Nessun prodotto nell'ordine" });
    }

    for (const item of orderItems) {
      if (!item.product_id || !item.quantita || !item.prezzo_unitario) {
        return res.status(400).json({ message: "Ogni item deve avere product_id, quantita e prezzo_unitario" });
      }
    }

    const order = await Order.create(userId, address_id, orderItems);

    if (fromCart) {
      await Cart.clear(userId);
    }

    res.status(201).json({ message: "Ordine creato con successo", order_id: order.id });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.updateStatus = async (req, res) => {
  try {
    const { status } = req.body;
    if (!status) return res.status(400).json({ message: "Status obbligatorio" });

    const result = await Order.updateStatus(req.params.id, status);
    if (result.changes === 0) return res.status(404).json({ message: "Ordine non trovato" });

    res.json({ message: "Status aggiornato" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};