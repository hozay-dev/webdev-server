import AssignmentsDao from "./dao";
export default function AssignmentRoutes(app) {
  const dao = AssignmentsDao();
  const canEdit = (req, res) => {
    const currentUser = req.session["currentUser"];
    if (!currentUser) {
      res.sendStatus(401);
      return false;
    }
    if (!["FACULTY", "TA", "ADMIN"].includes(currentUser.role)) {
      res.sendStatus(403);
      return false;
    }
    return true;
  };
  const findAssignmentsForCourse = async (req, res) => {
    res.json(await dao.findAssignmentsForCourse(req.params.courseId));
  };
  const createAssignmentForCourse = async (req, res) => {
    if (!canEdit(req, res)) {
      return;
    }
    const created = await dao.createAssignment({
      ...req.body,
      course: req.params.courseId,
    });
    res.json(created);
  };
  const updateAssignment = async (req, res) => {
    if (!canEdit(req, res)) {
      return;
    }
    res.json(await dao.updateAssignment(req.params.assignmentId, req.body));
  };
  const deleteAssignment = async (req, res) => {
    if (!canEdit(req, res)) {
      return;
    }
    await dao.deleteAssignment(req.params.assignmentId);
    res.sendStatus(200);
  };
  app.get("/api/courses/:courseId/assignments", findAssignmentsForCourse);
  app.post("/api/courses/:courseId/assignments", createAssignmentForCourse);
  app.put("/api/assignments/:assignmentId", updateAssignment);
  app.delete("/api/assignments/:assignmentId", deleteAssignment);
}
