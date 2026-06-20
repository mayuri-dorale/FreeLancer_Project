const express = require("express");
const router = express.Router();
const Proposal =
  require("../models/Proposal");

const authMiddleware =
  require("../middleware/authMiddleware");

const User =
  require("../models/User");

router.get(
  "/profile",
  authMiddleware,
  async (req, res) => {

    try {

      const user =
        await User.findById(
          req.user.id
        ).select("-password");
        const proposalsSent =
  await Proposal.countDocuments({
    freelancer: req.user.id,
  });
  const projectsWon =
  await Proposal.countDocuments({
    freelancer: req.user.id,
    status: "Accepted",
  });

    res.json({
  ...user.toObject(),
  proposalsSent,
  projectsWon,
});

    } catch (err) {

      res.status(500).json({
        message:
          "Server Error",
      });

    }

  }
);

module.exports = router;