import model from "./model";
import answerModel from "../Answers/model";
import followupModel from "../Followups/model";
import { v4 as uuidv4 } from "uuid";

// populate only brings these back so the password never goes out
const AUTHOR_FIELDS = "firstName lastName username role";

export default function PostsDao() {
  function findPostsForUser(courseId, user, isInstructor) {
    const canSee: any[] = [
      { postTo: "CLASS" },
      { author: user._id },
      { visibleTo: user._id },
    ];
    if (isInstructor) {
      canSee.push({ visibleToInstructors: true });
    }
    return model
      .find({ course: courseId, $or: canSee })
      .sort({ createdAt: -1 })
      .populate("author", AUTHOR_FIELDS);
  }
  function findPostById(postId) {
    return model.findById(postId);
  }
  function findPostWithAuthor(postId) {
    return model.findById(postId).populate("author", AUTHOR_FIELDS);
  }
  async function createPost(post) {
    const now = new Date();
    const newPost = { ...post, _id: uuidv4(), createdAt: now, updatedAt: now };
    await model.create(newPost);
    return findPostWithAuthor(newPost._id);
  }
  async function updatePost(postId, postUpdates) {
    await model.updateOne(
      { _id: postId },
      { $set: { ...postUpdates, updatedAt: new Date() } },
    );
    return findPostWithAuthor(postId);
  }
  async function deletePost(postId) {
    await answerModel.deleteMany({ post: postId });
    await followupModel.deleteMany({ post: postId });
    return model.deleteOne({ _id: postId });
  }
  function addView(postId, userId) {
    return model.updateOne({ _id: postId }, { $addToSet: { viewedBy: userId } });
  }
  return {
    findPostsForUser, findPostById, findPostWithAuthor,
    createPost, updatePost, deletePost, addView,
  };
}
