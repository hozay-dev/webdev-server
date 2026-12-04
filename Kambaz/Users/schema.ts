import mongoose from "mongoose";
const userSchema = new mongoose.Schema({
  _id: String,
  username: { type: String, required: true, unique: true },
  password: { type: String, required: true, select: false },
  firstName: String,
  email: String,
  lastName: String,
  dob: Date,
  role: {
    type: String,
    enum: ["STUDENT", "FACULTY", "ADMIN", "USER", "TA"],
    default: "USER",
  },
  loginId: String,
  section: String,
  // book uses Date but then the people table shows 2020-10-01T00:00:00.000Z
  lastActivity: String,
  totalActivity: String,
},
{ collection: "users" });
export default userSchema;
