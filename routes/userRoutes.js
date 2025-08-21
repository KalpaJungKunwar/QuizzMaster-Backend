var express = require("express");

const {
  createUserController,
  loginHandleController,
  getUserListController,
  getMeController,
  updateUserController,
  deleteUserController,
  updateMeController,   // <-- added
} = require("../controller/userController");

const { validateTokenMiddleware } = require("../middleware/AuthMiddleware");

var router = express.Router();

/* Health check */
router.get("/", function (req, res) {
  res.json({ message: "User Controller is working" });
});

/* Public routes */
router.post("/create", createUserController);
router.post("/login", loginHandleController);

/* Protected routes */
router.get("/list", validateTokenMiddleware, getUserListController);   // admin only
router.get("/me", validateTokenMiddleware, getMeController);           // get own profile
router.put("/me", validateTokenMiddleware, updateMeController);        // update own profile (NEW ✅)

router.put("/:id", validateTokenMiddleware, updateUserController);     // admin update other users (no pw)
router.delete("/:id", validateTokenMiddleware, deleteUserController);  // admin delete

module.exports = router;
