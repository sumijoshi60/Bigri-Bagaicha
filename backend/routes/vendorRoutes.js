const express = require('express');
const router = express.Router();
const { vendorRegister, vendorLogin, vendorLocationUpdate, vendorBiddingPointsUpdate, vendorPANUpdate, vendorGetAll, vendorGetById, vendorUpdate, vendorDelete } = require('../controllers/vendorController');

router.post('/vendor-register', vendorRegister);
router.post('/vendor-login', vendorLogin);
router.put('/vendor-location-update/:id', vendorLocationUpdate);
router.put('/vendor-bidding-points-update/:id', vendorBiddingPointsUpdate);
router.put('/vendor-pan-update/:id', vendorPANUpdate);
router.get('/vendor-get-all', vendorGetAll);
router.get('/vendor-get/:id', vendorGetById);
router.put('/vendor-update/:id', vendorUpdate);
router.delete('/vendor-delete/:id', vendorDelete);

module.exports = router;