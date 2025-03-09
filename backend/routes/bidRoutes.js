const express = require('express');
const router = express.Router();
const { bidPlaceByVendor, bidUpdate, bidWtihdraw ,getAllBidsByCropId} = require('../controllers/bidController');

router.post('/bid-place-by-vendor/:vendorId', bidPlaceByVendor);
router.put('/bid-update/:bidId', bidUpdate);
router.delete('/bid-withdraw/:bidId', bidWtihdraw);
router.get('/get-all-bids-by-crop-id/:cropId', getAllBidsByCropId);

module.exports = router;