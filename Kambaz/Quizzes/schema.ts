import mongoose from "mongoose";
const choiceSchema = new mongoose.Schema({
  _id: String,
  text: String,
  correct: Boolean,
});
const questionSchema = new mongoose.Schema({
  _id: String,
  type: {
    type: String,
    enum: ["MULTIPLE_CHOICE", "TRUE_FALSE", "FILL_IN_BLANK"],
    default: "MULTIPLE_CHOICE",
  },
  title: String,
  points: Number,
  question: String,
  choices: [choiceSchema],
  correctAnswer: Boolean,
  blanks: [String],
});
const quizSchema = new mongoose.Schema({
  _id: String,
  course: { type: String, ref: "CourseModel" },
  title: String,
  description: String,
  quizType: {
    type: String,
    enum: ["GRADED_QUIZ", "PRACTICE_QUIZ", "GRADED_SURVEY", "UNGRADED_SURVEY"],
    default: "GRADED_QUIZ",
  },
  assignmentGroup: {
    type: String,
    enum: ["QUIZZES", "EXAMS", "ASSIGNMENTS", "PROJECT"],
    default: "QUIZZES",
  },
  shuffleAnswers: { type: Boolean, default: true },
  timeLimit: { type: Number, default: 20 },
  multipleAttempts: { type: Boolean, default: false },
  howManyAttempts: { type: Number, default: 1 },
  showCorrectAnswers: {
    type: String,
    enum: ["IMMEDIATELY", "NEVER"],
    default: "IMMEDIATELY",
  },
  accessCode: { type: String, default: "" },
  oneQuestionAtATime: { type: Boolean, default: true },
  webcamRequired: { type: Boolean, default: false },
  lockQuestionsAfterAnswering: { type: Boolean, default: false },
  dueDate: { type: String, default: null },
  availableDate: { type: String, default: null },
  untilDate: { type: String, default: null },
  published: { type: Boolean, default: false },
  points: { type: Number, default: 0 },
  questions: [questionSchema],
  createdAt: String,
},
{ collection: "quizzes" });
export default quizSchema;
