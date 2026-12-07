import "dotenv/config";
import mongoose from "mongoose";
import db from "./index";
import userModel from "../Users/model";
import courseModel from "../Courses/model";
import moduleModel from "../Modules/model";
import assignmentModel from "../Assignments/model";
import enrollmentModel from "../Enrollments/model";
import seedPazza from "../Pazza/seed";
import seedQuizzes from "../Quizzes/seed";
import quizModel from "../Quizzes/model";

const CONNECTION_STRING =
  process.env.DATABASE_CONNECTION_STRING ||
  "mongodb://127.0.0.1:27017/kambaz";
await mongoose.connect(CONNECTION_STRING);

// kambaz is the real one render uses, dont wipe it by accident
if (mongoose.connection.name === "kambaz" && !process.argv.includes("--prod")) {
  console.log("this is the kambaz database, run it with --prod if you mean it");
  await mongoose.disconnect();
  process.exit(1);
}

// wipe and insert again so running it twice is fine, sessions dont get touched
await userModel.deleteMany({});
await courseModel.deleteMany({});
await moduleModel.deleteMany({});
await assignmentModel.deleteMany({});
await enrollmentModel.deleteMany({});

await userModel.insertMany(db.users);
await courseModel.insertMany(db.courses);
await moduleModel.insertMany(db.modules);
await assignmentModel.insertMany(db.assignments);
await enrollmentModel.insertMany(db.enrollments);

await seedPazza();

await seedQuizzes();

console.log("database:", mongoose.connection.name);
console.log("users", await userModel.countDocuments());
console.log("courses", await courseModel.countDocuments());
console.log("modules", await moduleModel.countDocuments());
console.log("assignments", await assignmentModel.countDocuments());
console.log("enrollments", await enrollmentModel.countDocuments());
console.log("quizzes", await quizModel.countDocuments());
await mongoose.disconnect();
