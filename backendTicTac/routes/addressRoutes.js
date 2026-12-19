const express = require("express");
const router = express.Router();
const addressController = require("../controllers/addressController");
const auth = require("../middleware/authMiddleware");

router.get("/", auth, addressController.getMyAddresses);        
router.post("/", auth, addressController.create);              
router.put("/:id", auth, addressController.update);             
router.delete("/:id", auth, addressController.delete);          

module.exports = router;