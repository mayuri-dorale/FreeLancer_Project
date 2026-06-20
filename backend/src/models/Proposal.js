const mongoose = require("mongoose");

const proposalSchema = new mongoose.Schema(
  {
    project: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Project",
      required: true,
    },

    freelancer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    client: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    bidAmount: {
      type: Number,
      required: true,
    },

    deliveryTime: {
      type: String,
      required: true,
    },

    startDate: {
      type: Date,
    },

    phone: String,

    email: String,

    portfolioLink: String,

    linkedinLink: String,

    githubLink: String,

    resumeLink: String,

    coverPageLink: String,

    experience: String,

    availability: String,


    status: {
      type: String,
      enum: [
        "Pending",
        "Accepted",
        "Rejected",
      ],
      default: "Pending",
    },
    
  },
  {
    timestamps: true,
  }
);

module.exports =
  mongoose.model(
    "Proposal",
    proposalSchema
  );