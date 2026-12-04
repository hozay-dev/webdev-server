import model from "./model";
import moduleModel from "../Modules/model";
import assignmentModel from "../Assignments/model";
import { v4 as uuidv4 } from "uuid";

export default function CoursesDao() {
  function findAllCourses() {
    return model.find();
  }
  function findCourseById(courseId) {
    return model.findById(courseId);
  }
  function createCourse(course) {
    const newCourse = { ...course, _id: uuidv4() };
    return model.create(newCourse);
  }
  async function deleteCourse(courseId) {
    // otherwise the modules and assignments stick around for a course that doesnt exist
    await moduleModel.deleteMany({ course: courseId });
    await assignmentModel.deleteMany({ course: courseId });
    return model.deleteOne({ _id: courseId });
  }
  async function updateCourse(courseId, courseUpdates) {
    await model.updateOne({ _id: courseId }, { $set: courseUpdates });
    // the dashboard puts whatever comes back straight in the store
    return model.findById(courseId);
  }
  return {
    findAllCourses, findCourseById,
    createCourse, deleteCourse, updateCourse,
  };
}
