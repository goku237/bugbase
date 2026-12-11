import { validationResult } from "express-validator";
import Bug from "../models/bug.model.js";
import Project from "../models/project.model.js";
import auditLogger from "../utils/auditLogger.js";

const SORT_MAP = {
  newest: { createdAt: -1 },
  oldest: { createdAt: 1 },
  priority: { priority: 1, createdAt: -1 },
  title: { title: 1 },
  updated: { updatedAt: -1 },
  status: { status: 1, createdAt: -1 }
};

const PRIORITY_ORDER = { critical: 0, high: 1, medium: 2, low: 3 };

const runValidations = (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    res.status(400).json({ success: false, errors: errors.array() });
    return true;
  }
  return false;
};

export const createBug = async (req, res, next) => {
  try {
    if (runValidations(req, res)) return;

    const { project } = req.body;
    if (project) {
      const proj = await Project.findById(project);
      if (!proj) {
        return res
          .status(404)
          .json({ success: false, message: "Project not found" });
      }
    }

    const bug = await Bug.create({
      ...req.body,
      createdBy: req.user.id
    });

    await auditLogger({
      action: "CREATE_BUG",
      entity: "Bug",
      entityId: bug._id,
      performedBy: req.user.id,
      meta: { title: bug.title, priority: bug.priority, type: bug.type }
    });

    const populated = await Bug.findById(bug._id)
      .populate("createdBy", "name email role")
      .populate("assignedTo", "name email role")
      .populate("project", "name key");

    res.status(201).json({
      success: true,
      message: "Bug created successfully",
      bug: populated
    });
  } catch (error) {
    next(error);
  }
};

export const getAllBugs = async (req, res, next) => {
  try {
    if (runValidations(req, res)) return;

    const page = Math.max(parseInt(req.query.page) || 1, 1);
    const limit = Math.min(Math.max(parseInt(req.query.limit) || 20, 1), 100);
    const skip = (page - 1) * limit;

    const filters = {};
    if (req.query.status) filters.status = req.query.status;
    if (req.query.priority) filters.priority = req.query.priority;
    if (req.query.type) filters.type = req.query.type;
    if (req.query.project) filters.project = req.query.project;
    if (req.query.assignedTo) filters.assignedTo = req.query.assignedTo;
    if (req.query.createdBy) filters.createdBy = req.query.createdBy;

    const search = (req.query.search || "").trim();
    let baseQuery = Bug.find(filters);
    if (search) {
      baseQuery = baseQuery.or([
        { title: { $regex: search, $options: "i" } },
        { description: { $regex: search, $options: "i" } }
      ]);
    }

    const sort = SORT_MAP[req.query.sort] || SORT_MAP.newest;

    const [bugs, total] = await Promise.all([
      baseQuery
        .clone()
        .sort(sort)
        .skip(skip)
        .limit(limit)
        .populate("createdBy", "name email role")
        .populate("assignedTo", "name email role")
        .populate("project", "name key"),
      Bug.countDocuments(
        search
          ? {
              ...filters,
              $or: [
                { title: { $regex: search, $options: "i" } },
                { description: { $regex: search, $options: "i" } }
              ]
            }
          : filters
      )
    ]);

    if (req.query.sort === "priority") {
      bugs.sort((a, b) => PRIORITY_ORDER[a.priority] - PRIORITY_ORDER[b.priority]);
    }

    res.json({
      success: true,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
      totalBugs: total,
      bugs
    });
  } catch (error) {
    next(error);
  }
};

export const getBugById = async (req, res, next) => {
  try {
    const bug = await Bug.findById(req.params.id)
      .populate("createdBy", "name email role")
      .populate("assignedTo", "name email role")
      .populate("project", "name key");

    if (!bug) {
      return res.status(404).json({ success: false, message: "Bug not found" });
    }

    res.json({ success: true, bug });
  } catch (error) {
    next(error);
  }
};

export const updateBug = async (req, res, next) => {
  try {
    if (runValidations(req, res)) return;

    const { project } = req.body;
    if (project) {
      const proj = await Project.findById(project);
      if (!proj) {
        return res
          .status(404)
          .json({ success: false, message: "Project not found" });
      }
    }

    const bug = await Bug.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true
    })
      .populate("createdBy", "name email role")
      .populate("assignedTo", "name email role")
      .populate("project", "name key");

    if (!bug) {
      return res.status(404).json({ success: false, message: "Bug not found" });
    }

    await auditLogger({
      action: "UPDATE_BUG",
      entity: "Bug",
      entityId: bug._id,
      performedBy: req.user.id,
      meta: { updatedFields: Object.keys(req.body) }
    });

    res.json({ success: true, message: "Bug updated successfully", bug });
  } catch (error) {
    next(error);
  }
};

export const deleteBug = async (req, res, next) => {
  try {
    const bug = await Bug.findByIdAndDelete(req.params.id);

    if (!bug) {
      return res.status(404).json({ success: false, message: "Bug not found" });
    }

    await auditLogger({
      action: "DELETE_BUG",
      entity: "Bug",
      entityId: bug._id,
      performedBy: req.user.id,
      meta: { title: bug.title }
    });

    res.json({ success: true, message: "Bug deleted successfully" });
  } catch (error) {
    next(error);
  }
};

export const getBugStats = async (req, res, next) => {
  try {
    const [statusAgg, priorityAgg, totals] = await Promise.all([
      Bug.aggregate([
        { $group: { _id: "$status", count: { $sum: 1 } } }
      ]),
      Bug.aggregate([
        { $group: { _id: "$priority", count: { $sum: 1 } } }
      ]),
      Bug.countDocuments({})
    ]);

    const statusCounts = { todo: 0, "in-progress": 0, done: 0 };
    statusAgg.forEach((s) => {
      if (s._id in statusCounts) statusCounts[s._id] = s.count;
    });

    const priorityCounts = { low: 0, medium: 0, high: 0, critical: 0 };
    priorityAgg.forEach((p) => {
      if (p._id in priorityCounts) priorityCounts[p._id] = p.count;
    });

    res.json({
      success: true,
      stats: {
        total: totals,
        byStatus: statusCounts,
        byPriority: priorityCounts
      }
    });
  } catch (error) {
    next(error);
  }
};
