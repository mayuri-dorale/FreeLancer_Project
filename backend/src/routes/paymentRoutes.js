const express = require("express");
const router = express.Router();

const crypto = require("crypto");

const protect =
  require("../middleware/authMiddleware");

const razorpay =
  require("../config/razorpay");

const Project =
  require("../models/project");

const Payment =
  require("../models/Payment");



router.post(
  "/create-order",
  protect,
  async (req, res) => {

    try {

      const { projectId } =
        req.body;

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
      if (
  project.paymentStatus ===
  "Paid"
) {

  return res.status(400).json({
    message:
      "Project already paid",
  });

}

      const options = {

        amount:
          project.budget * 100,

        currency:
          "INR",

        receipt:
          `receipt_${project._id}`,
      };

      const order =
        await razorpay.orders.create(
          options
        );

      const payment =
        await Payment.create({

          project:
            project._id,

          client:
            project.client,

          freelancer:
            project.acceptedFreelancer,

          amount:
            project.budget,

          razorpayOrderId:
            order.id,

          status:
            "Escrow",
        });

      res.status(201).json({

        success: true,

        order,

        payment,

      });

    } catch (err) {

      console.log(err);

      res.status(500).json({
        message:
          "Error creating order",
      });

    }

  }
);
router.post(
  "/verify",
  protect,
  async (req, res) => {
    try {

      const {
        razorpay_order_id,
        razorpay_payment_id,
        razorpay_signature,
      } = req.body;

      const generatedSignature =
        crypto
          .createHmac(
            "sha256",
            process.env.RAZORPAY_KEY_SECRET
          )
          .update(
            razorpay_order_id +
              "|" +
              razorpay_payment_id
          )
          .digest("hex");

      if (
        generatedSignature !==
        razorpay_signature
      ) {
        return res.status(400).json({
          success: false,
          message:
            "Invalid payment signature",
        });
      }

      const payment =
  await Payment.findOneAndUpdate(
    {
      razorpayOrderId:
        razorpay_order_id,
    },
    {
      razorpayPaymentId:
        razorpay_payment_id,

      status:
        "Paid",
    },
    {
      new: true,
    }
  );

// UPDATE PROJECT PAYMENT STATUS

await Project.findByIdAndUpdate(
  payment.project,
  {
    paymentStatus:
      "Paid",
  }
);

      res.json({
        success: true,
        message:
          "Payment verified successfully",
        payment,
      });

    } catch (err) {

      console.log(err);

      res.status(500).json({
        message:
          "Error verifying payment",
      });

    }
  }
);
router.put(
  "/release/:projectId",
  protect,
  async (req, res) => {

    try {

      const project =
        await Project.findById(
          req.params.projectId
        );

      if (!project) {

        return res.status(404).json({
          message:
            "Project not found",
        });

      }

      if (
  project.paymentStatus !==
  "Paid"
) {

  return res.status(400).json({
    message:
      "Payment not available for release",
  });

}

if (
  project.status !==
  "Completed"
) {

  return res.status(400).json({
    message:
      "Project must be completed",
  });

}

if (
  !project.clientReviewed
) {

  return res.status(400).json({
    message:
      "Review required before releasing payment",
  });

}

      await Payment.findOneAndUpdate(
        {
          project:
            project._id,
        },
        {
          status:
            "Released",
        }
      );

      project.paymentStatus =
        "Released";

      await project.save();

      res.json({
        success: true,
        message:
          "Payment released successfully",
      });

    } catch (err) {

      console.log(err);

      res.status(500).json({
        message:
          "Error releasing payment",
      });

    }

  }
);
router.get(
  "/history",
  protect,
  async (req, res) => {

    const payments =
      await Payment.find({
        $or: [
          { client: req.user._id },
          { freelancer: req.user._id }
        ]
      })
      .populate(
        "project",
        "title"
      )
      .populate(
        "client",
        "firstName lastName"
      )
      .populate(
        "freelancer",
        "firstName lastName"
      )
      .sort({
        createdAt: -1
      });

    res.json(payments);

  }
);
module.exports = router;