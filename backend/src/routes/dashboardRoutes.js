const express =
  require("express");

const router =
  express.Router();

const protect =
  require("../middleware/authMiddleware");

const Project =
  require("../models/project");

const Payment =
  require("../models/Payment");

const Review =
  require("../models/Review");

const User =
  require("../models/User");

router.get(
  "/freelancer",
  protect,
  async (req, res) => {

    const Proposal =
      require("../models/Proposal");

    const Payment =
      require("../models/Payment");

    const Review =
      require("../models/Review");

    const User =
      require("../models/User");

    const user =
      await User.findById(
        req.user._id
      );

    const totalEarned =
      await Payment.aggregate([
        {
          $match: {
            freelancer:
              req.user._id,
            status:
              "Released",
          },
        },
        {
          $group: {
            _id: null,
            total: {
              $sum:
                "$amount",
            },
          },
        },
      ]);

    const projectsDone =
      await Project.countDocuments({
        acceptedFreelancer:
          req.user._id,
        status:
          "Completed",
      });

    const inProgress =
      await Project.countDocuments({
        acceptedFreelancer:
          req.user._id,
        status: {
          $ne:
            "Completed",
        },
      });

    const reviewSummary =
      await Review.aggregate([
        {
          $match: {
            reviewFor:
              req.user._id,
          },
        },
        {
          $group: {
            _id: null,
            avgRating: {
              $avg:
                "$rating",
            },
          },
        },
      ]);

    const activeProjects =
      await Project.find({
        acceptedFreelancer:
          req.user._id,
        status: {
          $ne:
            "Completed",
        },
      })
      .populate(
        "client",
        "firstName lastName"
      );
      const earnings =
  [0,0,0,0,0,0,0];
  const currentMonth =
  new Date().getMonth();
      const payments =
  await Payment.find({
    freelancer:
      req.user._id,

    status:
      "Released",
  });
payments.forEach(
  payment => {

    const month =
      new Date(
        payment.createdAt
      ).getMonth();

    const index =
      month - currentMonth + 6;

    if (
      index >= 0 &&
      index < 7
    ) {

      earnings[index] +=
        payment.amount;

    }

  }
);
    res.json({
  profile: user,

  stats: {
    totalEarned:
      totalEarned[0]?.total || 0,

    projectsDone,

    inProgress,

    avgRating:
      reviewSummary[0]?.avgRating || 0,
  },

  earnings,

  activeProjects,
});
  }
);

module.exports =
  router;