let Crop = require('../models/crop.model');
const cloudinary = require('cloudinary').v2;
const asyncHandler = require("express-async-handler");
const mongoose = require('mongoose');



const getAllCrops = async (req, res) => {
    try {
        // Find all crops without any status filter
        const crops = await Crop.find().sort({ createdAt: -1 });
        
        // Check if any crops were found
        if (crops.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'No crops found'
            });
        }
        
        // Return successful response
        res.status(200).json({
            success: true,
            message: 'Crops retrieved successfully',
            count: crops.length,
            data: crops
        });
    } catch (error) {
        console.error('Error in getting all crops:', error);
        res.status(500).json({
            success: false,
            message: 'Internal server error',
            error: error.message
        });
    }
};

let uploadImgVideo = async (req, res) => {

    cloudinary.config({
        cloud_name: process.env.APP_CLOUDINARY_CLOUD_NAME,
        api_key: process.env.APP_CLOUDINARY_API_KEY,
        api_secret: process.env.APP_CLOUDINARY_SECRET_KEY
      });
      

    if (!req.files || req.files.length === 0) {
        res.status(400).json({
            success: false,
            message: 'No files uploaded'
        });
        next()
    }
    
    try {
        const imgVids = req.files
        console.log(imgVids);
        const imageVideoUrls = []

        for(const imageVideo of imgVids){
            console.log("Wait, the files are uploading...");
            const result = await cloudinary.uploader.upload(imageVideo.path, {
                resource_type: 'auto',
            })
            imageVideoUrls.push(result.secure_url)
        }
        
        // Separate images and videos based on file extensions
        const imageUrls= [];
        const videoUrls = [];

        if (imageVideoUrls && imageVideoUrls.length > 0) {
            imageVideoUrls.forEach(url => {
                // Extract file extension from URL
                const extension = url.split('.').pop().toLowerCase();
                console.log(extension);
                
                // Check if it's a video or image based on common extensions
                if (['mp4', 'mov', 'avi', 'wmv', 'flv', 'webm', 'mkv'].includes(extension)) {
                    videoUrls.push(url);
                } else if (['jpg', 'jpeg', 'png', 'gif', 'bmp', 'webp', 'svg'].includes(extension)) {
                    imageUrls.push(url);
                }
            });
        }

        res.status(200).json({
            success: true,
            message: 'Files uploaded successfully',
            data: {
                imageUrls,
                videoUrls   
            }
        });

    } catch (error) {
        console.log(error);
        res.status(500).send('Internal error at cropController.js '+error);
    }
}

let cropAdd = async (req, res) => {
    try {
        const farmerId = req.params.farmerId;
        const {name, quantity, basePrice, harvestDate, images, videos} = req.body;
        
        // Validate required fields
        if (!farmerId || !name || !quantity || !basePrice || !harvestDate || !images ) {
            return res.status(400).json({
                success: false,
                message: 'All fields are required: farmerId, name, quantity, basePrice, harvestDate, images, videos'
            });
        }

        // Check if farmerId is valid
        if (!mongoose.Types.ObjectId.isValid(farmerId)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid farmer ID format'
            });
        }
        
        // Create new crop
        const newCrop = new Crop({
            farmerId,
            name,
            quantity,
            basePrice,
            harvestDate,
            images,
            videos
        });
        
        // Save crop to database
        const savedCrop = await newCrop.save();
        
        // Return successful response
        res.status(201).json({
            success: true,
            message: 'Crop added successfully',
            data: savedCrop
        });
    } catch (error) {
        console.error('Error in adding crop:', error);
        res.status(500).json({
            success: false,
            message: 'Internal server error',
            error: error.message
        });
    }
}

