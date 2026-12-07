import mongoose from "mongoose";
const answerSchema = new mongoose.Schema({
  _id: String,
  post: { type: String, ref: "PazzaPostModel" },
  author: { type: String, ref: "UserModel" },
  section: { type: String, enum: ["STUDENT", "INSTRUCTOR"] },
  html: String,
  createdAt: Date,
  updatedAt: Date,
},
{ collection: "pazza_answers" });
export default answerSchema;
