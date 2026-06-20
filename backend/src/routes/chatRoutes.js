const express = require("express");
const router = express.Router();
const Conversation =
  require("../models/Conversation");

const Message =
  require("../models/Message");

const protect =
  require("../middleware/authMiddleware");
router.get(
  "/conversations",
  protect,
  async (req, res) => {

    const conversations =
      await Conversation.find({
        $or: [
          { client: req.user._id },
          { freelancer: req.user._id },
        ],
      })
      .populate(
        "client",
        "firstName lastName"
      )
      .populate(
        "freelancer",
        "firstName lastName"
      )
      .populate(
        "project",
        "title"
      );

   const result =
  await Promise.all(

    conversations.map(
      async (conv) => {

        const isClient =
          conv.client._id.toString() ===
          req.user._id.toString();

        const otherUser =
          isClient
            ? conv.freelancer
            : conv.client;

        const unreadCount =
          await Message.countDocuments({
            conversation:
              conv._id,

            sender: {
              $ne:
                req.user._id,
            },

            isRead: false,
          });

        return {
          ...conv.toObject(),

          otherUser,

          unreadCount,
        };
      }
    )
  );

    res.json(result);
  }
);
router.get(
  "/messages/:conversationId",
  protect,
  async (req, res) => {

    const messages =
      await Message.find({
        conversation:
          req.params
            .conversationId,
      })
        .populate(
          "sender",
          "firstName lastName"
        )
        .sort({
          createdAt: 1,
        });

    res.json(messages);
  }
);
router.put(
  "/read/:conversationId",
  protect,
  async (req, res) => {

    try {

      await Message.updateMany(
        {
          conversation:
            req.params.conversationId,

          sender: {
            $ne: req.user._id,
          },

          isRead: false,
        },
        {
          isRead: true,
        }
      );

      res.json({
        success: true,
      });

    } catch (err) {

      console.log(err);

      res.status(500).json({
        message:
          "Failed to mark messages read",
      });

    }

  }
);
module.exports = router;