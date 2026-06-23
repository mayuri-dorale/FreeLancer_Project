const express = require("express");
const router = express.Router();

const Project = require("../models/project");
const protect = require("../middleware/authMiddleware");
const Notification =require("../models/Notification");
const User = require("../models/user");
const Proposal =require("../models/Proposal");


// ==========================
// CREATE PROJECT
// ==========================
router.post("/", protect, async (req, res) => {
  try {
    const {
      title,
      category,
      description,
      budget,
      deadline,
      skillsRequired,
    } = req.body;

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
    res.status(500).json({
      message: error.message,
    });
  }
});


// ==========================
// GET ALL PROJECTS
// ==========================
router.get("/", async (req, res) => {
  try {
    const projects = await Project.find()
      .populate("client", "firstName lastName email")
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: projects.length,
      projects,
    });

  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
});


// ==========================
// GET CLIENT PROJECTS
// ==========================
router.get("/client/my-projects", protect, async (req, res) => {
  try {

    const projects =
  await Project.find({
    client: req.user._id,
  }).sort({
    createdAt: -1,
  });

const projectsWithFreelancer =
  await Promise.all(
    projects.map(
      async (project) => {

        const acceptedProposal =
          await Proposal.findOne({
            project:
              project._id,

            status:
              "Accepted",
          }).populate(
            "freelancer",
            "firstName lastName email"
          );

        return {
          ...project.toObject(),

          acceptedFreelancer:
            acceptedProposal
              ?.freelancer || null,
        };
      }
    )
  );

res.status(200).json({
  success: true,
  projects:
    projectsWithFreelancer,
});

  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
});


// ==========================
// SEARCH PROJECTS
// ==========================
router.get("/search/:keyword", async (req, res) => {
  try {

    const keyword = req.params.keyword;

    const projects = await Project.find({
      $or: [
        { title: { $regex: keyword, $options: "i" } },
        { description: { $regex: keyword, $options: "i" } },
        { category: { $regex: keyword, $options: "i" } },
        { skillsRequired: { $regex: keyword, $options: "i" } },
      ],
    });

    res.status(200).json({
      success: true,
      projects,
    });

  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
});


// ==========================
// FILTER BY CATEGORY
// ==========================
router.get("/category/:category", async (req, res) => {
  try {

    const projects = await Project.find({
      category: req.params.category,
    });

    res.status(200).json({
      success: true,
      projects,
    });

  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
});


// ==========================
// FILTER BY BUDGET
// ==========================
router.get("/budget/:min/:max", async (req, res) => {
  try {

    const min = Number(req.params.min);
    const max = Number(req.params.max);

    const projects = await Project.find({
      budget: {
        $gte: min,
        $lte: max,
      },
    });

    res.status(200).json({
      success: true,
      projects,
    });

  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
});

router.get(
  "/recommended",
  protect,
  async (req, res) => {
    try {

      const freelancer =
        await User.findById(
          req.user._id
        );

      const skills =
        freelancer.skills || [];

      const projects =
        await Project.find({
          skillsRequired: {
            $in: skills,
          },
          status: "Open",
        })
          .populate(
            "client",
            "firstName lastName"
          )
          .sort({
            createdAt: -1,
          });

      res.json(projects);

    } catch (err) {

      res.status(500).json({
        message: err.message,
      });

    }
  }
);


// ==========================
// GET SINGLE PROJECT
// ==========================
router.get("/:id", async (req, res) => {
  try {

    const project = await Project.findById(req.params.id)
      .populate("client", "firstName lastName email");

    if (!project) {
      return res.status(404).json({
        message: "Project not found",
      });
    }

    res.status(200).json({
      success: true,
      project,
    });

  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
});


// ==========================
// DELETE PROJECT
// ==========================
router.delete("/:id", protect, async (req, res) => {
  try {

    const project = await Project.findById(req.params.id);

    if (!project) {
      return res.status(404).json({
        message: "Project not found",
      });
    }

    if (project.client.toString() !== req.user._id.toString()) {
      return res.status(401).json({
        message: "Not authorized",
      });
    }

    await project.deleteOne();

    res.status(200).json({
      success: true,
      message: "Project deleted successfully",
    });

  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
});
router.put(
  "/progress/:id",
  protect,
  async (req, res) => {

    try {

      const { progress } =
        req.body;

      let status = "Open";

      if (
        progress > 0 &&
        progress < 100
      ) {
        status =
          "In Progress";
      }

      if (
        progress === 100
      ) {
        status =
          "Completed";
      }

      const project =
        await Project.findByIdAndUpdate(
          req.params.id,
          {
            progress,
            status,
          },
          {
            new: true,
          }
        );

      // SEND REVIEW NOTIFICATIONS
      if (
        progress === 100
      ) {

        const proposal =
          await Proposal.findOne({
            project:
              req.params.id,

            status:
              "Accepted",
          });

        if (proposal) {

          await Notification.create({
  user:
    proposal.client,

  title:
    "Review Required",

  message:
    "Project completed. Please review your freelancer.",

  type:
    "review",

  project:
    proposal.project,

  reviewFor:
    proposal.freelancer,
});

          await Notification.create({
  user:
    proposal.freelancer,

  title:
    "Review Required",

  message:
    "Project completed. Please review your client.",

  type:
    "review",

  project:
    proposal.project,

  reviewFor:
    proposal.client,
});

        }
      }

      res.json(project);

    } catch (err) {

      console.log(err);

      res.status(500).json({
        message:
          "Error updating project",
      });

    }

  }
);


module.exports = router;