import Project from "../models/project.model.js";
import User from "../models/user.model.js";
import auditLogger from "../utils/auditLogger.js";

export const createProject = async (req, res, next) => {
  try {
    const { name, key, description } = req.body;

    if (!name || !key) {
      return res
        .status(400)
        .json({ success: false, message: "Name and key are required" });
    }

    const existing = await Project.findOne({ key });
    if (existing) {
      return res
        .status(409)
        .json({ success: false, message: "Project key already exists" });
    }

    const project = await Project.create({
      name,
      key: key.trim().toUpperCase().replace(/\s+/g, ""),
      description: description || "",
      owner: req.user.id,
      members: [req.user.id]
    });

    await auditLogger({
      action: "CREATE_PROJECT",
      entity: "Project",
      entityId: project._id,
      performedBy: req.user.id,
      meta: { name: project.name, key: project.key }
    });

    res.status(201).json({ success: true, project });
  } catch (error) {
    next(error);
  }
};

export const getAllProjects = async (req, res, next) => {
  try {
    const { archived } = req.query;

    const filter = {};
    if (archived === "true") filter.archived = true;
    if (archived === "false") filter.archived = false;

    const isAdmin = req.user.role === "admin";
    if (!isAdmin) {
      filter.$or = [{ owner: req.user.id }, { members: req.user.id }];
    }

    const projects = await Project.find(filter)
      .populate("owner", "name email role")
      .populate("members", "name email role")
      .sort({ createdAt: -1 });

    res.json({ success: true, projects });
  } catch (error) {
    next(error);
  }
};

export const getProjectById = async (req, res, next) => {
  try {
    const project = await Project.findById(req.params.id)
      .populate("owner", "name email role")
      .populate("members", "name email role");

    if (!project) {
      return res
        .status(404)
        .json({ success: false, message: "Project not found" });
    }

    res.json({ success: true, project });
  } catch (error) {
    next(error);
  }
};

export const updateProject = async (req, res, next) => {
  try {
    const project = await Project.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    )
      .populate("owner", "name email role")
      .populate("members", "name email role");

    if (!project) {
      return res
        .status(404)
        .json({ success: false, message: "Project not found" });
    }

    await auditLogger({
      action: "UPDATE_PROJECT",
      entity: "Project",
      entityId: project._id,
      performedBy: req.user.id,
      meta: { updatedFields: Object.keys(req.body) }
    });

    res.json({ success: true, project });
  } catch (error) {
    next(error);
  }
};

export const deleteProject = async (req, res, next) => {
  try {
    const project = await Project.findByIdAndDelete(req.params.id);
    if (!project) {
      return res
        .status(404)
        .json({ success: false, message: "Project not found" });
    }

    await auditLogger({
      action: "DELETE_PROJECT",
      entity: "Project",
      entityId: project._id,
      performedBy: req.user.id,
      meta: { name: project.name }
    });

    res.json({ success: true, message: "Project deleted successfully" });
  } catch (error) {
    next(error);
  }
};

export const addMember = async (req, res, next) => {
  try {
    const { email } = req.body;
    if (!email) {
      return res
        .status(400)
        .json({ success: false, message: "Email is required" });
    }

    const user = await User.findOne({ email });
    if (!user) {
      return res
        .status(404)
        .json({ success: false, message: "No user with that email" });
    }

    const project = await Project.findById(req.params.id);
    if (!project) {
      return res
        .status(404)
        .json({ success: false, message: "Project not found" });
    }

    if (project.members.includes(user._id)) {
      return res
        .status(409)
        .json({ success: false, message: "User is already a member" });
    }

    project.members.push(user._id);
    await project.save();

    const updated = await Project.findById(project._id)
      .populate("owner", "name email role")
      .populate("members", "name email role");

    await auditLogger({
      action: "ADD_PROJECT_MEMBER",
      entity: "Project",
      entityId: project._id,
      performedBy: req.user.id,
      meta: { email }
    });

    res.json({
      success: true,
      message: "Member added",
      project: updated
    });
  } catch (error) {
    next(error);
  }
};

export const removeMember = async (req, res, next) => {
  try {
    const { userId } = req.body;
    const project = await Project.findById(req.params.id);

    if (!project) {
      return res
        .status(404)
        .json({ success: false, message: "Project not found" });
    }

    project.members = project.members.filter(
      (m) => m.toString() !== userId
    );
    await project.save();

    const updated = await Project.findById(project._id)
      .populate("owner", "name email role")
      .populate("members", "name email role");

    await auditLogger({
      action: "REMOVE_PROJECT_MEMBER",
      entity: "Project",
      entityId: project._id,
      performedBy: req.user.id,
      meta: { userId }
    });

    res.json({
      success: true,
      message: "Member removed",
      project: updated
    });
  } catch (error) {
    next(error);
  }
};
