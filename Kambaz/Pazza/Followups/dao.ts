import model from "./model";
import { v4 as uuidv4 } from "uuid";

const AUTHOR_FIELDS = "firstName lastName username role";

export default function FollowupsDao() {
  function findFollowupsForPost(postId) {
    return model
      .find({ post: postId })
      .sort({ createdAt: 1 })
      .populate("author", AUTHOR_FIELDS);
  }
  function findFollowupsForPosts(postIds) {
    return model.find({ post: { $in: postIds } }).populate("author", AUTHOR_FIELDS);
  }
  function findFollowupById(followupId) {
    return model.findById(followupId);
  }
  async function createFollowup(followup) {
    const now = new Date();
    const newFollowup = {
      ...followup,
      _id: uuidv4(),
      resolved: false,
      createdAt: now,
      updatedAt: now,
    };
    await model.create(newFollowup);
    return model.findById(newFollowup._id).populate("author", AUTHOR_FIELDS);
  }
  async function updateFollowup(followupId, followupUpdates) {
    await model.updateOne(
      { _id: followupId },
      { $set: { ...followupUpdates, updatedAt: new Date() } },
    );
    return model.findById(followupId).populate("author", AUTHOR_FIELDS);
  }
  async function deleteFollowup(followupId) {
    // replies can have their own replies so this calls itself all the way down
    const replies = await model.find({ parent: followupId });
    for (const reply of replies) {
      await deleteFollowup(reply._id);
    }
    return model.deleteOne({ _id: followupId });
  }
  return {
    findFollowupsForPost, findFollowupsForPosts, findFollowupById,
    createFollowup, updateFollowup, deleteFollowup,
  };
}
