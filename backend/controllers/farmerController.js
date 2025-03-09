let Farmer = require('../models/farmer.model');
let mongoose = require('mongoose');
let farmerRegister = async (req, res) => {
    try {
        const { name, password, phone, location } = req.body;

        // Check if all required fields are provided
        if (!name || !password || !phone || !location) {
            return res.status(400).json({ 
                success: false, 
                message: 'Please provide all required fields' 
            });
        }

        // Check if farmer with the same phone number already exists
        const existingFarmer = await Farmer.findOne({ phone });
        if (existingFarmer) {
            return res.status(400).json({ 
                success: false, 
                message: 'Farmer with this phone number already exists' 
            });
        }

        // Create new farmer
        const newFarmer = new Farmer({
            name,
            password,
            phone,
            location: {
                latitude: location.latitude,
                longitude: location.longitude,
                address: location.address
            }
        });

        // Save farmer to database
        await newFarmer.save();

        res.status(201).json({
            success: true,
            message: 'Farmer registered successfully',
            data: newFarmer
        });
    } catch (error) {
        console.error('Error in farmer registration:', error);
        res.status(500).json({
            success: false,
            message: 'Internal server error',
            error: error.message
        });
    }
}

let farmerLogin = async (req, res) => {
    try {
        const { phone, password } = req.body;

        // Check if phone and password are provided
        if (!phone || !password) {
            return res.status(400).json({
                success: false,
                message: 'Please provide phone number and password'
            });
        }

        // Find farmer by phone number
        const farmer = await Farmer.findOne({ phone });
        
        // Check if farmer exists
        if (!farmer) {
            return res.status(404).json({
                success: false,
                message: 'Farmer not found with this phone number'
            });
        }

        // Check if password matches
        if (farmer.password !== password) {
            return res.status(401).json({
                success: false,
                message: 'Invalid password'
            });
        }

        // Return successful login response
        res.status(200).json({
            success: true,
            message: 'Farmer logged in successfully',
            data: {
                _id: farmer._id,
                name: farmer.name,
                phone: farmer.phone,
                location: farmer.location,
                walletBalance: farmer.walletBalance
            }
        });
    } catch (error) {
        console.error('Error in farmer login:', error);
        res.status(500).json({
            success: false,
            message: 'Internal server error',
            error: error.message
        });
    }
}

let farmerLocationUpdate= async (req, res) => {
    try {
        const { id } = req.params;
        let farmerId = id;
        const { latitude, longitude, address } = req.body;

        // Check if all required fields are provided
        if (!farmerId || !latitude || !longitude || !address) {
            return res.status(400).json({
                success: false,
                message: 'Please provide farmerId, latitude, longitude, and address'
            });
        }

        // Find farmer by ID
        const farmer = await Farmer.findById(farmerId);
        
        // Check if farmer exists
        if (!farmer) {
            return res.status(404).json({
                success: false,
                message: 'Farmer not found with this ID'
            });
        }

        // Update farmer location
        farmer.location = {
            latitude,
            longitude,
            address
        };

        // Save updated farmer
        await farmer.save();

        // Return successful response
        res.status(200).json({
            success: true,
            message: 'Farmer location updated successfully',
            data: {
                _id: farmer._id,
                name: farmer.name,
                phone: farmer.phone,
                location: farmer.location
            }
        });
    } catch (error) {
        console.error('Error in updating farmer location:', error);
        res.status(500).json({
            success: false,
            message: 'Internal server error',
            error: error.message
        });
    }
}

let farmerWalletAddBalance= async (req, res) => {
    try {
        const { id } = req.params;
        let farmerId = id
        const { amount } = req.body;

        // Validate input
        if (!farmerId || !amount) {
            return res.status(400).json({
                success: false,
                message: 'Please provide farmerId and amount'
            });
        }

        // Validate amount is a positive number
        if (isNaN(amount) || amount <= 0) {
            return res.status(400).json({
                success: false,
                message: 'Amount must be a positive number'
            });
        }

        // Find farmer by ID
        const farmer = await Farmer.findById(farmerId);
        
        // Check if farmer exists
        if (!farmer) {
            return res.status(404).json({
                success: false,
                message: 'Farmer not found with this ID'
            });
        }

        // Add balance to farmer's wallet
        farmer.walletBalance += Number(amount);

        // Save updated farmer
        await farmer.save();

        // Return successful response
        res.status(200).json({
            success: true,
            message: 'Balance added to wallet successfully',
            data: {
                _id: farmer._id,
                name: farmer.name,
                phone: farmer.phone,
                walletBalance: farmer.walletBalance
            }
        });
    } catch (error) {
        console.error('Error in adding balance to farmer wallet:', error);
        res.status(500).json({
            success: false,
            message: 'Internal server error',
            error: error.message
        });
    }
}

