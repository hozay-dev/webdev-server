import FoldersDao from "./Folders/dao";
import PostsDao from "./Posts/dao";
import AnswersDao from "./Answers/dao";
import FollowupsDao from "./Followups/dao";
import CoursesDao from "../Courses/dao";
import EnrollmentsDao from "../Enrollments/dao";

export default function PazzaRoutes(app) {
  const foldersDao = FoldersDao();
  const postsDao = PostsDao();
  const answersDao = AnswersDao();
  const followupsDao = FollowupsDao();
  const coursesDao = CoursesDao();
  const enrollmentsDao = EnrollmentsDao();

  const isInstructor = (user) => ["FACULTY", "TA", "ADMIN"].includes(user.role);

  // sends the 401, 403 or 404 itself and gives back null so the route can just return
  const userInCourse = async (req, res, courseId) => {
    const currentUser = req.session["currentUser"];
    if (!currentUser) {
      res.sendStatus(401);
      return null;
    }
    const course = await coursesDao.findCourseById(courseId);
    if (!course) {
      res.sendStatus(404);
      return null;
    }
    if (currentUser.role === "ADMIN") {
      return currentUser;
    }
    const enrollments = await enrollmentsDao.findEnrollmentsForUser(currentUser._id);
    const enrolled = enrollments.some((enrollment) => enrollment.course === courseId);
    if (!enrolled) {
      res.sendStatus(403);
      return null;
    }
    return currentUser;
  };

  const canSeePost = (post, user) => {
    if (post.postTo === "CLASS") {
      return true;
    }
    if (post.author === user._id) {
      return true;
    }
    if (post.visibleTo.includes(user._id)) {
      return true;
    }
    // instructors only see an individual post when it was sent to Instructors or to them
    return post.visibleToInstructors && isInstructor(user);
  };

  // a post you cant see is a 404 so you cant even tell its there
  const userAndPost = async (req, res, postId) => {
    if (!req.session["currentUser"]) {
      res.sendStatus(401);
      return null;
    }
    const post = await postsDao.findPostById(postId);
    if (!post) {
      res.sendStatus(404);
      return null;
    }
    const currentUser = await userInCourse(req, res, post.course);
    if (!currentUser) {
      return null;
    }
    if (!canSeePost(post, currentUser)) {
      res.sendStatus(404);
      return null;
    }
    return { currentUser, post };
  };

  // quill saves spaces as &nbsp; and an empty editor is <p><br></p>
  const isBlank = (html) => {
    if (typeof html !== "string") {
      return true;
    }
    const text = html.replace(/&nbsp;/g, " ").replace(/<[^>]*>/g, "");
    return text.trim() === "";
  };

  const sameName = (a, b) => a.trim().toLowerCase() === b.trim().toLowerCase();

  const findFolders = async (req, res) => {
    const { cid } = req.params;
    const currentUser = await userInCourse(req, res, cid);
    if (!currentUser) {
      return;
    }
    const folders = await foldersDao.findFoldersForCourse(cid);
    res.json(folders);
  };

  const createFolder = async (req, res) => {
    const { cid } = req.params;
    const currentUser = await userInCourse(req, res, cid);
    if (!currentUser) {
      return;
    }
    if (!isInstructor(currentUser)) {
      res.sendStatus(403);
      return;
    }
    const name = typeof req.body.name === "string" ? req.body.name.trim() : "";
    if (name === "") {
      res.status(400).json({ message: "The folder needs a name" });
      return;
    }
    const folders = await foldersDao.findFoldersForCourse(cid);
    if (folders.some((folder) => sameName(folder.name, name))) {
      res.status(400).json({ message: "There's already a folder called " + name });
      return;
    }
    const folder = await foldersDao.createFolder(cid, name);
    res.json(folder);
  };

  const updateFolder = async (req, res) => {
    if (!req.session["currentUser"]) {
      res.sendStatus(401);
      return;
    }
    const folder = await foldersDao.findFolderById(req.params.fid);
    if (!folder) {
      res.sendStatus(404);
      return;
    }
    const currentUser = await userInCourse(req, res, folder.course);
    if (!currentUser) {
      return;
    }
    if (!isInstructor(currentUser)) {
      res.sendStatus(403);
      return;
    }
    if (folder.name === "other") {
      res.status(400).json({ message: "The other folder can't be renamed" });
      return;
    }
    const name = typeof req.body.name === "string" ? req.body.name.trim() : "";
    if (name === "") {
      res.status(400).json({ message: "The folder needs a name" });
      return;
    }
    const folders = await foldersDao.findFoldersForCourse(folder.course);
    const taken = folders.some(
      (f) => f._id !== folder._id && sameName(f.name, name),
    );
    if (taken) {
      res.status(400).json({ message: "There's already a folder called " + name });
      return;
    }
    const updated = await foldersDao.updateFolder(folder._id, name);
    res.json(updated);
  };

  const deleteFolders = async (req, res) => {
    const { cid } = req.params;
    const currentUser = await userInCourse(req, res, cid);
    if (!currentUser) {
      return;
    }
    if (!isInstructor(currentUser)) {
      res.sendStatus(403);
      return;
    }
    const ids = req.body.ids;
    if (!Array.isArray(ids) || ids.length === 0) {
      res.status(400).json({ message: "Pick the folders to delete first" });
      return;
    }
    const folders = await foldersDao.findFoldersForCourse(cid);
    const other = folders.find((folder) => folder.name === "other");
    if (ids.includes(other._id)) {
      res.status(400).json({ message: "The other folder can't be deleted" });
      return;
    }
    await foldersDao.deleteFolders(cid, ids);
    res.json(await foldersDao.findFoldersForCourse(cid));
  };

  const readPost = async (req, res, courseId) => {
    const body = req.body;
    if (body.type !== "QUESTION" && body.type !== "NOTE") {
      res.status(400).json({ message: "The post type has to be a question or a note" });
      return null;
    }
    if (body.postTo !== "CLASS" && body.postTo !== "INDIVIDUAL") {
      res.status(400).json({ message: "Pick who the post is for" });
      return null;
    }
    let visibleTo = [];
    let visibleToInstructors = false;
    if (body.postTo === "INDIVIDUAL") {
      visibleTo = Array.isArray(body.visibleTo) ? body.visibleTo : [];
      visibleToInstructors = body.visibleToInstructors === true;
      if (visibleTo.length === 0 && !visibleToInstructors) {
        res.status(400).json({ message: "Pick at least one person who can see the post" });
        return null;
      }
    }
    const courseFolders = await foldersDao.findFoldersForCourse(courseId);
    const folders = Array.isArray(body.folders) ? body.folders : [];
    const realFolders = folders.every((id) =>
      courseFolders.some((folder) => folder._id === id),
    );
    if (folders.length === 0 || !realFolders) {
      res.status(400).json({ message: "Pick at least one folder" });
      return null;
    }
    const summary = typeof body.summary === "string" ? body.summary.trim() : "";
    if (summary === "" || summary.length > 100) {
      res.status(400).json({ message: "The summary is required and can't be over 100 characters" });
      return null;
    }
    if (isBlank(body.details)) {
      res.status(400).json({ message: "The details can't be empty" });
      return null;
    }
    return {
      type: body.type,
      postTo: body.postTo,
      visibleTo: visibleTo,
      visibleToInstructors: visibleToInstructors,
      folders: folders,
      summary: summary,
      details: body.details,
    };
  };

  const findPosts = async (req, res) => {
    const { cid } = req.params;
    const currentUser = await userInCourse(req, res, cid);
    if (!currentUser) {
      return;
    }
    const posts = await postsDao.findPostsForUser(cid, currentUser, isInstructor(currentUser));
    res.json(posts);
  };

  const createPost = async (req, res) => {
    const { cid } = req.params;
    const currentUser = await userInCourse(req, res, cid);
    if (!currentUser) {
      return;
    }
    const post = await readPost(req, res, cid);
    if (!post) {
      return;
    }
    const created = await postsDao.createPost({
      ...post,
      course: cid,
      author: currentUser._id,
      viewedBy: [currentUser._id],
    });
    res.json(created);
  };

  const nestFollowups = (followups, parentId) => {
    return followups
      .filter((followup) => (followup.parent || null) === parentId)
      .map((followup) => ({
        ...followup.toObject(),
        replies: nestFollowups(followups, followup._id),
      }));
  };

  const findPost = async (req, res) => {
    const found = await userAndPost(req, res, req.params.pid);
    if (!found) {
      return;
    }
    await postsDao.addView(found.post._id, found.currentUser._id);
    const post = await postsDao.findPostWithAuthor(found.post._id);
    const answers = await answersDao.findAnswersForPost(post._id);
    const followups = await followupsDao.findFollowupsForPost(post._id);
    res.json({
      ...post.toObject(),
      answers: answers,
      followups: nestFollowups(followups, null),
    });
  };

  const updatePost = async (req, res) => {
    const found = await userAndPost(req, res, req.params.pid);
    if (!found) {
      return;
    }
    const { currentUser, post } = found;
    if (post.author !== currentUser._id && !isInstructor(currentUser)) {
      res.sendStatus(403);
      return;
    }
    const postUpdates = await readPost(req, res, post.course);
    if (!postUpdates) {
      return;
    }
    const updated = await postsDao.updatePost(post._id, postUpdates);
    res.json(updated);
  };

  const deletePost = async (req, res) => {
    const found = await userAndPost(req, res, req.params.pid);
    if (!found) {
      return;
    }
    const { currentUser, post } = found;
    if (post.author !== currentUser._id && !isInstructor(currentUser)) {
      res.sendStatus(403);
      return;
    }
    const status = await postsDao.deletePost(post._id);
    res.send(status);
  };

  const createAnswer = async (req, res) => {
    const found = await userAndPost(req, res, req.params.pid);
    if (!found) {
      return;
    }
    const { currentUser, post } = found;
    if (post.type !== "QUESTION") {
      res.status(400).json({ message: "Notes don't get answers" });
      return;
    }
    if (isBlank(req.body.html)) {
      res.status(400).json({ message: "The answer can't be empty" });
      return;
    }
    const answer = await answersDao.createAnswer({
      post: post._id,
      author: currentUser._id,
      // the section comes from your role so a student cant post as an instructor
      section: isInstructor(currentUser) ? "INSTRUCTOR" : "STUDENT",
      html: req.body.html,
    });
    res.json(answer);
  };

  const answerToChange = async (req, res) => {
    if (!req.session["currentUser"]) {
      res.sendStatus(401);
      return null;
    }
    const answer = await answersDao.findAnswerById(req.params.aid);
    if (!answer) {
      res.sendStatus(404);
      return null;
    }
    const found = await userAndPost(req, res, answer.post);
    if (!found) {
      return null;
    }
    const { currentUser } = found;
    const mine = answer.section === "STUDENT" && answer.author === currentUser._id;
    if (!mine && !isInstructor(currentUser)) {
      res.sendStatus(403);
      return null;
    }
    return answer;
  };

  const updateAnswer = async (req, res) => {
    const answer = await answerToChange(req, res);
    if (!answer) {
      return;
    }
    if (isBlank(req.body.html)) {
      res.status(400).json({ message: "The answer can't be empty" });
      return;
    }
    const updated = await answersDao.updateAnswer(answer._id, req.body.html);
    res.json(updated);
  };

  const deleteAnswer = async (req, res) => {
    const answer = await answerToChange(req, res);
    if (!answer) {
      return;
    }
    const status = await answersDao.deleteAnswer(answer._id);
    res.send(status);
  };

  const createFollowup = async (req, res) => {
    const found = await userAndPost(req, res, req.params.pid);
    if (!found) {
      return;
    }
    const { currentUser, post } = found;
    const text = typeof req.body.text === "string" ? req.body.text.trim() : "";
    if (text === "") {
      res.status(400).json({ message: "Type something first" });
      return;
    }
    let parent = null;
    if (req.body.parent) {
      const parentFollowup = await followupsDao.findFollowupById(req.body.parent);
      if (!parentFollowup || parentFollowup.post !== post._id) {
        res.status(400).json({ message: "That followup isn't on this post" });
        return;
      }
      parent = parentFollowup._id;
    }
    const followup = await followupsDao.createFollowup({
      post: post._id,
      parent: parent,
      author: currentUser._id,
      text: text,
    });
    res.json(followup);
  };

  const findFollowup = async (req, res) => {
    if (!req.session["currentUser"]) {
      res.sendStatus(401);
      return null;
    }
    const followup = await followupsDao.findFollowupById(req.params.fid);
    if (!followup) {
      res.sendStatus(404);
      return null;
    }
    const found = await userAndPost(req, res, followup.post);
    if (!found) {
      return null;
    }
    return { ...found, followup };
  };

  const updateFollowup = async (req, res) => {
    const found = await findFollowup(req, res);
    if (!found) {
      return;
    }
    const { currentUser, followup } = found;
    if (followup.author !== currentUser._id && !isInstructor(currentUser)) {
      res.sendStatus(403);
      return;
    }
    const text = typeof req.body.text === "string" ? req.body.text.trim() : "";
    if (text === "") {
      res.status(400).json({ message: "Type something first" });
      return;
    }
    const updated = await followupsDao.updateFollowup(followup._id, { text: text });
    res.json(updated);
  };

  const resolveFollowup = async (req, res) => {
    const found = await findFollowup(req, res);
    if (!found) {
      return;
    }
    const { followup } = found;
    // replies dont get resolved, only the message that started the discussion
    if (followup.parent) {
      res.status(400).json({ message: "Only a discussion can be resolved" });
      return;
    }
    const updated = await followupsDao.updateFollowup(followup._id, {
      resolved: req.body.resolved === true,
    });
    res.json(updated);
  };

  const deleteFollowup = async (req, res) => {
    const found = await findFollowup(req, res);
    if (!found) {
      return;
    }
    const { currentUser, followup } = found;
    if (followup.author !== currentUser._id && !isInstructor(currentUser)) {
      res.sendStatus(403);
      return;
    }
    const status = await followupsDao.deleteFollowup(followup._id);
    res.send(status);
  };

  const findStats = async (req, res) => {
    const { cid } = req.params;
    const currentUser = await userInCourse(req, res, cid);
    if (!currentUser) {
      return;
    }
    const posts = await postsDao.findPostsForUser(cid, currentUser, isInstructor(currentUser));
    const postIds = posts.map((post) => post._id);
    const answers = await answersDao.findAnswersForPosts(postIds);
    const followups = await followupsDao.findFollowupsForPosts(postIds);
    const unread = posts.filter((post) => !post.viewedBy.includes(currentUser._id));
    const unanswered = posts.filter(
      (post) =>
        post.type === "QUESTION" &&
        !answers.some((answer) => answer.post === post._id),
    );
    let instructorResponses = 0;
    let studentResponses = 0;
    for (const response of [...answers, ...followups]) {
      const author: any = response.author;
      if (!author) {
        continue;
      }
      if (isInstructor(author)) {
        instructorResponses++;
      } else {
        studentResponses++;
      }
    }
    const users = await enrollmentsDao.findUsersForCourse(cid);
    const students = users.filter((user: any) => user && user.role === "STUDENT");
    res.json({
      unreadPosts: unread.length,
      unansweredQuestions: unanswered.length,
      totalPosts: posts.length,
      instructorResponses: instructorResponses,
      studentResponses: studentResponses,
      studentsEnrolled: students.length,
    });
  };

  app.get("/api/courses/:cid/pazza/folders", findFolders);
  app.post("/api/courses/:cid/pazza/folders", createFolder);
  app.put("/api/pazza/folders/:fid", updateFolder);
  app.delete("/api/courses/:cid/pazza/folders", deleteFolders);
  app.get("/api/courses/:cid/pazza/posts", findPosts);
  app.post("/api/courses/:cid/pazza/posts", createPost);
  app.get("/api/courses/:cid/pazza/stats", findStats);
  app.get("/api/pazza/posts/:pid", findPost);
  app.put("/api/pazza/posts/:pid", updatePost);
  app.delete("/api/pazza/posts/:pid", deletePost);
  app.post("/api/pazza/posts/:pid/answers", createAnswer);
  app.put("/api/pazza/answers/:aid", updateAnswer);
  app.delete("/api/pazza/answers/:aid", deleteAnswer);
  app.post("/api/pazza/posts/:pid/followups", createFollowup);
  app.put("/api/pazza/followups/:fid", updateFollowup);
  app.put("/api/pazza/followups/:fid/resolved", resolveFollowup);
  app.delete("/api/pazza/followups/:fid", deleteFollowup);
}
