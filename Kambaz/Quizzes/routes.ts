import QuizzesDao from "./dao";
import QuizAttemptsDao from "../QuizAttempts/dao";
import EnrollmentsDao from "../Enrollments/dao";
import { v4 as uuidv4 } from "uuid";
import { stripQuiz } from "../QuizAttempts/grade";
export default function QuizRoutes(app) {
  const dao = QuizzesDao();
  const attemptsDao = QuizAttemptsDao();
  const enrollmentsDao = EnrollmentsDao();
  const isFaculty = (user) => ["FACULTY", "TA", "ADMIN"].includes(user.role);

  const checkCourse = async (req, res, courseId) => {
    const currentUser = req.session["currentUser"];
    if (!currentUser) {
      res.sendStatus(401);
      return null;
    }
    if (currentUser.role === "ADMIN") {
      return currentUser;
    }
    const enrollments = await enrollmentsDao.findEnrollmentsForUser(currentUser._id);
    if (!enrollments.some((enrollment) => enrollment.course === courseId)) {
      res.sendStatus(403);
      return null;
    }
    return currentUser;
  };

  const loadQuiz = async (req, res) => {
    const quiz = await dao.findQuizById(req.params.quizId);
    if (!quiz) {
      res.sendStatus(404);
      return {};
    }
    const currentUser = await checkCourse(req, res, quiz.course);
    if (!currentUser) {
      return {};
    }
    if (!isFaculty(currentUser) && !quiz.published) {
      res.sendStatus(404);
      return {};
    }
    return { quiz, currentUser };
  };

  const validateQuiz = (quiz) => {
    if (!quiz.title || quiz.title.trim() === "") {
      return "Title is required";
    }
    if (quiz.availableDate && quiz.untilDate &&
      new Date(quiz.untilDate) < new Date(quiz.availableDate)) {
      return "Until date can't be before the available date";
    }
    if (quiz.howManyAttempts !== undefined && Number(quiz.howManyAttempts) < 1) {
      return "How many attempts has to be at least 1";
    }
    if (quiz.timeLimit !== undefined && Number(quiz.timeLimit) < 0) {
      return "Time limit can't be negative";
    }
    for (const question of quiz.questions || []) {
      if (Number(question.points) < 0) {
        return "Points can't be negative";
      }
      if (question.type === "MULTIPLE_CHOICE") {
        const choices = (question.choices || []).filter((c) => c.text && c.text.trim() !== "");
        if (choices.length < 2) {
          return "Multiple choice questions need at least 2 answers";
        }
        if (choices.filter((c) => c.correct).length !== 1) {
          return "Multiple choice questions need exactly one correct answer";
        }
      } else if (question.type === "TRUE_FALSE") {
        if (typeof question.correctAnswer !== "boolean") {
          return "Pick true or false";
        }
      } else if (question.type === "FILL_IN_BLANK") {
        const blanks = (question.blanks || []).filter((b) => b && b.trim() !== "");
        if (blanks.length < 1) {
          return "Fill in the blank questions need at least 1 answer";
        }
      } else {
        return "Unknown question type";
      }
    }
    return null;
  };

  const cleanQuestions = (questions) =>
    (questions || []).map((question) => {
      const cleaned = {
        _id: question._id || uuidv4(),
        type: question.type,
        title: question.title || "",
        points: Number(question.points) || 0,
        question: question.question || "",
        choices: [],
        correctAnswer: undefined,
        blanks: [],
      };
      if (question.type === "MULTIPLE_CHOICE") {
        cleaned.choices = question.choices
          .filter((c) => c.text && c.text.trim() !== "")
          .map((c) => ({ _id: c._id || uuidv4(), text: c.text, correct: !!c.correct }));
      }
      if (question.type === "TRUE_FALSE") {
        cleaned.correctAnswer = question.correctAnswer;
      }
      if (question.type === "FILL_IN_BLANK") {
        cleaned.blanks = question.blanks.filter((b) => b && b.trim() !== "");
      }
      return cleaned;
    });

  const findQuizzesForCourse = async (req, res) => {
    const { courseId } = req.params;
    const currentUser = await checkCourse(req, res, courseId);
    if (!currentUser) {
      return;
    }
    const quizzes = await dao.findQuizzesForCourse(courseId);
    if (isFaculty(currentUser)) {
      res.json(quizzes);
      return;
    }
    const published = quizzes.filter((quiz) => quiz.published);
    const list = [];
    for (const quiz of published) {
      await attemptsDao.finishLateAttempts(quiz._id, currentUser._id);
      const attempts = await attemptsDao.findAttemptsForQuizAndUser(quiz._id, currentUser._id);
      const submitted = attempts.filter((a) => a.status === "SUBMITTED");
      const last = submitted[submitted.length - 1];
      list.push({
        ...stripQuiz(quiz),
        lastScore: last ? { score: last.score, totalPoints: last.totalPoints } : null,
      });
    }
    res.json(list);
  };

  const createQuizForCourse = async (req, res) => {
    const { courseId } = req.params;
    const currentUser = await checkCourse(req, res, courseId);
    if (!currentUser) {
      return;
    }
    if (!isFaculty(currentUser)) {
      res.sendStatus(403);
      return;
    }
    const quiz = await dao.createQuiz({
      title: "Unnamed Quiz",
      description: "",
      ...req.body,
      course: courseId,
    });
    res.json(quiz);
  };

  const findQuizById = async (req, res) => {
    const { quiz, currentUser } = await loadQuiz(req, res);
    if (!quiz) {
      return;
    }
    if (isFaculty(currentUser)) {
      res.json(quiz);
      return;
    }
    res.json(stripQuiz(quiz));
  };

  const updateQuiz = async (req, res) => {
    const { quiz, currentUser } = await loadQuiz(req, res);
    if (!quiz) {
      return;
    }
    if (!isFaculty(currentUser)) {
      res.sendStatus(403);
      return;
    }
    const updates = { ...req.body };
    delete updates._id;
    delete updates.course;
    delete updates.createdAt;
    const message = validateQuiz({ ...quiz, ...updates });
    if (message) {
      res.status(400).json({ message });
      return;
    }
    if (updates.questions) {
      updates.questions = cleanQuestions(updates.questions);
    }
    const questions = updates.questions || quiz.questions || [];
    updates.points = questions.reduce((sum, q) => sum + (Number(q.points) || 0), 0);
    res.json(await dao.updateQuiz(quiz._id, updates));
  };

  const deleteQuiz = async (req, res) => {
    const { quiz, currentUser } = await loadQuiz(req, res);
    if (!quiz) {
      return;
    }
    if (!isFaculty(currentUser)) {
      res.sendStatus(403);
      return;
    }
    await dao.deleteQuiz(quiz._id);
    res.sendStatus(200);
  };

  const publishQuiz = async (req, res) => {
    const { quiz, currentUser } = await loadQuiz(req, res);
    if (!quiz) {
      return;
    }
    if (!isFaculty(currentUser)) {
      res.sendStatus(403);
      return;
    }
    res.json(await dao.updateQuiz(quiz._id, { published: !!req.body.published }));
  };

  const copyQuiz = async (req, res) => {
    const { quiz, currentUser } = await loadQuiz(req, res);
    if (!quiz) {
      return;
    }
    if (!isFaculty(currentUser)) {
      res.sendStatus(403);
      return;
    }
    const { courseId } = req.body;
    if (!courseId) {
      res.status(400).json({ message: "Pick a course" });
      return;
    }
    const allowed = await checkCourse(req, res, courseId);
    if (!allowed) {
      return;
    }
    const copy = await dao.copyQuiz(quiz, courseId);
    res.json(copy);
  };

  app.get("/api/courses/:courseId/quizzes", findQuizzesForCourse);
  app.post("/api/courses/:courseId/quizzes", createQuizForCourse);
  app.get("/api/quizzes/:quizId", findQuizById);
  app.put("/api/quizzes/:quizId", updateQuiz);
  app.delete("/api/quizzes/:quizId", deleteQuiz);
  app.put("/api/quizzes/:quizId/publish", publishQuiz);
  app.post("/api/quizzes/:quizId/copy", copyQuiz);
}
