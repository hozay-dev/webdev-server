import model from "./model";
import { v4 as uuidv4 } from "uuid";
export default function AssignmentsDao() {
  const findAssignmentsForCourse = (courseId) =>
    model.find({ course: courseId });
  const createAssignment = (assignment) => {
    const created = { ...assignment, _id: uuidv4() };
    return model.create(created);
  };
  const updateAssignment = async (assignmentId, updates) => {
    await model.updateOne({ _id: assignmentId }, { $set: updates });
    return model.findById(assignmentId);
  };
  const deleteAssignment = (assignmentId) =>
    model.deleteOne({ _id: assignmentId });
  return {
    findAssignmentsForCourse,
    createAssignment,
    updateAssignment,
    deleteAssignment,
  };
}
