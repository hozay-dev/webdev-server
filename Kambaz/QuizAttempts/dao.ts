import model from "./model";
import quizModel from "../Quizzes/model";
import { v4 as uuidv4 } from "uuid";
import { gradeAnswers, isPastGrace } from "./grade";
export default function QuizAttemptsDao() {
  const findAttemptsForQuizAndUser = (quizId, userId) =>
    model.find({ quiz: quizId, user: userId }).sort({ attemptNumber: 1 }).lean();
  const findAttemptById = (attemptId) => model.findById(attemptId).lean();
  const createAttempt = (attempt) =>
    model.create({ ...attempt, _id: uuidv4() });
  const saveAnswers = (attemptId, answers) =>
    model.updateOne({ _id: attemptId, status: "IN_PROGRESS" }, { $set: { answers } });
  // grades with the quiz as it is right now and keeps a copy of the questions
  // so editing the quiz later doesnt change this score
  const finishAttempt = async (attempt, answers, submittedAt) => {
    const quiz = await quizModel.findById(attempt.quiz).lean();
    const snapshot = quiz ? quiz.questions : [];
    const { results, score, totalPoints } = gradeAnswers(snapshot, answers);
    await model.updateOne(
      { _id: attempt._id },
      {
        $set: {
          status: "SUBMITTED",
          answers: answers || {},
          submittedAt,
          snapshot,
          results,
          score,
          totalPoints,
        },
      },
    );
    return model.findById(attempt._id).lean();
  };
  // anything still in progress way past the deadline gets graded from what was saved
  const finishLateAttempts = async (quizId, userId) => {
    const open = await model
      .find({ quiz: quizId, user: userId, status: "IN_PROGRESS" })
      .lean();
    for (const attempt of open) {
      if (isPastGrace(attempt)) {
        await finishAttempt(attempt, attempt.answers, attempt.deadline);
      }
    }
  };
  return {
    findAttemptsForQuizAndUser,
    findAttemptById,
    createAttempt,
    saveAnswers,
    finishAttempt,
    finishLateAttempts,
  };
}
