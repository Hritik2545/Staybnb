
const express = require("express");
const router = express.Router();
const upload = require("../config/upload");

const {
  createProperty,
  getAllProperties,
  getPropertyByID,
  updateProperty,
  deleteProperty,
  getMyProperties
} = require("../Controllers/propertyController");

const verifyToken = require("../middleware/authMiddleware");

// Public routes
router.get("/", getAllProperties);

// IMPORTANT: Keep this BEFORE /:id
router.get("/my-properties", verifyToken, getMyProperties);

router.get("/:id", getPropertyByID);

// Protected host routes
router.post("/", verifyToken, upload.array("images", 10), createProperty);
router.put("/:id", verifyToken, updateProperty);
router.delete("/:id", verifyToken, deleteProperty);

module.exports = router;
