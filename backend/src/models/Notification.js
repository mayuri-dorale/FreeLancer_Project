const mongoose = require("mongoose");

const notificationSchema =
  new mongoose.Schema(
    {
      user: {
        type:
          mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true,
      },

      title: String,

      message: String,

      type: String,

      isRead: {
        type: Boolean,
        default: false,
      },
      project: {
  type:
    mongoose.Schema.Types.ObjectId,
  ref: "Project",
},

reviewFor: {
  type:
    mongoose.Schema.Types.ObjectId,
  ref: "User",
},
    },
    {
      timestamps: true,
    }
  );

module.exports =
  mongoose.model(
    "Notification",
    notificationSchema
  );