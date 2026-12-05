const express = require("express");
const router = express.Router();
const {
    register,
    login,
    profile,
    adminPanel
} = require("../Controllers/authController");
const verifyToken = require("../middleware/authMiddleware");
const roleMiddleware = require("../middleware/roleMiddleware");

router.post("/register", register);
router.post("/login", login);
router.get(
    "/profile",
    verifyToken,
    profile
);
router.get("/admin",
            verifyToken,
            roleMiddleware("admin"),
            adminPanel
);
module.exports = router;