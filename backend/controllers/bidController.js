const Bid = require('../models/bid.model');
const mongoose = require('mongoose');
const Vendor = require('../models/vendor.model');
const Crop = require('../models/crop.model');

const bidPlaceByVendor = async (req, res) => {
    try {
        const vendorId = req.params.vendorId;
        const { cropId, bidPrice, quantity } = req.body;

        console.log(req.body);
        
        
        // First, check for existing bid
        const existingBid = await Bid.findOne({ 
            vendorId: vendorId,
            cropId: cropId 
        });

        if (existingBid) {
            return res.status(409).json({
                success: false,
                message: 'You already have an active bid for this crop',
                existingBid: {
                    bidId: existingBid._id,
                    currentPrice: existingBid.bidPrice,
                    currentQuantity: existingBid.quantity
                }
            });
        }

        // Validate required fields
        if (!vendorId || !cropId || !bidPrice || !quantity) {
            return res.status(400).json({
                success: false,
                message: 'All fields are required: vendorId, cropId, bidPrice, quantity'
            });
        }

        // Check if IDs are valid
        if (!mongoose.Types.ObjectId.isValid(vendorId) || !mongoose.Types.ObjectId.isValid(cropId)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid vendor ID or crop ID format'
            });
        }
        
        // Check if crop exists
        const crop = await Crop.findById(cropId);
        if (!crop) {
            return res.status(404).json({
                success: false,
                message: 'Crop not found'
            });
        }

        // Check if crop is available for bidding
        if (crop.status !== "open") {
            return res.status(400).json({
                success: false,
                message: `This crop is not available for bidding. Current status: ${crop.status}`
            });
        }

        // Check if the bid quantity is more than the available crop quantity
        if (quantity > crop.quantity[1]) {
            return res.status(400).json({
                success: false,
                message: `Bid quantity (${quantity}) exceeds available max crop quantity (${crop.quantity[1]})`
            });
        }

        // Check if the bid quantity is less than the available crop quantity
        if (quantity < crop.quantity[0]) {
            return res.status(400).json({
                success: false,
                message: `Bid quantity (${quantity}) is less than the available min crop quantity (${crop.quantity[0]})`
            });
        }

        // Check if vendor exists
        const vendor = await Vendor.findById(vendorId);
        if (!vendor) {
            return res.status(404).json({
                success: false,
                message: 'Vendor not found'
            });
        }
        
        // Calculate total cost of the bid
        const totalCost = quantity * bidPrice;
        
        // Determine how many points required based on total cost
        let pointsRequired = 0;
        if (totalCost < 25000) {
            pointsRequired = 1;
        } else if (totalCost >= 25000 && totalCost < 75000) {
            pointsRequired = 2;
        } else if (totalCost >= 75000 && totalCost < 150000) {
            pointsRequired = 3;
        } else if (totalCost >= 150000 && totalCost < 300000) {
            pointsRequired = 5;
        } else { // totalCost >= 300000
            pointsRequired = 7;
        }
        
        // Check if vendor has enough bidding points
        if (vendor.biddingPoints < pointsRequired) {
            return res.status(400).json({
                success: false,
                message: `Not enough bidding points. Required: ${pointsRequired}, Available: ${vendor.biddingPoints}`
            });
        }

        // When creating new bid, use upsert to prevent race conditions
        const newBid = await Bid.findOneAndUpdate(
            { vendorId, cropId },
            {
                vendorId,
                cropId,
                bidPrice,
                quantity,
                status: 'pending'
            },
            {
                upsert: true,
                new: true,
                runValidators: true,
                setDefaultsOnInsert: true
            }
        );
        
        // Update vendor's bidding points based on total cost
        let pointsToDecrease = 0;
        if (totalCost < 25000) {
            pointsToDecrease = 1;
        } else if (totalCost >= 25000 && totalCost < 75000) {
            pointsToDecrease = 2;
        } else if (totalCost >= 75000 && totalCost < 150000) {
            pointsToDecrease = 3;
        } else if (totalCost >= 150000 && totalCost < 300000) {
            pointsToDecrease = 5;
        } else { // totalCost >= 300000
            pointsToDecrease = 7;
        }
        
        // Update vendor's bidding points
        vendor.biddingPoints = Math.max(0, vendor.biddingPoints - pointsToDecrease);
        await vendor.save();
        
        // Return successful response
        res.status(201).json({
            success: true,
            message: 'Bid placed successfully',
            data: newBid
        });
    } catch (error) {
        // If we still somehow get a duplicate key error, handle it gracefully
        if (error.code === 11000) {
            console.log(error);
            
            return res.status(409).json({
                success: false,
                error: error,
                message: 'You already have an active bid for this crop. Please use the update endpoint to modify your bid.'
            });
        }
        
        console.error('Error in placing bid:', error);
        res.status(500).json({
            success: false,
            message: 'Internal server error',
            error: error.message
        });
    }
}