let cropsGetByFarmerId = async (req, res) => {
    try {
        const farmerId = req.params.farmerId;
        
        // Check if farmerId is valid
        if (!mongoose.Types.ObjectId.isValid(farmerId)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid farmer ID format'
            });
        }
        
        // Find all crops by farmerId
        const crops = await Crop.find({ farmerId });
        
        // Check if any crops were found
        if (crops.length === 0) {
            return res.status(404).json({
                success: false,
                message: 'No crops found for this farmer'
            });
        }
        
        // Return successful response
        res.status(200).json({
            success: true,
            message: 'Crops retrieved successfully',
            count: crops.length,
            data: crops
        });
    } catch (error) {
        console.error('Error in getting crops by farmer ID:', error);
        res.status(500).json({
            success: false,
            message: 'Internal server error',
            error: error.message
        });
    }
}

let cropGetById = async (req, res) => {
    try {
        const cropId = req.params.id;
        
        // Check if cropId is valid
        if (!mongoose.Types.ObjectId.isValid(cropId)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid crop ID format'
            });
        }
        
        // Find crop by ID
        const crop = await Crop.findById(cropId);
        
        // Check if crop was found
        if (!crop) {
            return res.status(404).json({
                success: false,
                message: 'Crop not found'
            });
        }
        
        // Return successful response
        res.status(200).json({
            success: true,
            message: 'Crop retrieved successfully',
            data: crop
        });
    } catch (error) {
        console.error('Error in getting crop by ID:', error);
        res.status(500).json({
            success: false,
            message: 'Internal server error',
            error: error.message
        });
    }
}

let cropUpdate = async (req, res) => {
    try {
        const cropId = req.params.id;
        const updateData = req.body;
        
        // Check if cropId is valid
        if (!mongoose.Types.ObjectId.isValid(cropId)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid crop ID format'
            });
        }
        
        // Find and update the crop
        const updatedCrop = await Crop.findByIdAndUpdate(
            cropId,
            updateData,
            { new: true, runValidators: true }
        );
        
        // Check if crop was found
        if (!updatedCrop) {
            return res.status(404).json({
                success: false,
                message: 'Crop not found'
            });
        }
        
        // Return successful response
        res.status(200).json({
            success: true,
            message: 'Crop updated successfully',
            data: updatedCrop
        });
    } catch (error) {
        console.error('Error in updating crop:', error);
        res.status(500).json({
            success: false,
            message: 'Internal server error',
            error: error.message
        });
    }
}

let cropDelete = async (req, res) => {
    try {
        const cropId = req.params.id;
        
        // Check if cropId is valid
        if (!mongoose.Types.ObjectId.isValid(cropId)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid crop ID format'
            });
        }
        
        // Find and delete the crop
        const deletedCrop = await Crop.findByIdAndDelete(cropId);
        
        // Check if crop was found
        if (!deletedCrop) {
            return res.status(404).json({
                success: false,
                message: 'Crop not found'
            });
        }
        
        // Return successful response
        res.status(200).json({
            success: true,
            message: 'Crop deleted successfully',
            data: deletedCrop
        });
    } catch (error) {
        console.error('Error in deleting crop:', error);
        res.status(500).json({
            success: false,
            message: 'Internal server error',
            error: error.message
        });
    }
}

let markAsSold = async (req, res) => {
    try {
        const cropId = req.params.id;
        
        // Check if cropId is valid
        if (!mongoose.Types.ObjectId.isValid(cropId)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid crop ID format'
            });
        }
        
        // Find and update the crop status to "sold"
        const updatedCrop = await Crop.findByIdAndUpdate(
            cropId,
            { status: "sold" },
            { new: true, runValidators: true }
        );
        
        // Check if crop was found
        if (!updatedCrop) {
            return res.status(404).json({
                success: false,
                message: 'Crop not found'
            });
        }
        
        // Return successful response
        res.status(200).json({
            success: true,
            message: 'Crop marked as sold successfully',
            data: updatedCrop
        });
    } catch (error) {
        console.error('Error in marking crop as sold:', error);
        res.status(500).json({
            success: false,
            message: 'Internal server error',
            error: error.message
        });
    }
}


module.exports = { cropAdd, cropsGetByFarmerId, cropGetById, cropUpdate, cropDelete, markAsSold, uploadImgVideo, getAllCrops };