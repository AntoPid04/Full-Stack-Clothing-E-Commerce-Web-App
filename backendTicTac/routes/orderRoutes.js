const express = require("express");
const router = express.Router();
const orderController = require("../controllers/orderController");
const auth = require("../middleware/authMiddleware");

router.get("/all", auth, auth.isAdmin, orderController.getAllOrders);         
router.get("/mine", auth, orderController.getMyOrders);                  
router.get("/:id", auth, orderController.getById);                           
router.post("/", auth, orderController.createOrder);                           
router.patch("/:id/status", auth, auth.isAdmin, orderController.updateStatus);

module.exports = router;