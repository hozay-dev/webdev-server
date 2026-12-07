import UsersDao from "./dao";
export default function UserRoutes(app) {
  const dao = UsersDao();
  const signin = async (req, res) => {
    const { username, password } = req.body;
    const currentUser = await dao.findUserByCredentials(username, password);
    if (!currentUser) {
      res.status(401).json({ message: "Unable to login. Try again later." });
      return;
    }
    req.session["currentUser"] = currentUser;
    res.json(currentUser);
  };
  const signup = async (req, res) => {
    const existing = await dao.findUserByUsername(req.body.username);
    if (existing) {
      res.status(400).json({ message: "Username already taken" });
      return;
    }
    // signup only gives you student or faculty, anything else ends up a student
    const role = req.body.role === "FACULTY" ? "FACULTY" : "STUDENT";
    const currentUser = await dao.createUser({ ...req.body, role });
    req.session["currentUser"] = currentUser;
    res.json(currentUser);
  };
  const profile = async (req, res) => {
    const currentUser = req.session["currentUser"];
    if (!currentUser) {
      res.sendStatus(401);
      return;
    }
    res.json(currentUser);
  };
  const signout = async (req, res) => {
    req.session.destroy();
    res.sendStatus(200);
  };
  const updateUser = async (req, res) => {
    const currentUser = req.session["currentUser"];
    if (!currentUser) {
      res.sendStatus(401);
      return;
    }
    const userId = req.params.userId;
    const userUpdates = req.body;
    const instructor = ["FACULTY", "TA", "ADMIN"].includes(currentUser.role);
    if (currentUser._id !== userId && !instructor) {
      res.sendStatus(403);
      return;
    }
    // students cant make themselves faculty from the profile page
    if (!instructor) {
      delete userUpdates.role;
    }
    await dao.updateUser(userId, userUpdates);
    const updatedUser = await dao.findUserById(userId);
    // only when its me, faculty can edit other people too
    if (currentUser._id === userId) {
      req.session["currentUser"] = updatedUser;
    }
    res.json(updatedUser);
  };
  const createUser = async (req, res) => {
    const user = await dao.createUser(req.body);
    res.json(user);
  };
  const deleteUser = async (req, res) => {
    const userId = req.params.userId;
    await dao.deleteUser(userId);
    res.sendStatus(200);
  };
  app.post("/api/users/signup", signup);
  app.post("/api/users/signin", signin);
  app.post("/api/users/signout", signout);
  app.get("/api/users/profile", profile);
  app.put("/api/users/:userId", updateUser);
  app.post("/api/users", createUser);
  app.delete("/api/users/:userId", deleteUser);
}
