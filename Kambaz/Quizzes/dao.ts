import model from "./model";
import attemptModel from "../QuizAttempts/model";
import { v4 as uuidv4 } from "uuid";
export default function QuizzesDao() {
  const findQuizzesForCourse = (courseId) =>
    model.find({ course: courseId }).lean();
  const findQuizById = (quizId) => model.findById(quizId).lean();
  const createQuiz = (quiz) => {
    const created = {
      ...quiz,
      _id: uuidv4(),
      questions: [],
      points: 0,
      published: false,
      createdAt: new Date().toISOString(),
    };
    return model.create(created);
  };
  const updateQuiz = async (quizId, updates) => {
    await model.updateOne({ _id: quizId }, { $set: updates });
    return model.findById(quizId).lean();
  };
  const deleteQuiz = async (quizId) => {
    await attemptModel.deleteMany({ quiz: quizId });
    return model.deleteOne({ _id: quizId });
  };
  const copyQuiz = (quiz, courseId) => {
    const questions = (quiz.questions || []).map((question) => ({
      ...question,
      _id: uuidv4(),
      choices: (question.choices || []).map((choice) => ({
        ...choice,
        _id: uuidv4(),
      })),
    }));
    const copy = {
      ...quiz,
      _id: uuidv4(),
      course: courseId,
      questions,
      published: false,
      createdAt: new Date().toISOString(),
    };
    return model.create(copy);
  };
  return {
    findQuizzesForCourse,
    findQuizById,
    createQuiz,
    updateQuiz,
    deleteQuiz,
    copyQuiz,
  };
}
