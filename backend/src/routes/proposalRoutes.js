const express = require("express");
const router = express.Router();

const Proposal =
  require("../models/Proposal");

const Project =
  require("../models/project");

const protect =
  require("../middleware/authMiddleware");
const Notification =
  require("../models/Notification");


// =======================
// SEND PROPOSAL
// =======================

router.post(
  "/send",
  protect,
  async (req, res) => {
    try {
      const {
        projectId,
        bidAmount,
        deliveryTime,
        startDate,
        phone,
        email,
        portfolioLink,
        linkedinLink,
        githubLink,
        resumeLink,
        coverPageLink,
        experience,
        availability,
        coverLetter,
      } = req.body;

      const project =
        await Project.findById(
          projectId
        );

      if (!project) {
        return res.status(404).json({
          message:
            "Project not found",
        });
      }

      const alreadyApplied =
        await Proposal.findOne({
          project: projectId,
          freelancer: req.user._id,
        });

      if (alreadyApplied) {
        return res.status(400).json({
          message:
            "Proposal already submitted",
        });
      }

      const proposal =
        await Proposal.create({
          project: projectId,

          freelancer:
            req.user._id,

          client:
            project.client,

          bidAmount,

          deliveryTime,

          startDate,

          phone,

          email,

          portfolioLink,

          linkedinLink,

          githubLink,

          resumeLink,

          coverPageLink,

          experience,

          availability,

          coverLetter,
        });

      await Notification.create({
        user: project.client,

        title:
          "New Proposal",

        message:
          "You received a new proposal",

        type:
          "proposal",
      });

      res.status(201).json({
        success: true,
        proposal,
      });
    } catch (error) {
      console.log(error);

      res.status(500).json({
        message:
          "Error sending proposal",
      });
    }
  }
);



// =======================
// FREELANCER PROPOSALS
// =======================

router.get(
  "/my-proposals",
  protect,
  async (req, res) => {
    try {
      console.log("Logged User:", req.user._id);
      const proposals =
        await Proposal.find({
          freelancer:
            req.user._id,
        })
          .populate({
  path: "project",
  populate: {
    path: "client",
    select:
      "firstName lastName email",
  },
})
          .sort({
            createdAt: -1,
          });

      res.json({
        proposals,
      });
    } catch (error) {
      res.status(500).json({
        message:
          "Error fetching proposals",
      });
    }
  }
);



// =======================
// CLIENT RECEIVED PROPOSALS
// =======================

router.get(
  "/project/:projectId",
  protect,
  async (req, res) => {
    try {
      const proposals =
        await Proposal.find({
          project:
            req.params.projectId,
        })
          .populate(
            "freelancer",
            "firstName lastName email"
          )
          .sort({
            createdAt: -1,
          });

      res.json({
        proposals,
      });
    } catch (error) {
      res.status(500).json({
        message:
          "Error fetching proposals",
      });
    }
  }
);



// =======================
// ACCEPT PROPOSAL
// =======================

router.put(
  "/accept/:id",
  protect,
  async (req, res) => {
    try {

      const proposal =
        await Proposal.findById(
          req.params.id
        );

      if (!proposal) {
        return res.status(404).json({
          message:
            "Proposal not found",
        });
      }

     proposal.status =
  "Accepted";

await proposal.save();

// SAVE WINNING FREELANCER
await Project.findByIdAndUpdate(
  proposal.project,
  {
    acceptedFreelancer:
      proposal.freelancer,
  }
);

await Notification.create({
  user:
    proposal.freelancer,

  title:
    "Proposal Accepted",

  message:
    "Your proposal was accepted",

  type:
    "proposalAccepted",
});

      const Conversation =
        require("../models/Conversation");

      const existingConversation =
        await Conversation.findOne({
          project:
            proposal.project,

          freelancer:
            proposal.freelancer,

          client:
            proposal.client,
        });

      if (
        !existingConversation
      ) {

        await Conversation.create({
          project:
            proposal.project,

          freelancer:
            proposal.freelancer,

          client:
            proposal.client,
        });

      }

      res.json({
        success: true,
        message:
          "Proposal accepted",
      });

    } catch (error) {

      console.log(error);

      res.status(500).json({
        message:
          "Error accepting proposal",
      });

    }
  }
);




// =======================
// REJECT PROPOSAL
// =======================

router.put(
  "/reject/:id",
  protect,
  async (req, res) => {
    try {
      const proposal =
        await Proposal.findById(
          req.params.id
        );

      if (!proposal) {
        return res.status(404).json({
          message:
            "Proposal not found",
        });
      }

      proposal.status =
        "Rejected";

      await proposal.save();
      await Notification.create({
        user:
          proposal.freelancer,

        title:
          "Proposal Rejected",

        message:
          "Your proposal was rejected",

        type:
          "proposalRejected",
      });

      res.json({
        success: true,
        message:
          "Proposal rejected",
      });
    } catch (error) {
      res.status(500).json({
        message:
          "Error rejecting proposal",
      });
    }
  }
);

module.exports = router;