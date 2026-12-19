const express = require("express");
const router = express.Router();
const categoryController = require("../controllers/categoryController");
const auth = require("../middleware/authMiddleware");

router.get("/", categoryController.getAll);                                     
router.get("/:id", categoryController.getById);                                 
router.post("/", auth, auth.isAdmin, categoryController.create);             
router.put("/:id", auth, auth.isAdmin, categoryController.update);              
router.delete("/:id", auth, auth.isAdmin, categoryController.delete);         

module.exports = router;