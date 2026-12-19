const express = require("express");
const router = express.Router();
const productController = require("../controllers/productController");
const auth = require("../middleware/authMiddleware");

router.get("/", productController.getAll);                                    
router.get("/:id", productController.getById);                               
router.post("/", auth, auth.isAdmin, productController.create);            
router.patch("/:id", auth, auth.isAdmin, productController.update);         
router.delete("/:id", auth, auth.isAdmin, productController.delete);          

module.exports = router;