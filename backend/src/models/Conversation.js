const mongoose = require("mongoose");

const conversationSchema =
  new mongoose.Schema(
    {
      client: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
      },

      freelancer: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
      },

      project: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Project",
      },
    },
    {
      timestamps: true,
    }
  );

module.exports =
  mongoose.model(
    "Conversation",
    conversationSchema
  );