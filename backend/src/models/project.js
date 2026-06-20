const mongoose = require("mongoose");

const projectSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
    },

    category: {
      type: String,
      required: true,
    },

    description: {
      type: String,
      required: true,
    },

    budget: {
      type: Number,
      required: true,
    },

    deadline: {
      type: Date,
      required: true,
    },

    skillsRequired: [
      {
        type: String,
      },
    ],

status: {
  type: String,
  enum: [
    "Open",
    "In Progress",
    "Completed"
  ],
  default: "Open"
},

    client: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },


progress: {
  type: Number,
  default: 0,
  min: 0,
  max: 100
},
    proposals: [
  {
    type:
      mongoose.Schema.Types.ObjectId,
    ref: "Proposal",
  },
],
acceptedFreelancer: {
  type: mongoose.Schema.Types.ObjectId,
  ref: "User",
},
clientReviewed: {
  type: Boolean,
  default: false,
},

freelancerReviewed: {
  type: Boolean,
  default: false,
},
paymentStatus: {
  type: String,
  enum: [
    "Pending",
    "Paid",
    "Released"
  ],
  default: "Pending",
},
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model("Project", projectSchema);