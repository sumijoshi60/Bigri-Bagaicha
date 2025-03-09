const Order = require('../models/order.model');
const mongoose = require('mongoose');

// bidprice, quantity, transportationCost, deliveryDate(hamile fill), totalrevenue

const confirmOrder = async (req, res) => {
    try {
        const { farmerId, vendorId, cropId, bidId, quantity, finalPrice, transportationCost, deliveryDate } = req.body;
        
        // Validate required fields
        if (!farmerId || !vendorId || !cropId || !bidId || !quantity || !finalPrice || !transportationCost || !deliveryDate) {
            return res.status(400).json({
                success: false,
                message: 'All fields are required: farmerId, vendorId, cropId, bidId, quantity, finalPrice, transportationCost, deliveryDate'
            });
        }
        
        // Calculate total cost
        const totalCost = (finalPrice * quantity) + transportationCost;
        
        // Create new order
        const newOrder = new Order({
            farmerId,
            vendorId,
            cropId,
            bidId,
            quantity,
            finalPrice,
            transportationCost,
            deliveryDate,
            totalCost,
            status: "pending"
        });
        
        // Save order to database
        const savedOrder = await newOrder.save();
        
        // Update crop status to "sold"
        const Crop = require('../models/crop.model');
        await Crop.findByIdAndUpdate(cropId, { status: "sold" });
        
        // Update bid status to "accepted"
        const Bid = require('../models/bid.model');
        await Bid.findByIdAndUpdate(bidId, { status: "accepted" });
        
        // Return successful response
        res.status(201).json({
            success: true,
            message: 'Order confirmed successfully',
            data: savedOrder
        });
    } catch (error) {
        console.error('Error in confirming order:', error);
        res.status(500).json({
            success: false,
            message: 'Internal server error',
            error: error.message
        });
    }
}   

// if vendor cancels the order, his bidding points will be decreased
const cancelOrderByVendor = async (req, res) => {
    try {
        const orderId = req.params.orderId;
        const { vendorId } = req.body;

        if (!orderId || !vendorId) {
            return res.status(400).json({
                success: false,
                message: 'Order ID and Vendor ID are required'
            });
        }

        // Validate IDs
        if (!mongoose.Types.ObjectId.isValid(orderId) || !mongoose.Types.ObjectId.isValid(vendorId)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid ID format'
            });
        }

        // Find the order
        const order = await Order.findById(orderId);
        
        if (!order) {
            return res.status(404).json({
                success: false,
                message: 'Order not found'
            });
        }

        // Check if the vendor is authorized to cancel this order
        if (order.vendorId.toString() !== vendorId.toString()) {
            return res.status(403).json({
                success: false,
                message: 'You are not authorized to cancel this order'
            });
        }

        // Check if order is already canceled or completed
        if (order.status === "canceled") {
            return res.status(400).json({
                success: false,
                message: 'Order is already canceled'
            });
        }

        if (order.status === "completed") {
            return res.status(400).json({
                success: false,
                message: 'Cannot cancel a completed order'
            });
        }

        // Update order status to canceled
        order.status = "canceled";
        await order.save();

        // Update crop status back to "open"
        const Crop = require('../models/crop.model');
        await Crop.findByIdAndUpdate(order.cropId, { status: "open" });

        // Update bid status back to "pending"
        const Bid = require('../models/bid.model');
        await Bid.findByIdAndUpdate(order.bidId, { status: "pending" });

        // Decrease vendor's bidding points by 5
        const Vendor = require('../models/vendor.model');
        const vendor = await Vendor.findById(vendorId);
        
        if (vendor) {
            // If vendor has bidding points field, decrease it by 5
            if (vendor.biddingPoints !== undefined) {
                vendor.biddingPoints = Math.max(0, vendor.biddingPoints - 5); // Ensure points don't go below 0
                await vendor.save();
            }
        }

        // Return successful response
        res.status(200).json({
            success: true,
            message: 'Order canceled successfully and vendor bidding points decreased by 5',
            data: order
        });
    } catch (error) {
        console.error('Error in canceling order:', error);
        res.status(500).json({
            success: false,
            message: 'Internal server error',
            error: error.message
        });
    }

}

