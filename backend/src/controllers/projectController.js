const Project = require("../models/Project");


// CREATE PROJECT
const createProject = async (req, res) => {
  try {

    const {
      title,
      category,
      description,
      budget,
      deadline,
      skillsRequired,
    } = req.body;

    // VALIDATION
    if (
      !title ||
      !category ||
      !description ||
      !budget ||
      !deadline
    ) {
      return res.status(400).json({
        message: "All fields are required",
      });
    }

    // CREATE PROJECT
    const project = await Project.create({
      title,
      category,
      description,
      budget,
      deadline,
      skillsRequired,
      client: req.user._id,
    });

    res.status(201).json({
      success: true,
      message: "Project posted successfully",
      project,
    });

  } catch (error) {

    console.log(error);

    res.status(500).json({
      message: error.message,
    });
  }
};



// GET ALL PROJECTS
const getProjects = async (req, res) => {
  try {

    const projects = await Project.find()
      .populate("client", "firstName lastName email")
      .sort({ createdAt: -1 });

    res.json(projects);

  } catch (error) {

    res.status(500).json({
      message: error.message,
    });
  }
};



// GET SINGLE PROJECT
const getSingleProject = async (req, res) => {
  try {

    const project = await Project.findById(req.params.id)
      .populate("client", "firstName lastName email");

    if (!project) {
      return res.status(404).json({
        message: "Project not found",
      });
    }

    res.json(project);

  } catch (error) {

    res.status(500).json({
      message: error.message,
    });
  }
};



// GET CLIENT PROJECTS
const getClientProjects = async (req, res) => {
  try {

    const projects = await Project.find({
      client: req.user._id,
    });

    res.json(projects);

  } catch (error) {

    res.status(500).json({
      message: error.message,
    });
  }
};



// DELETE PROJECT
const deleteProject = async (req, res) => {
  try {

    const project = await Project.findById(req.params.id);

    if (!project) {
      return res.status(404).json({
        message: "Project not found",
      });
    }

    // OWNER CHECK
    if (project.client.toString() !== req.user._id.toString()) {
      return res.status(401).json({
        message: "Not authorized",
      });
    }

    await project.deleteOne();

    res.json({
      message: "Project deleted successfully",
    });

  } catch (error) {

    res.status(500).json({
      message: error.message,
    });
  }
};

module.exports = {
  createProject,
  getProjects,
  getSingleProject,
  getClientProjects,
  deleteProject,
};