const getAllBidsByCropId = async (req, res) => {
    try {
        const cropId = req.params.cropId;
        
        // Check if cropId is valid
        if (!mongoose.Types.ObjectId.isValid(cropId)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid crop ID format'
            });
        }
        
        // Find all bids for the specified crop
        const bids = await Bid.find({ cropId })
            .sort({ bidPrice: -1 }); // Sort by bid price descending (highest first)
        

        // Check if any bids were found
        if (bids.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'No bids found for this crop'
            });
        }
        
        // Return successful response
        res.status(200).json({
            success: true,
            message: 'Bids retrieved successfully',
            count: bids.length,
            data: bids
        });
    } catch (error) {
        console.error('Error in getting bids by crop ID:', error);
        res.status(500).json({
            success: false,
            message: 'Internal server error',
            error: error.message
        });
    }
}

const bidUpdate = async (req, res) => {
    try {
        const { vendorId, bidPrice, quantity } = req.body;
        const bidId = req.params.bidId;
        
        // Validate required fields
        if (!bidId || !bidPrice || !quantity || !vendorId) {
            return res.status(400).json({
                success: false,
                message: 'All fields are required: bidId, bidPrice, quantity, vendorId'
            });
        }
        
        // Check if IDs are valid
        if (!mongoose.Types.ObjectId.isValid(bidId) || !mongoose.Types.ObjectId.isValid(vendorId)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid ID format'
            });
        }
        
        // Find the bid by ID and vendor ID
        const existingBid = await Bid.findOne({ _id: bidId, vendorId: vendorId });
        
        if (!existingBid) {
            return res.status(404).json({
                success: false,
                message: 'Bid is not found or you are not authorized to update this bid!'
            });
        }
        
        // Check if bid is already accepted or rejected
        if (existingBid.status !== "pending") {
            return res.status(400).json({
                success: false,
                message: `Cannot update bid with status "${existingBid.status}"`
            });
        }
        
        // Find the crop to check quantity constraints
        const crop = await Crop.findById(existingBid.cropId);
        if (!crop) {
            return res.status(404).json({
                success: false,
                message: 'Crop not found'
            });
        }
        
        // Check if the bid quantity is more than the available crop quantity
        if (quantity > crop.quantity[1]) {
            return res.status(400).json({
                success: false,
                message: `Bid quantity (${quantity}) exceeds available max crop quantity (${crop.quantity[1]})`
            });
        }

        // Check if the bid quantity is less than the available crop quantity
        if (quantity < crop.quantity[0]) {
            return res.status(400).json({
                success: false,
                message: `Bid quantity (${quantity}) is less than the available min crop quantity (${crop.quantity[0]})`
            });
        }

        // Check if the bid price is less than the crop's base price
        if (bidPrice < crop.basePrice) {
            return res.status(400).json({
                success: false,
                message: `Bid price (${bidPrice}) must be greater than the crop's base price (${crop.basePrice})`
            });
        }

        // Update bid
        existingBid.bidPrice = bidPrice;
        existingBid.quantity = quantity;
        
        // Save updated bid
        const updatedBid = await existingBid.save();
        
        // Return successful response
        res.status(200).json({
            success: true,
            message: 'Bid updated successfully',
            data: updatedBid
        });
    } catch (error) {
        console.error('Error in updating bid:', error);
        res.status(500).json({
            success: false,
            message: 'Internal server error',
            error: error.message
        });
    }

}

const bidWtihdraw = async (req, res) => {
    try {
        const bidId = req.params.bidId;
        let vendorId = req.body.vendorId;

        if(!vendorId){
            return res.status(400).json({
                success: false,
                message: 'Vendor ID is required'
            });
        }
        
        // Validate bidId format
        if (!mongoose.Types.ObjectId.isValid(bidId)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid bid ID format'
            });
        }
        
        // Find the bid by ID
        const existingBid = await Bid.findById(bidId);
        
        if (!existingBid) {
            return res.status(404).json({
                success: false,
                message: 'Bid not found'
            });
        }

        if(existingBid.vendorId.toString() !== vendorId.toString()){
            return res.status(400).json({
                success: false,
                message: 'You are not authorized to withdraw this bid'
            });
        }
        
        // Check if bid is already accepted
        if (existingBid.status === "accepted") {
            return res.status(400).json({
                success: false,
                message: 'Cannot withdraw an accepted bid'
            });
        }
        
        // Delete the bid
        await Bid.findByIdAndDelete(bidId);
        
        // Return successful response
        res.status(200).json({
            success: true,
            message: 'Bid withdrawn successfully'
        });
    } catch (error) {
        console.error('Error in withdrawing bid:', error);
        res.status(500).json({
            success: false,
            message: 'Internal server error',
            error: error.message
        });
    }
}

module.exports = { bidPlaceByVendor, bidUpdate  , bidWtihdraw ,getAllBidsByCropId};
