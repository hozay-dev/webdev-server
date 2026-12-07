import mongoose from "mongoose";
const folderSchema = new mongoose.Schema({
  _id: String,
  course: { type: String, ref: "CourseModel" },
  name: String,
  position: Number,
},
{ collection: "pazza_folders" });
folderSchema.index({ course: 1, name: 1 }, { unique: true });
export default folderSchema;
