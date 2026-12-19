const Review = require("../models/reviewModel");

exports.getByProduct = async (req, res) => {
  try {
    const reviews = await Review.getByProduct(req.params.productId);
    const stats = await Review.getAvgByProduct(req.params.productId);
    res.json({ stats, reviews });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.getMyReviews = async (req, res) => {
  try {
    const reviews = await Review.getByUser(req.user.id);
    res.json(reviews);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.create = async (req, res) => {
  try {
    const { product_id, voto, testo } = req.body;

    if (!product_id || !voto) {
      return res.status(400).json({ message: "product_id e voto sono obbligatori" });
    }

    if (!Number.isInteger(voto) || voto < 1 || voto > 5) {
      return res.status(400).json({ message: "Il voto deve essere un numero intero tra 1 e 5" });
    }

    const allowed = await Review.canReview(req.user.id, product_id);
    if (!allowed) {
      return res.status(403).json({
        message: "Puoi recensire solo prodotti acquistati e contrassegnati come consegnati"
      });
    }
    
    const review = await Review.create(req.user.id, product_id, voto, testo);
    res.status(201).json(review);
  } catch (err) {
    if (err.message.includes("UNIQUE")) {
      return res.status(409).json({ message: "Hai già recensito questo prodotto" });
    }
    res.status(500).json({ error: err.message });
  }
};

exports.update = async (req, res) => {
  try {
    const { voto, testo } = req.body;

    if (!voto || !Number.isInteger(voto) || voto < 1 || voto > 5) {
      return res.status(400).json({ message: "Il voto deve essere un numero intero tra 1 e 5" });
    }

    const review = await Review.findById(req.params.id);
    if (!review) return res.status(404).json({ message: "Recensione non trovata" });
    if (review.user_id !== req.user.id && req.user.role !== "admin") {
      return res.status(403).json({ message: "Non autorizzato" });
    }

    const result = await Review.update(req.params.id, voto, testo);
    if (result.changes === 0) return res.status(404).json({ message: "Recensione non trovata" });

    res.json({ message: "Recensione aggiornata" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.delete = async (req, res) => {
  try {
    const review = await Review.findById(req.params.id);
    if (!review) return res.status(404).json({ message: "Recensione non trovata" });
    if (review.user_id !== req.user.id && req.user.role !== "admin") {
      return res.status(403).json({ message: "Non autorizzato" });
    }

    const result = await Review.delete(req.params.id);
    if (result.changes === 0) return res.status(404).json({ message: "Recensione non trovata" });

    res.json({ message: "Recensione eliminata" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.canReview = async (req, res) => {
  try {
    const canReview = await Review.canReview(req.user.id, req.params.productId);
    res.json({ canReview });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};