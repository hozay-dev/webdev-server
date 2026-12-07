import QuizAttemptsDao from "./dao";
import QuizzesDao from "../Quizzes/dao";
import EnrollmentsDao from "../Enrollments/dao";
import {
  attemptsAllowed,
  availabilityOf,
  deadlineFor,
  isPastGrace,
  stripQuestion,
  stripQuiz,
} from "./grade";
export default function QuizAttemptRoutes(app) {
  const dao = QuizAttemptsDao();
  const quizzesDao = QuizzesDao();
  const enrollmentsDao = EnrollmentsDao();
  const isFaculty = (user) => ["FACULTY", "TA", "ADMIN"].includes(user.role);

  // only students take quizzes, faculty use preview
  const loadQuizForStudent = async (req, res) => {
    const currentUser = req.session["currentUser"];
    if (!currentUser) {
      res.sendStatus(401);
      return {};
    }
    const quiz = await quizzesDao.findQuizById(req.params.quizId);
    if (!quiz) {
      res.sendStatus(404);
      return {};
    }
    const enrollments = await enrollmentsDao.findEnrollmentsForUser(currentUser._id);
    if (!enrollments.some((enrollment) => enrollment.course === quiz.course)) {
      res.sendStatus(403);
      return {};
    }
    if (isFaculty(currentUser)) {
      res.status(403).json({ message: "Faculty can only preview quizzes" });
      return {};
    }
    if (!quiz.published) {
      res.sendStatus(404);
      return {};
    }
    return { quiz, currentUser };
  };

  const loadMyAttempt = async (req, res) => {
    const currentUser = req.session["currentUser"];
    if (!currentUser) {
      res.sendStatus(401);
      return null;
    }
    const attempt = await dao.findAttemptById(req.params.attemptId);
    if (!attempt) {
      res.sendStatus(404);
      return null;
    }
    if (attempt.user !== currentUser._id) {
      res.sendStatus(403);
      return null;
    }
    if (attempt.status === "SUBMITTED") {
      res.status(403).json({ message: "This attempt was already submitted" });
      return null;
    }
    return attempt;
  };

  // questions in the order this attempt got them, without the answers
  const questionsFor = (quiz, attempt) =>
    (quiz.questions || []).map((question) => {
      const stripped = stripQuestion(question);
      const order = attempt.choiceOrder ? attempt.choiceOrder[question._id] : null;
      if (order) {
        const inOrder = order
          .map((id) => stripped.choices.find((c) => c._id === id))
          .filter((c) => c);
        const rest = stripped.choices.filter((c) => !order.includes(c._id));
        stripped.choices = [...inOrder, ...rest];
      }
      return stripped;
    });

  const sendAttempt = (res, quiz, attempt) => {
    res.json({
      ...attempt,
      now: new Date().toISOString(),
      quiz: stripQuiz(quiz),
      questions: questionsFor(quiz, attempt),
    });
  };

  // the answer key only goes out after submitting and if the quiz shows it
  const attemptForStudent = (quiz, attempt) => {
    if (quiz.showCorrectAnswers === "NEVER") {
      return { ...attempt, snapshot: (attempt.snapshot || []).map(stripQuestion) };
    }
    return attempt;
  };

  const shuffle = (list) => {
    const copy = [...list];
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  };

  const startAttempt = async (req, res) => {
    const { quiz, currentUser } = await loadQuizForStudent(req, res);
    if (!quiz) {
      return;
    }
    await dao.finishLateAttempts(quiz._id, currentUser._id);
    const attempts = await dao.findAttemptsForQuizAndUser(quiz._id, currentUser._id);
    const open = attempts.find((a) => a.status === "IN_PROGRESS");
    // refreshing the take page just picks up the same attempt
    if (open) {
      sendAttempt(res, quiz, open);
      return;
    }
    if (req.body && req.body.resumeOnly) {
      res.status(404).json({ message: "No attempt in progress" });
      return;
    }
    const availability = availabilityOf(quiz);
    if (availability !== "AVAILABLE") {
      res.status(403).json({ message: availability === "CLOSED" ? "This quiz is closed" : "This quiz isn't available yet" });
      return;
    }
    const submitted = attempts.filter((a) => a.status === "SUBMITTED");
    if (submitted.length >= attemptsAllowed(quiz)) {
      res.status(403).json({ message: "No attempts left" });
      return;
    }
    if (quiz.accessCode && (!req.body || req.body.accessCode !== quiz.accessCode)) {
      res.status(403).json({ message: "Wrong access code" });
      return;
    }
    const startedAt = new Date();
    const deadline = deadlineFor(quiz, startedAt);
    const choiceOrder = {};
    for (const question of quiz.questions || []) {
      if (question.type === "MULTIPLE_CHOICE") {
        const ids = question.choices.map((c) => c._id);
        choiceOrder[question._id] = quiz.shuffleAnswers ? shuffle(ids) : ids;
      }
    }
    const created = await dao.createAttempt({
      quiz: quiz._id,
      course: quiz.course,
      user: currentUser._id,
      attemptNumber: attempts.length + 1,
      status: "IN_PROGRESS",
      startedAt: startedAt.toISOString(),
      deadline: deadline ? deadline.toISOString() : null,
      choiceOrder,
      answers: {},
    });
    sendAttempt(res, quiz, created.toObject());
  };

  const saveAnswers = async (req, res) => {
    const attempt = await loadMyAttempt(req, res);
    if (!attempt) {
      return;
    }
    if (isPastGrace(attempt)) {
      await dao.finishAttempt(attempt, attempt.answers, attempt.deadline);
      res.status(403).json({ message: "Time is up" });
      return;
    }
    await dao.saveAnswers(attempt._id, req.body.answers || {});
    res.json({ savedAt: new Date().toISOString() });
  };

  const submitAttempt = async (req, res) => {
    const attempt = await loadMyAttempt(req, res);
    if (!attempt) {
      return;
    }
    let answers = attempt.answers;
    let submittedAt = new Date().toISOString();
    // too late, only what was already saved counts
    if (isPastGrace(attempt)) {
      submittedAt = attempt.deadline;
    } else if (req.body && req.body.answers) {
      answers = req.body.answers;
    }
    const finished = await dao.finishAttempt(attempt, answers, submittedAt);
    const quiz = await quizzesDao.findQuizById(attempt.quiz);
    res.json(attemptForStudent(quiz || {}, finished));
  };

  const findLastAttempt = async (req, res) => {
    const { quiz, currentUser } = await loadQuizForStudent(req, res);
    if (!quiz) {
      return;
    }
    await dao.finishLateAttempts(quiz._id, currentUser._id);
    const attempts = await dao.findAttemptsForQuizAndUser(quiz._id, currentUser._id);
    const submitted = attempts.filter((a) => a.status === "SUBMITTED");
    const last = submitted[submitted.length - 1];
    res.json({
      attempt: last ? attemptForStudent(quiz, last) : null,
      attemptsUsed: submitted.length,
      attemptsAllowed: attemptsAllowed(quiz),
      inProgress: attempts.some((a) => a.status === "IN_PROGRESS"),
    });
  };

  app.post("/api/quizzes/:quizId/attempts", startAttempt);
  app.put("/api/attempts/:attemptId/answers", saveAnswers);
  app.post("/api/attempts/:attemptId/submit", submitAttempt);
  app.get("/api/quizzes/:quizId/attempts/last", findLastAttempt);
}
