import quizModel from "./model";
import attemptModel from "../QuizAttempts/model";
import { gradeAnswers } from "../QuizAttempts/grade";

const DAY = 24 * 60 * 60 * 1000;
// dates are from whenever the seed runs so the statuses stay right
const daysFromNow = (days, hour = 23, minute = 59) => {
  const date = new Date(Date.now() + days * DAY);
  date.setHours(hour, minute, 0, 0);
  return date.toISOString();
};

const domQuiz = {
  _id: "QZ101",
  course: "RS101",
  title: "Q3 - JS and the DOM",
  description:
    "<p>covers the DOM and events stuff from week 6. you get 2 tries and only the last one counts so dont rush the second one</p>",
  quizType: "GRADED_QUIZ",
  assignmentGroup: "QUIZZES",
  shuffleAnswers: true,
  timeLimit: 20,
  multipleAttempts: true,
  howManyAttempts: 2,
  showCorrectAnswers: "IMMEDIATELY",
  accessCode: "",
  oneQuestionAtATime: false,
  webcamRequired: false,
  lockQuestionsAfterAnswering: false,
  dueDate: daysFromNow(14),
  availableDate: daysFromNow(-2, 8, 0),
  untilDate: daysFromNow(30),
  published: true,
  questions: [
    {
      _id: "QZ101-1",
      type: "MULTIPLE_CHOICE",
      title: "getElementById",
      points: 4,
      question: "<p>What does <code>document.getElementById(\"nav\")</code> return if theres no element with that id?</p>",
      choices: [
        { _id: "QZ101-1a", text: "null", correct: true },
        { _id: "QZ101-1b", text: "undefined", correct: false },
        { _id: "QZ101-1c", text: "an empty array", correct: false },
        { _id: "QZ101-1d", text: "it throws an error", correct: false },
      ],
    },
    {
      _id: "QZ101-2",
      type: "MULTIPLE_CHOICE",
      title: "click events",
      points: 4,
      question: "<p>Which one adds a click handler to a button without wiping out the ones already there?</p>",
      choices: [
        { _id: "QZ101-2a", text: "button.onclick = handler", correct: false },
        { _id: "QZ101-2b", text: "button.addEventListener(\"click\", handler)", correct: true },
        { _id: "QZ101-2c", text: "button.click(handler)", correct: false },
      ],
    },
    {
      _id: "QZ101-3",
      type: "TRUE_FALSE",
      title: "let vs const",
      points: 2,
      question: "<p>You can push to an array that was declared with <code>const</code>.</p>",
      correctAnswer: true,
    },
    {
      _id: "QZ101-4",
      type: "TRUE_FALSE",
      title: "== vs ===",
      points: 2,
      question: "<p><code>\"5\" === 5</code> is true in JavaScript.</p>",
      correctAnswer: false,
    },
    {
      _id: "QZ101-5",
      type: "FILL_IN_BLANK",
      title: "array method",
      points: 4,
      question: "<p>The array method that makes a new array with only the items that pass a test is called ________</p>",
      blanks: ["filter", "filter()", ".filter"],
    },
    {
      _id: "QZ101-6",
      type: "FILL_IN_BLANK",
      title: "typeof",
      points: 4,
      question: "<p>What does <code>typeof null</code> give you? (yes really)</p>",
      blanks: ["object", "\"object\""],
    },
  ],
};

