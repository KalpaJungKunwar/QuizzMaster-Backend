var express = require("express");
const {
  listQuestionSetController,
  getQuestionSetController,
  saveAttemptedQuestionController,
  listUserAttemptsController,
  deleteQuestionSetController, 
} = require("../controller/questionController");
const { createQuestionSetController } = require("../controller/adminController");
const { validateTokenMiddleware } = require("../middleware/AuthMiddleware");

var router = express.Router();

router.get("/set/list", validateTokenMiddleware, listQuestionSetController);
router.get("/set/:id", validateTokenMiddleware, getQuestionSetController);
router.post("/set/create", validateTokenMiddleware, createQuestionSetController);
router.delete("/set/:id", validateTokenMiddleware, deleteQuestionSetController); 

router.post("/answer/attempt", validateTokenMiddleware, saveAttemptedQuestionController);
router.get("/answer/list", validateTokenMiddleware, listUserAttemptsController);

module.exports = router;
