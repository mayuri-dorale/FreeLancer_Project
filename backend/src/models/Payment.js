const mongoose = require("mongoose");

const paymentSchema =
new mongoose.Schema({

    project:{
        type:mongoose.Schema.Types.ObjectId,
        ref:"Project"
    },

    client:{
        type:mongoose.Schema.Types.ObjectId,
        ref:"User"
    },

    freelancer:{
        type:mongoose.Schema.Types.ObjectId,
        ref:"User"
    },

    amount:Number,

    razorpayOrderId:String,

    razorpayPaymentId:String,

    status:{
        type:String,
        enum:[
            "Escrow",
            "Released",
            "Refunded"
        ],
        default:"Escrow"
    }

},{timestamps:true});

module.exports =
mongoose.model(
    "Payment",
    paymentSchema
);