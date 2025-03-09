let Vendor = require('../models/vendor.model');
let mongoose = require('mongoose');

let vendorRegister = async (req, res) => {
    try {
        const { ownerName, vendorName, password, phone, location } = req.body;

        // Check if all required fields are provided
        if (!ownerName || !vendorName || !password || !phone || !location) {
            return res.status(400).json({ 
                success: false, 
                message: 'Please provide all required fields' 
            });
        }

        // Check if vendor with the same phone number already exists
        const existingVendor = await Vendor.findOne({ phone });
        if (existingVendor) {
            return res.status(400).json({ 
                success: false, 
                message: 'Vendor with this phone number already exists' 
            });
        }

        // Create new vendor
        const newVendor = new Vendor({
            ownerName,
            vendorName,
            password,
            phone,
            location: {
                latitude: location.latitude,
                longitude: location.longitude,
                address: location.address
            }   
        });

        // Save vendor to database
        await newVendor.save();

        res.status(201).json({
            success: true,
            message: 'Vendor registered successfully',
            data: newVendor
        });
    } catch (error) {
        console.error('Error in vendor registration:', error);
        res.status(500).json({
            success: false,
            message: 'Internal server error',
            error: error.message
        });
    }
}

let vendorLogin = async (req, res) => {
    try {
        const { phone, password } = req.body;

        // Check if phone and password are provided
        if (!phone || !password) {
            return res.status(400).json({
                success: false,
                message: 'Please provide phone number and password'
            });
        }

        // Find vendor by phone number
        const vendor = await Vendor.findOne({ phone });

        // Check if vendor exists
        if (!vendor) {
            return res.status(404).json({
                success: false,
                message: 'Vendor not found with this phone number'
            });
        }

        // Check if password matches
        if (vendor.password !== password) {
            return res.status(401).json({
                success: false,
                message: 'Invalid password'
            });
        }

        // Return successful response with vendor data
        res.status(200).json({
            success: true,
            message: 'Vendor logged in successfully',
            data: vendor
        });
    } catch (error) {
        console.error('Error in vendor login:', error);
        res.status(500).json({
            success: false,
            message: 'Internal server error',
            error: error.message
        });
    }
}

let vendorLocationUpdate= async (req, res) => {
    res.send("Vendor Location Update");
}

let vendorBiddingPointsUpdate= async (req, res) => {
    try {
        const { id } = req.params;
        const { action, points } = req.body;

        // Validate if vendor ID is provided
        if (!id) {
            return res.status(400).json({
                success: false,
                message: 'Vendor ID is required'
            });
        }
        
        // Check if the provided ID is valid
        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid vendor ID format'
            });
        }

        // Validate if action and points are provided
        if (!action || !points) {
            return res.status(400).json({
                success: false,
                message: 'Action (purchase/bid) and points are required'
            });
        }

        // Find the vendor by ID
        const vendor = await Vendor.findById(id);
        
        // Check if vendor exists
        if (!vendor) {
            return res.status(404).json({
                success: false,
                message: 'Vendor not found'
            });
        }

        let updatedVendor;
        
        // Update bidding points based on action
        if (action === 'purchase') {
            // Add points when vendor makes a purchase
            updatedVendor = await Vendor.findByIdAndUpdate(
                id,
                { $inc: { biddingPoints: points } },
                { new: true }
            );
        } else if (action === 'bid') {
            // Check if vendor has enough points to bid
            if (vendor.biddingPoints < points) {
                return res.status(400).json({
                    success: false,
                    message: 'Insufficient bidding points'
                });
            }
            
            // Deduct points when vendor makes a bid
            updatedVendor = await Vendor.findByIdAndUpdate(
                id,
                { $inc: { biddingPoints: -points } },
                { new: true }
            );
        } else {
            return res.status(400).json({
                success: false,
                message: 'Invalid action. Use "purchase" or "bid"'
            });
        }
        
        // Return successful response with updated vendor data
        res.status(200).json({
            success: true,
            message: `Bidding points ${action === 'purchase' ? 'added' : 'deducted'} successfully`,
            data: updatedVendor
        });
    } catch (error) {
        console.error('Error in updating vendor bidding points:', error);
        res.status(500).json({
            success: false,
            message: 'Internal server error',
            error: error.message
        });
    }
}

let vendorPANUpdate= async (req, res) => {
    res.send("Vendor PAN Update");
}

let vendorGetAll= async (req, res) => {
    try {
        // Fetch all vendors from the database
        const vendors = await Vendor.find();
        
        // Check if any vendors exist
        if (vendors.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'No vendors found'
            });
        }
        
        // Return successful response with vendors data
        res.status(200).json({
            success: true,
            message: 'Vendors retrieved successfully',
            count: vendors.length,
            data: vendors
        });
    } catch (error) {
        console.error('Error in getting all vendors:', error);
        res.status(500).json({
            success: false,
            message: 'Internal server error',
            error: error.message
        });
    }
}

let vendorGetById= async (req, res) => {
    try {
        const { id } = req.params;
        
        // Check if ID is valid
        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid vendor ID format'
            });
        }
        
        // Find vendor by ID
        const vendor = await Vendor.findById(id);
        
        // Check if vendor exists
        if (!vendor) {
            return res.status(404).json({
                success: false,
                message: 'Vendor not found'
            });
        }
        
        // Return successful response with vendor data
        res.status(200).json({
            success: true,
            message: 'Vendor retrieved successfully',
            data: vendor
        });
    } catch (error) {
        console.error('Error in getting vendor by ID:', error);
        res.status(500).json({
            success: false,
            message: 'Internal server error',
            error: error.message
        });
    }

}

let vendorUpdate= async (req, res) => {
    try {
        const { id } = req.params;
        const updateData = req.body;
        
        // Check if ID is valid
        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid vendor ID format'
            });
        }
        
        // Find vendor by ID and update
        const updatedVendor = await Vendor.findByIdAndUpdate(
            id,
            updateData,
            { new: true, runValidators: true }
        );
        
        // Check if vendor exists
        if (!updatedVendor) {
            return res.status(404).json({
                success: false,
                message: 'Vendor not found'
            });
        }
        
        // Return successful response with updated vendor data
        res.status(200).json({
            success: true,
            message: 'Vendor updated successfully',
            data: updatedVendor
        });
    } catch (error) {
        console.error('Error in updating vendor:', error);
        res.status(500).json({
            success: false,
            message: 'Internal server error',
            error: error.message
        });
    }
}

let vendorDelete= async (req, res) => {
    res.send("Vendor Delete");
}

module.exports = {
    vendorRegister,
    vendorLogin,
    vendorLocationUpdate,
    vendorBiddingPointsUpdate,
    vendorPANUpdate,
    vendorGetAll,
    vendorGetById,
    vendorUpdate,
    vendorDelete
}