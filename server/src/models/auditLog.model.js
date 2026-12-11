import mongoose from "mongoose";

const auditLogSchema = new mongoose.Schema(
  {
    action: String,
    entity: String,
    entityId: mongoose.Schema.Types.ObjectId,
    performedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User"
    },
    meta: Object
  },
  { timestamps: true }
);

export default mongoose.model("AuditLog", auditLogSchema);
