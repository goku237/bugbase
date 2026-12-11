import mongoose from "mongoose";

const attachmentSchema = new mongoose.Schema(
  {
    bug: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Bug",
      required: true
    },
    uploadedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },
    filename: String,
    fileUrl: String,
    fileType: String
  },
  { timestamps: true }
);

export default mongoose.model("Attachment", attachmentSchema);
