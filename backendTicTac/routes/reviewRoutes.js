const express = require("express");
const router = express.Router();
const reviewController = require("../controllers/reviewController");
const auth = require("../middleware/authMiddleware");

router.get("/mine", auth, reviewController.getMyReviews);       
router.get("/can-review/:productId", auth, reviewController.canReview); 
router.get("/product/:productId", reviewController.getByProduct);
router.post("/", auth, reviewController.create);
router.put("/:id", auth, reviewController.update);
router.delete("/:id", auth, reviewController.delete);                

module.exports = router;