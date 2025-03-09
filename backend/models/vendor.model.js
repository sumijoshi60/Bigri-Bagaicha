const mongoose = require('mongoose');

const vendorSchema = new mongoose.Schema({
    ownerName: { type: String, required: true },
    vendorName: { type: String, required: true },
    password: { type: String, required: true },
    phone: { type: String, required: true ,unique: true},
    panImageUrl:{type:String},
    profilePictureUrl:{type:String},
    location: {
      latitude: { type: Number, required: true },
      longitude: { type: Number, required: true },
      address: { type: String, required: true }
    },
    biddingPoints: { type: Number, default: 5 },
    createdAt: { type: Date, default: Date.now },
    verified: { type: Boolean, default: false }
});
  
const Vendor = mongoose.model('Vendor', vendorSchema);

module.exports = Vendor;