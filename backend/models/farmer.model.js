const mongoose = require('mongoose');

const farmerSchema = new mongoose.Schema({
    name: { type: String, required: true },
    password: { type: String, required: true },
    phone: { type: String, required: true ,unique: true},
    location: {
      latitude: { type: Number, required: true },
      longitude: { type: Number, required: true },
      address: { type: String, required: true }
    },
    picture: { type: String},
    walletBalance: { type: Number, default: 2000 },
    createdAt: { type: Date, default: Date.now }
});
  
const Farmer = mongoose.model('Farmer', farmerSchema);

module.exports = Farmer;