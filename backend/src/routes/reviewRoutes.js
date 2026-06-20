const express =
  require("express");

const router =
  express.Router();

const Review =
  require("../models/Review");

const protect =
  require("../middleware/authMiddleware");
const Project =
  require("../models/project");

  router.post(
  "/add",
  protect,
  async (req, res) => {

    try {
      

      const {
        projectId,
        reviewFor,
        rating,
        comment,
      } = req.body;
      console.log(
  "Review Request:",
  {
    projectId,
    reviewFor,
    rating,
    comment,
    reviewer:
      req.user._id,
  }
);

      const existing =
        await Review.findOne({
          project:
            projectId,

          reviewer:
            req.user._id,
        });

      if (existing) {

        return res.status(400).json({
          message:
            "You have already reviewed this project",
        });

      }
     
     const project =
  await Project.findById(
    projectId
  );
   console.log(
  "Project Status:",
  project?.status
);

if (!project) {

  return res.status(404).json({
    message:
      "Project not found",
  });

}

if (
  project.status !==
  "Completed"
) {

  return res.status(400).json({
    message:
      "Reviews can only be submitted after project completion",
  });

}
      const review =
        await Review.create({
          project:
            projectId,

          reviewer:
            req.user._id,

          reviewFor,

          rating,

          comment,
        });
        if (
  project.client.toString() ===
  req.user._id.toString()
) {

  await Project.findByIdAndUpdate(
    projectId,
    {
      clientReviewed: true,
    }
  );

} else {

  await Project.findByIdAndUpdate(
    projectId,
    {
      freelancerReviewed: true,
    }
  );

}

      res.status(201).json({
        success: true,
        review,
      });

    } catch (err) {

  console.log(
    "REVIEW ERROR:",
    err
  );

  res.status(500).json({
    message:
      err.message,
  });

}

  }
);

router.get(
  "/user/:userId",
  async (req, res) => {

    try {

      const reviews =
        await Review.find({
          reviewFor:
            req.params.userId,
        })
        .populate(
          "reviewer",
          "firstName lastName"
        )
        .sort({
          createdAt: -1,
        });

      res.json(reviews);

    } catch (err) {

      res.status(500).json({
        message:
          "Error fetching reviews",
      });

    }

  }
);
router.get(
  "/top-rated-freelancers",
  async (req, res) => {

    const topRated =
      await Review.aggregate([

        {
          $lookup: {
            from: "users",
            localField: "reviewFor",
            foreignField: "_id",
            as: "user",
          },
        },

        {
          $unwind: "$user",
        },

        {
          $match: {
            "user.role":
              "freelancer",
          },
        },

        {
          $group: {
            _id:
              "$reviewFor",

            avgRating: {
              $avg:
                "$rating",
            },

            totalReviews: {
              $sum: 1,
            },

            firstName: {
              $first:
                "$user.firstName",
            },

            lastName: {
              $first:
                "$user.lastName",
            },
          },
        },

        {
          $sort: {
            avgRating: -1,
          },
        },

        {
          $limit: 10,
        },
      ]);

    res.json(topRated);

  }
);
router.get(
  "/top-rated-clients",
  async (req, res) => {

    const topRated =
      await Review.aggregate([

        {
          $lookup: {
            from: "users",
            localField: "reviewFor",
            foreignField: "_id",
            as: "user",
          },
        },

        {
          $unwind: "$user",
        },

        {
          $match: {
            "user.role":
              "client",
          },
        },

        {
          $group: {
            _id:
              "$reviewFor",

            avgRating: {
              $avg:
                "$rating",
            },

            totalReviews: {
              $sum: 1,
            },

            firstName: {
              $first:
                "$user.firstName",
            },

            lastName: {
              $first:
                "$user.lastName",
            },
          },
        },

        {
          $sort: {
            avgRating: -1,
          },
        },

        {
          $limit: 10,
        },
      ]);

    res.json(topRated);

  }
);
router.get(
  "/summary/:userId",
  async (req, res) => {

    try {

      const result =
        await Review.aggregate([
          {
            $match: {
              reviewFor:
                require(
                  "mongoose"
                )
                  .Types
                  .ObjectId.createFromHexString(
                    req.params.userId
                  ),
            },
          },

          {
            $group: {
              _id: null,

              avgRating: {
                $avg:
                  "$rating",
              },

              totalReviews: {
                $sum: 1,
              },
            },
          },
        ]);

      res.json(
        result[0] || {
          avgRating: 0,
          totalReviews: 0,
        }
      );

    } catch (err) {

      res.status(500).json({
        message:
          "Error fetching summary",
      });

    }

  }
);
router.get(
  "/all/freelancers",
  async (req, res) => {

    const reviews =
      await Review.find()
        .populate(
          "reviewFor",
          "firstName lastName role"
        )
        .populate(
          "reviewer",
          "firstName lastName role"
        )
        .sort({
          createdAt: -1,
        });

    const freelancerReviews =
      reviews.filter(
        r =>
          r.reviewer?.role ===
          "freelancer"
      );

    res.json(
      freelancerReviews
    );

  }
);

module.exports = router;