const nodeQuiz = {
  _id: "QZ102",
  course: "RS101",
  title: "Q4 - Node + Express",
  description:
    "<p>access code is on the board in class. one question at a time and you cant see the answers after, we go over it on thursday</p>",
  quizType: "GRADED_QUIZ",
  assignmentGroup: "QUIZZES",
  shuffleAnswers: false,
  timeLimit: 15,
  multipleAttempts: false,
  howManyAttempts: 1,
  showCorrectAnswers: "NEVER",
  accessCode: "spaghetti",
  oneQuestionAtATime: true,
  webcamRequired: false,
  lockQuestionsAfterAnswering: false,
  dueDate: daysFromNow(14, 13, 0),
  availableDate: daysFromNow(-1, 9, 0),
  untilDate: daysFromNow(30, 13, 0),
  published: true,
  questions: [
    {
      _id: "QZ102-1",
      type: "MULTIPLE_CHOICE",
      title: "route params",
      points: 5,
      question: "<p>For the route <code>/api/courses/:cid</code> where do you read <code>cid</code> from?</p>",
      choices: [
        { _id: "QZ102-1a", text: "req.query.cid", correct: false },
        { _id: "QZ102-1b", text: "req.params.cid", correct: true },
        { _id: "QZ102-1c", text: "req.body.cid", correct: false },
      ],
    },
    {
      _id: "QZ102-2",
      type: "TRUE_FALSE",
      title: "express.json",
      points: 5,
      question: "<p>Without <code>app.use(express.json())</code> req.body is undefined on a JSON post.</p>",
      correctAnswer: true,
    },
    {
      _id: "QZ102-3",
      type: "FILL_IN_BLANK",
      title: "status code",
      points: 5,
      question: "<p>The status code you send back when someone isnt logged in is ____</p>",
      blanks: ["401"],
    },
  ],
};

const htmlQuiz = {
  _id: "QZ103",
  course: "RS101",
  title: "Q1 - HTML",
  description: "<p>first quiz, just the html chapter. tables forms and labels</p>",
  quizType: "GRADED_QUIZ",
  assignmentGroup: "QUIZZES",
  shuffleAnswers: true,
  timeLimit: 30,
  multipleAttempts: false,
  howManyAttempts: 1,
  showCorrectAnswers: "IMMEDIATELY",
  accessCode: "",
  oneQuestionAtATime: true,
  webcamRequired: false,
  lockQuestionsAfterAnswering: false,
  dueDate: daysFromNow(-14, 13, 0),
  availableDate: daysFromNow(-21, 9, 0),
  untilDate: daysFromNow(-14, 13, 0),
  published: true,
  questions: [
    {
      _id: "QZ103-1",
      type: "TRUE_FALSE",
      title: "label and input",
      points: 1,
      question:
        "<p>An HTML <u>label</u> element can be tied to an <u>input</u> by giving the label a <u>for</u> that matches the input id. Clicking the label text then focuses the input.</p>",
      correctAnswer: true,
    },
    {
      _id: "QZ103-2",
      type: "MULTIPLE_CHOICE",
      title: "table rows",
      points: 2,
      question: "<p>Which tag makes a row in a table?</p>",
      choices: [
        { _id: "QZ103-2a", text: "<td>", correct: false },
        { _id: "QZ103-2b", text: "<tr>", correct: true },
        { _id: "QZ103-2c", text: "<th>", correct: false },
        { _id: "QZ103-2d", text: "<row>", correct: false },
      ],
    },
    {
      _id: "QZ103-3",
      type: "FILL_IN_BLANK",
      title: "radio buttons",
      points: 2,
      question: "<p>Radio buttons only let you pick one if they all have the same ______ attribute</p>",
      blanks: ["name"],
    },
  ],
};

const mongoQuiz = {
  _id: "QZ104",
  course: "RS101",
  title: "Q5 - Mongo and Mongoose",
  description: "<p>opens after we finish chapter 6</p>",
  quizType: "GRADED_QUIZ",
  assignmentGroup: "QUIZZES",
  shuffleAnswers: true,
  timeLimit: 20,
  multipleAttempts: false,
  howManyAttempts: 1,
  showCorrectAnswers: "IMMEDIATELY",
  accessCode: "",
  oneQuestionAtATime: true,
  webcamRequired: false,
  lockQuestionsAfterAnswering: false,
  dueDate: daysFromNow(23, 13, 0),
  availableDate: daysFromNow(21, 11, 40),
  untilDate: daysFromNow(23, 13, 0),
  published: true,
  questions: [
    {
      _id: "QZ104-1",
      type: "MULTIPLE_CHOICE",
      title: "find one",
      points: 3,
      question: "<p>Which mongoose call gets one document by its _id?</p>",
      choices: [
        { _id: "QZ104-1a", text: "model.findById(id)", correct: true },
        { _id: "QZ104-1b", text: "model.get(id)", correct: false },
        { _id: "QZ104-1c", text: "model.select(id)", correct: false },
      ],
    },
    {
      _id: "QZ104-2",
      type: "TRUE_FALSE",
      title: "collections",
      points: 2,
      question: "<p>A Mongo collection needs a fixed schema before you can insert into it.</p>",
      correctAnswer: false,
    },
  ],
};

