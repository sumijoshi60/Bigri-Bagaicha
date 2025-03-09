const express = require('express');
const router = express.Router();
const { confirmOrder, orderUpdate, cancelOrderByVendor   ,orderStatusChange,getOrdersByVendorId,getOrdersByFarmerId } = require('../controllers/orderController');

router.post('/order-confirm', confirmOrder);
router.put('/order-update/:orderId', orderUpdate);
router.put('/order-cancel/:orderId', cancelOrderByVendor);
router.put('/order-change-status/:orderId', orderStatusChange);
router.get('/orders-by-vendor/:vendorId', getOrdersByVendorId);
router.get('/orders-by-farmer/:farmerId', getOrdersByFarmerId);

module.exports = router;