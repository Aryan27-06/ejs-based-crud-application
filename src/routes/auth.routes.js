const express = require("express");

const authController = require("../controllers/auth.controller");
const asyncHandler = require("../utils/async-handler");
const { redirectIfAuthenticated } = require("../middleware/auth.middleware");

const router = express.Router();

router.get("/register", redirectIfAuthenticated, authController.showRegister);
router.post("/register", redirectIfAuthenticated, asyncHandler(authController.register));
router.get("/login", redirectIfAuthenticated, authController.showLogin);
router.post("/login", redirectIfAuthenticated, asyncHandler(authController.login));
router.post("/logout", authController.logout);

module.exports = router;
