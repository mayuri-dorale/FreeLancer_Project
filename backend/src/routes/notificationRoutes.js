const express = require("express");
const router = express.Router();

const Notification =
  require("../models/Notification");

const protect =
  require("../middleware/authMiddleware");

router.get(
  "/",
  protect,
  async (req, res) => {

    const notifications =
      await Notification.find({
        user: req.user._id,
      }).sort({
        createdAt: -1,
      });

    res.json(notifications);
  }
);

router.put(
  "/read/:id",
  protect,
  async (req, res) => {

    await Notification.findByIdAndUpdate(
      req.params.id,
      {
        isRead: true,
      }
    );

    res.json({
      success: true,
    });
  }
);
router.put(
  "/read-all",
  protect,
  async (req, res) => {

    await Notification.updateMany(
      {
        user: req.user._id,
        isRead: false,
      },
      {
        isRead: true,
      }
    );

    res.json({
      success: true,
    });

  }
);
module.exports = router;