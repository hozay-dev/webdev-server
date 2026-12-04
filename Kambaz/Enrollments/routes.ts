import EnrollmentsDao from "./dao";

export default function EnrollmentRoutes(app) {
  const dao = EnrollmentsDao();

  // students can only enroll or drop themselves, faculty tas and admins can do it for anyone
  const canChange = (req, res, userId) => {
    const currentUser = req.session["currentUser"];
    if (!currentUser) {
      res.sendStatus(401);
      return false;
    }
    const isInstructor = ["FACULTY", "TA", "ADMIN"].includes(currentUser.role);
    if (currentUser._id !== userId && !isInstructor) {
      res.sendStatus(403);
      return false;
    }
    return true;
  };

  const findEnrollmentsForUser = async (req, res) => {
    const userId = req.params.userId;
    const enrollments = await dao.findEnrollmentsForUser(userId);
    res.json(enrollments);
  };

  const enrollIntoCourse = async (req, res) => {
    const userId = req.params.userId;
    const courseId = req.params.courseId;
    if (!canChange(req, res, userId)) {
      return;
    }
    await dao.enrollUserInCourse(userId, courseId);
    const enrollments = await dao.findEnrollmentsForUser(userId);
    res.json(enrollments);
  };

  const unenrollFromCourse = async (req, res) => {
    const userId = req.params.userId;
    const courseId = req.params.courseId;
    if (!canChange(req, res, userId)) {
      return;
    }
    await dao.unenrollUserFromCourse(userId, courseId);
    const enrollments = await dao.findEnrollmentsForUser(userId);
    res.json(enrollments);
  };

  app.get("/api/users/:userId/enrollments", findEnrollmentsForUser);
  app.post("/api/users/:userId/courses/:courseId", enrollIntoCourse);
  app.delete("/api/users/:userId/courses/:courseId", unenrollFromCourse);
}
