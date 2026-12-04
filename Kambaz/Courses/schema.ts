import mongoose from "mongoose";
const courseSchema = new mongoose.Schema({
  _id: String,
  name: String,
  number: String,
  credits: Number,
  description: String,
  image: String,
  // book uses Date but the date input on the dashboard needs plain 2023-01-10 strings
  startDate: String,
  endDate: String,
  department: String,
  term: String,
},
{ collection: "courses" });
export default courseSchema;
