import mongoose from "mongoose";
const attemptSchema = new mongoose.Schema({
  _id: String,
  quiz: { type: String, ref: "QuizModel" },
  course: String,
  user: { type: String, ref: "UserModel" },
  attemptNumber: Number,
  status: {
    type: String,
    enum: ["IN_PROGRESS", "SUBMITTED"],
    default: "IN_PROGRESS",
  },
  startedAt: String,
  deadline: { type: String, default: null },
  submittedAt: { type: String, default: null },
  choiceOrder: { type: mongoose.Schema.Types.Mixed, default: {} },
  answers: { type: mongoose.Schema.Types.Mixed, default: {} },
  snapshot: { type: Array, default: [] },
  results: { type: mongoose.Schema.Types.Mixed, default: {} },
  score: { type: Number, default: 0 },
  totalPoints: { type: Number, default: 0 },
},
{ collection: "quizattempts", minimize: false });
export default attemptSchema;
