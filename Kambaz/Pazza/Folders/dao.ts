import model from "./model";
import postModel from "../Posts/model";
import { v4 as uuidv4 } from "uuid";

const DEFAULT_FOLDERS = [
  "hw1", "hw2", "hw3", "hw4", "hw5", "hw6",
  "project", "exam", "logistics", "other", "office_hours",
];

export default function FoldersDao() {
  async function findFoldersForCourse(courseId) {
    const folders = await model.find({ course: courseId }).sort({ position: 1 });
    if (folders.length > 0) {
      return folders;
    }
    const defaults = DEFAULT_FOLDERS.map((name, index) => ({
      _id: uuidv4(),
      course: courseId,
      name: name,
      position: index,
    }));
    try {
      await model.insertMany(defaults);
    } catch (error) {
      // two requests can get here at the same time, the second one hits the unique index
    }
    return model.find({ course: courseId }).sort({ position: 1 });
  }
  function findFolderById(folderId) {
    return model.findById(folderId);
  }
  async function createFolder(courseId, name) {
    const folders = await model.find({ course: courseId }).sort({ position: 1 });
    let position = 0;
    if (folders.length > 0) {
      position = folders[folders.length - 1].position + 1;
    }
    return model.create({ _id: uuidv4(), course: courseId, name: name, position: position });
  }
  async function updateFolder(folderId, name) {
    await model.updateOne({ _id: folderId }, { $set: { name: name } });
    return model.findById(folderId);
  }
  async function deleteFolders(courseId, folderIds) {
    const other = await model.findOne({ course: courseId, name: "other" });
    await postModel.updateMany(
      { course: courseId },
      { $pull: { folders: { $in: folderIds } } },
    );
    // a post has to be in a folder so the ones with nothing left go to other
    await postModel.updateMany(
      { course: courseId, folders: { $size: 0 } },
      { $set: { folders: [other._id] } },
    );
    return model.deleteMany({ course: courseId, _id: { $in: folderIds } });
  }
  return {
    findFoldersForCourse, findFolderById,
    createFolder, updateFolder, deleteFolders,
  };
}
