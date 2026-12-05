const express = require("express");
const router = express.Router();



const verifyToken = require("../middleware/authMiddleware");

const {
    addFavorite,
    getFavorite,
    removeFavorite
} = require("../Controllers/favoriteController");

router.post("/:id", verifyToken, addFavorite);
router.get("/", verifyToken, getFavorite);
router.delete("/:id",verifyToken,removeFavorite);

module.exports = router;