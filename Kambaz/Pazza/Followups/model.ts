import mongoose from "mongoose";
import schema from "./schema";
const model = mongoose.model("PazzaFollowupModel", schema);
export default model;