let farmerWalletDeductBalance= async (req, res) => {
    try {
        const { id } = req.params;
        let farmerId = id
        const { amount } = req.body;

        // Validate required fields
        if (!farmerId || !amount) {
            return res.status(400).json({
                success: false,
                message: 'Farmer ID and amount are required'
            });
        }

        // Validate amount is a positive number
        if (isNaN(amount) || amount <= 0) {
            return res.status(400).json({
                success: false,
                message: 'Amount must be a positive number'
            });
        }

        // Find farmer by ID
        const farmer = await Farmer.findById(farmerId);
        
        // Check if farmer exists
        if (!farmer) {
            return res.status(404).json({
                success: false,
                message: 'Farmer not found with this ID'
            });
        }

        // Check if farmer has sufficient balance
        if (farmer.walletBalance < amount) {
            return res.status(400).json({
                success: false,
                message: 'Insufficient balance in wallet'
            });
        }

        // Deduct balance from farmer's wallet
        farmer.walletBalance -= Number(amount);

        // Save updated farmer
        await farmer.save();

        // Return successful response
        res.status(200).json({
            success: true,
            message: 'Balance deducted from wallet successfully',
            data: {
                _id: farmer._id,
                name: farmer.name,
                phone: farmer.phone,
                walletBalance: farmer.walletBalance
            }
        });
    } catch (error) {
        console.error('Error in deducting balance from farmer wallet:', error);
        res.status(500).json({
            success: false,
            message: 'Internal server error',
            error: error.message
        });
    }
}

let farmerGetAll= async (req, res) => {
    try {
        // Fetch all farmers from the database
        const farmers = await Farmer.find();
        
        // Check if any farmers exist
        if (farmers.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'No farmers found in the database'
            });
        }
        
        // Return successful response with all farmers
        res.status(200).json({
            success: true,
            message: 'Farmers fetched successfully',
            count: farmers.length,
            data: farmers
        });
    } catch (error) {
        console.error('Error in fetching all farmers:', error);
        res.status(500).json({
            success: false,
            message: 'Internal server error',
            error: error.message
        });
    }
}

let farmerGetById= async (req, res) => {
    try {
        let id = req.params.id;
        let farmerId = id;

        // Validate if farmerId is provided
        if (!farmerId) {
            return res.status(400).json({
                success: false,
                message: 'Farmer ID is required'
            });
        }
        
        // Check if the provided ID is valid
        if (!mongoose.Types.ObjectId.isValid(farmerId)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid farmer ID format'
            });
        }
        
        // Find the farmer by ID
        const farmer = await Farmer.findById(farmerId);
        
        // Check if farmer exists
        if (!farmer) {
            return res.status(404).json({
                success: false,
                message: 'Farmer not found'
            });
        }
        
        // Return successful response with farmer data
        res.status(200).json({
            success: true,
            message: 'Farmer fetched successfully',
            data: farmer
        });
    } catch (error) {
        console.error('Error in fetching farmer by ID:', error);
        res.status(500).json({
            success: false,
            message: 'Internal server error',
            error: error.message
        });
    }
}

let farmerUpdate= async (req, res) => {
    try {
        const { id } = req.params;
        const updateData = req.body;

        // Validate if farmer ID is provided
        if (!id) {
            return res.status(400).json({
                success: false,
                message: 'Farmer ID is required'
            });
        }
        
        // Check if the provided ID is valid
        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid farmer ID format'
            });
        }

        // Find the farmer by ID and update
        const updatedFarmer = await Farmer.findByIdAndUpdate(
            id,
            { $set: updateData },
            { new: true, runValidators: true }
        );
        
        // Check if farmer exists
        if (!updatedFarmer) {
            return res.status(404).json({
                success: false,
                message: 'Farmer not found'
            });
        }
        
        // Return successful response with updated farmer data
        res.status(200).json({
            success: true,
            message: 'Farmer updated successfully',
            data: updatedFarmer
        });
    } catch (error) {
        console.error('Error in updating farmer:', error);
        res.status(500).json({
            success: false,
            message: 'Internal server error',
            error: error.message
        });
    }
}

let farmerDelete= async (req, res) => {}

module.exports = {
    farmerRegister,
    farmerLogin,
    farmerLocationUpdate,
    farmerWalletAddBalance,
    farmerWalletDeductBalance,
    farmerGetAll,
    farmerGetById,
    farmerUpdate,
    farmerDelete
}