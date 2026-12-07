import mongoose from "mongoose";
const followupSchema = new mongoose.Schema({
  _id: String,
  post: { type: String, ref: "PazzaPostModel" },
  parent: { type: String, default: null },
  author: { type: String, ref: "UserModel" },
  text: String,
  resolved: { type: Boolean, default: false },
  createdAt: Date,
  updatedAt: Date,
},
{ collection: "pazza_followups" });
export default followupSchema;
