import ModulesDao from "./dao";
export default function ModuleRoutes(app) {
  const dao = ModulesDao();
  const findModulesForCourse = async (req, res) => {
    const { courseId } = req.params;
    const modules = await dao.findModulesForCourse(courseId);
    res.json(modules);
  };
  app.get("/api/courses/:courseId/modules", findModulesForCourse);
  const createModuleForCourse = async (req, res) => {
    const { courseId } = req.params;
    const created = await dao.createModule({
      ...req.body,
      course: courseId,
    });
    res.json(created);
  };
  app.post("/api/courses/:courseId/modules", createModuleForCourse);
  const deleteModule = async (req, res) => {
    const status = await dao.deleteModule(req.params.moduleId);
    res.send(status);
  };
  app.delete("/api/modules/:moduleId", deleteModule);
  const updateModule = async (req, res) => {
    const status = await dao.updateModule(
      req.params.moduleId,
      req.body,
    );
    res.send(status);
  };
  app.put("/api/modules/:moduleId", updateModule);
}
