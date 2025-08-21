const AnswerModel = require("../model/AnswerModel");
const QuestionSet = require("../model/QuestionSetModel");
const mongoose = require("mongoose");

async function listQuestionSetController(req, res) {
  const questionSet = await QuestionSet.aggregate([
    {
      $project: {
        title: 1,
        questionCount: { $size: { $ifNull: ["$questions", []] } },
      },
    },
  ]);
  res.json({ questionSet });
}

async function getQuestionSetController(req, res) {
  const { id } = req.params;
  const questionSet = await QuestionSet.findById(id).select(
    "-questions.choices.correctAnswer"
  );
  if (!questionSet) {
    return res.status(404).json({ message: "Question set not found" });
  }
  res.json(questionSet);
}

async function saveAttemptedQuestionController(req, res) {
  const { questionSet: questionSetId, responses } = req.body;
  const { id: userId } = req.user;

  const questionSet = await QuestionSet.findById(questionSetId).select(
    "questions._id questions.choices._id questions.choices.correctAnswer"
  );
  if (!questionSet)
    return res.status(404).json({ message: "QuestionSet not found" });

  const result = (responses || []).reduce(
    (acc, current) => {
      const questions = Array.isArray(questionSet?.questions)
        ? questionSet.questions
        : [];

      const q = questions.find(
        (qn) => String(qn._id) === String(current.questionId)
      );
      if (!q) return acc;

      const correctIds = (q.choices || []).reduce((ids, c) => {
        if (c?.correctAnswer) ids.push(String(c._id));
        return ids;
      }, []);

      const selected = current.selectedChoicesIds || [];

      const allSelectedAreCorrect = selected.every((selId) =>
        correctIds.includes(String(selId))
      );
      const allCorrectWereSelected = correctIds.every((cid) =>
        selected.includes(String(cid))
      );
      const isCorrect =
        allSelectedAreCorrect &&
        allCorrectWereSelected &&
        selected.length === correctIds.length;

      acc.total += 1;
      if (isCorrect) acc.score += 1;

      acc.details.push({
        questionId: String(q._id),
        selectedChoicesIds: selected.map(String),
        isCorrect,
      });

      return acc;
    },
    { score: 0, total: 0, details: [] }
  );

  const savedAttempt = await new AnswerModel({
    questionSet: questionSetId,
    user: userId,
    responses,
    score: result.score,
    total: result.total,
    details: result.details,
  }).save();

  return res.status(201).json({
    message: "Graded",
    data: {
      score: result.score,
      total: result.total,
      details: result.details,
      attemptId: savedAttempt._id,
    },
  });
}

async function listUserAttemptsController(req, res) {
  const { id: userId } = req.user;

  try {
    const attempts = await AnswerModel.find({ user: userId })
      .populate("questionSet", "title")
      .sort({ createdAt: -1 });

    res.json({ attempts });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Error fetching attempts" });
  }
}

async function deleteQuestionSetController(req, res) {
  const { id } = req.params;

  try {
    const questionSet = await QuestionSet.findByIdAndDelete(id);

    if (!questionSet) {
      return res.status(404).json({ message: "Question set not found" });
    }

    await AnswerModel.deleteMany({ questionSet: id });

    res.json({ message: "Question set deleted successfully" });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Error deleting question set" });
  }
}

module.exports = {
  listQuestionSetController,
  getQuestionSetController,
  saveAttemptedQuestionController,
  listUserAttemptsController,
  deleteQuestionSetController, // <-- added
};
