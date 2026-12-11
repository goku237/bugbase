import AuditLog from "../models/auditLog.model.js";

const auditLogger = async ({
  action,
  entity,
  entityId,
  performedBy,
  meta = {}
}) => {
  await AuditLog.create({
    action,
    entity,
    entityId,
    performedBy,
    meta
  });
};

export default auditLogger;
