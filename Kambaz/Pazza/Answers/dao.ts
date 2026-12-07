import model from "./model";
import { v4 as uuidv4 } from "uuid";

const AUTHOR_FIELDS = "firstName lastName username role";

export default function AnswersDao() {
  function findAnswersForPost(postId) {
    return model
      .find({ post: postId })
      .sort({ createdAt: 1 })
      .populate("author", AUTHOR_FIELDS);
  }
  function findAnswersForPosts(postIds) {
    return model.find({ post: { $in: postIds } }).populate("author", AUTHOR_FIELDS);
  }
  function findAnswerById(answerId) {
    return model.findById(answerId);
  }
  async function createAnswer(answer) {
    const now = new Date();
    const newAnswer = { ...answer, _id: uuidv4(), createdAt: now, updatedAt: now };
    await model.create(newAnswer);
    return model.findById(newAnswer._id).populate("author", AUTHOR_FIELDS);
  }
  async function updateAnswer(answerId, html) {
    await model.updateOne(
      { _id: answerId },
      { $set: { html: html, updatedAt: new Date() } },
    );
    return model.findById(answerId).populate("author", AUTHOR_FIELDS);
  }
  function deleteAnswer(answerId) {
    return model.deleteOne({ _id: answerId });
  }
  return {
    findAnswersForPost, findAnswersForPosts, findAnswerById,
    createAnswer, updateAnswer, deleteAnswer,
  };
}
