const mongoose = require('mongoose');

const CropSchema = new mongoose.Schema({
    farmerId: { type: mongoose.Schema.Types.ObjectId, ref: "Farmer", required: true },
    name: { type: String, required: true },
    quantity: { type: [Number], required: true }, // in kg
    basePrice: { type: Number, required: true }, // per kg
    harvestDate: { type: Date, required: true },    
    listedAt: { type: Date, default: Date.now },
    images: { type: [String], required: true },
    videos: { type: [String], required: true },
    status: { type: String, enum: ["open", "sold", "expired"], default: "open" }
});
  
const Crop = mongoose.model('Crop', CropSchema);

module.exports = Crop;