const getOrdersByFarmerId = async (req, res) => {
    try {
        const { farmerId } = req.params;
        
        // Check if farmerId is valid
        if (!mongoose.Types.ObjectId.isValid(farmerId)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid farmer ID format'
            });
        }
        
        // Find orders by farmerId and optional status
        const orders = await Order.find({farmerId}).sort({ createdAt: -1 });
        
        // Check if any orders were found
        if (orders.length === 0) {
            return res.status(404).json({
                success: false,msg:'No orders found for this farmer'
            });
        }
        
        // Return successful response
        res.status(200).json({
            success: true,
            message: 'Orders retrieved successfully',
            count: orders.length,
            data: orders
        });
    } catch (error) {
        console.error('Error in getting orders by farmer ID:', error);
        res.status(500).json({
            success: false,
            message: 'Internal server error',
            error: error.message
        });
    }
}

const getOrdersByVendorId = async (req, res) => {
    try {
        const { vendorId } = req.params;
        const { status } = req.query;
        
        // Check if vendorId is valid
        if (!mongoose.Types.ObjectId.isValid(vendorId)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid vendor ID format'
            });
        }
        
        // Prepare filter object
        const filter = { vendorId };
        
        // Add status filter if provided
        if (status) {
            // Validate status value
            const validStatuses = ["pending", "ontheway", "completed", "canceled"];
            if (!validStatuses.includes(status)) {
                return res.status(400).json({
                    success: false,
                    message: 'Invalid status value. Must be one of: pending, ontheway, completed, canceled'
                });
            }
            filter.status = status;
        }
        
        // Find orders by vendorId and optional status
        const Order = require('../models/order.model');
        const orders = await Order.find(filter).sort({ createdAt: -1 });
        
        // Check if any orders were found
        if (orders.length === 0) {
            return res.status(404).json({
                success: false,
                message: status 
                    ? `No ${status} orders found for this vendor` 
                    : 'No orders found for this vendor'
            });
        }
        
        // Return successful response
        res.status(200).json({
            success: true,
            message: 'Orders retrieved successfully',
            count: orders.length,
            data: orders
        });
    } catch (error) {
        console.error('Error in getting orders by vendor ID:', error);
        res.status(500).json({
            success: false,
            message: 'Internal server error',
            error: error.message
        });
    }
};


const orderUpdate = async (req, res) => {
    try {
        const { orderId } = req.params;
        const { vendorId, quantity, finalPrice, transportationCost, deliveryDate } = req.body;

        // Validate input
        if (!orderId) {
            return res.status(400).json({
                success: false,
                message: 'Order ID is required'
            });
        }

        // Find the order
        const Order = require('../models/order.model');
        const order = await Order.findById(orderId);

        if (!order) {
            return res.status(404).json({
                success: false,
                message: 'Order not found'
            });
        }

        // Check if order is already completed or canceled
        if (order.status === "completed" || order.status === "canceled") {
            return res.status(400).json({
                success: false,
                message: `Cannot update a ${order.status} order`
            });
        }

        // Update order fields if provided
        if (quantity) order.quantity = quantity;
        if (finalPrice) order.finalPrice = finalPrice;
        if (transportationCost) order.transportationCost = transportationCost;

        // Recalculate total cost
        order.totalCost = order.finalPrice * order.quantity + order.transportationCost;

        // Save updated order
        await order.save();

        // Return successful response
        res.status(200).json({
            success: true,
            message: 'Order updated successfully',
            data: order
        });
    } catch (error) {
        console.error('Error in updating order:', error);
        res.status(500).json({
            success: false,
            message: 'Internal server error',
            error: error.message
        });
    }
}


const orderStatusChange = async (req, res) => {
    try {
        const { orderId } = req.params;
        const { status } = req.body;

        // Validate status
        const validStatuses = ["pending", "ontheway", "completed", "canceled"];
        if (!status || !validStatuses.includes(status)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid status. Must be one of: pending, ontheway, completed, canceled'
            });
        }

        // Find the order
        const order = await Order.findById(orderId);

        if (!order) {
            return res.status(404).json({
                success: false,
                message: 'Order not found'
            });
        }

        // Check if order is already completed or canceled
        if (order.status === "completed" || order.status === "canceled") {
            return res.status(400).json({
                success: false,
                message: `Cannot update a ${order.status} order`
            });
        }

        // Update order status
        order.status = status;

        // Save updated order
        await order.save();

        // Return successful response
        res.status(200).json({
            success: true,
            message: 'Order status updated successfully',
            data: order
        });
    } catch (error) {
        console.error('Error in changing order status:', error);
        res.status(500).json({
            success: false,
            message: 'Internal server error',
            error: error.message
        });
    }

}

module.exports = { confirmOrder, cancelOrderByVendor, orderUpdate, orderStatusChange, getOrdersByVendorId, getOrdersByFarmerId };
