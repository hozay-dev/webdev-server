import mongoose from "mongoose";
const postSchema = new mongoose.Schema({
  _id: String,
  course: { type: String, ref: "CourseModel" },
  type: { type: String, enum: ["QUESTION", "NOTE"], default: "QUESTION" },
  summary: String,
  details: String,
  folders: [String],
  author: { type: String, ref: "UserModel" },
  postTo: { type: String, enum: ["CLASS", "INDIVIDUAL"], default: "CLASS" },
  visibleTo: [String],
  visibleToInstructors: { type: Boolean, default: false },
  viewedBy: [String],
  createdAt: Date,
  updatedAt: Date,
},
{ collection: "pazza_posts" });
export default postSchema;
