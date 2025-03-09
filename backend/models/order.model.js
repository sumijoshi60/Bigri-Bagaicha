const mongoose = require('mongoose');

const OrderSchema = new mongoose.Schema({
    farmerId: { type: mongoose.Schema.Types.ObjectId, ref: "Farmer", required: true },
    vendorId: { type: mongoose.Schema.Types.ObjectId, ref: "Vendor", required: true },
    cropId: { type: mongoose.Schema.Types.ObjectId, ref: "Crop", required: true },
    bidId: { type: mongoose.Schema.Types.ObjectId, ref: "Bid", required: true },
    quantity: { type: Number, required: true },
    finalPrice: { type: Number, required: true },
    transportationCost: { type: Number, required: true },
    deliveryDate: { type: Date, required: true },
    totalCost: { type: Number, required: true }, // finalPrice * quantity + transportationCost
    status: { type: String, enum: ["pending", "ontheway","completed", "canceled"], default: "pending" },
    createdAt: { type: Date, default: Date.now }
  });

const Order = mongoose.model('Order', OrderSchema);

module.exports = Order;