const express = require("express");
const router = express.Router();
const cartController = require("../controllers/cartController");
const auth = require("../middleware/authMiddleware");

router.get("/", auth, cartController.getCart);
router.post("/", auth, cartController.addItem);
router.delete("/clear", auth, cartController.clearCart);      
router.patch("/:itemId", auth, cartController.updateItem);
router.delete("/:itemId", auth, cartController.removeItem);

module.exports = router;