const draftQuiz = {
  _id: "QZ105",
  course: "RS101",
  title: "EXAM 2 FA23 (draft, dont publish yet)",
  description: "<p>still adding questions for react and redux</p>",
  quizType: "GRADED_QUIZ",
  assignmentGroup: "EXAMS",
  shuffleAnswers: true,
  timeLimit: 60,
  multipleAttempts: false,
  howManyAttempts: 1,
  showCorrectAnswers: "NEVER",
  accessCode: "",
  oneQuestionAtATime: false,
  webcamRequired: true,
  lockQuestionsAfterAnswering: true,
  dueDate: daysFromNow(28, 13, 0),
  availableDate: daysFromNow(28, 10, 30),
  untilDate: daysFromNow(28, 13, 0),
  published: false,
  questions: [
    {
      _id: "QZ105-1",
      type: "TRUE_FALSE",
      title: "useState",
      points: 5,
      question: "<p>Calling the setter from useState changes the value right away on the same line.</p>",
      correctAnswer: false,
    },
  ],
};

const cssQuiz = {
  _id: "QZ201",
  course: "RS102",
  title: "Q2 - CSS flexbox",
  description: "<p>flexbox and the box model. bring the flexbox froggy screenshot if you did it</p>",
  quizType: "PRACTICE_QUIZ",
  assignmentGroup: "QUIZZES",
  shuffleAnswers: true,
  timeLimit: 0,
  multipleAttempts: true,
  howManyAttempts: 3,
  showCorrectAnswers: "IMMEDIATELY",
  accessCode: "",
  oneQuestionAtATime: false,
  webcamRequired: false,
  lockQuestionsAfterAnswering: false,
  dueDate: daysFromNow(14, 13, 0),
  availableDate: daysFromNow(-3, 9, 0),
  untilDate: null,
  published: true,
  questions: [
    {
      _id: "QZ201-1",
      type: "MULTIPLE_CHOICE",
      title: "center it",
      points: 5,
      question: "<p>With <code>display: flex</code> which one centers the items left to right?</p>",
      choices: [
        { _id: "QZ201-1a", text: "align-items: center", correct: false },
        { _id: "QZ201-1b", text: "justify-content: center", correct: true },
        { _id: "QZ201-1c", text: "text-align: center", correct: false },
      ],
    },
    {
      _id: "QZ201-2",
      type: "FILL_IN_BLANK",
      title: "box model",
      points: 5,
      question: "<p>The space between the border and the content is the ______</p>",
      blanks: ["padding"],
    },
  ],
};

const quizzes = [domQuiz, nodeQuiz, htmlQuiz, mongoQuiz, draftQuiz, cssQuiz];

export default async function seedQuizzes() {
  await quizModel.deleteMany({});
  await attemptModel.deleteMany({});
  await quizModel.insertMany(
    quizzes.map((quiz) => ({
      ...quiz,
      points: quiz.questions.reduce((sum, q) => sum + q.points, 0),
      createdAt: daysFromNow(-30, 12, 0),
    })),
  );
  // iron_man took Q1 before it closed so the list has a score to show
  const answers = { "QZ103-1": false, "QZ103-2": "QZ103-2b", "QZ103-3": "Name " };
  const { results, score, totalPoints } = gradeAnswers(htmlQuiz.questions, answers);
  await attemptModel.create({
    _id: "QA1",
    quiz: htmlQuiz._id,
    course: htmlQuiz.course,
    user: "123",
    attemptNumber: 1,
    status: "SUBMITTED",
    startedAt: daysFromNow(-15, 19, 2),
    deadline: daysFromNow(-15, 19, 32),
    submittedAt: daysFromNow(-15, 19, 21),
    choiceOrder: { "QZ103-2": ["QZ103-2c", "QZ103-2a", "QZ103-2d", "QZ103-2b"] },
    answers,
    snapshot: htmlQuiz.questions,
    results,
    score,
    totalPoints,
  });
}
