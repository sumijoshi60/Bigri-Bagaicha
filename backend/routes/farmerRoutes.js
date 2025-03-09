const express = require('express');
const router = express.Router();
const { farmerRegister, farmerLogin, farmerLocationUpdate, farmerWalletAddBalance, farmerWalletDeductBalance, farmerGetAll, farmerGetById, farmerUpdate, farmerDelete } = require('../controllers/farmerController');

router.post('/farmer-register', farmerRegister);
router.post('/farmer-login', farmerLogin);
router.put('/farmer-location-update/:id', farmerLocationUpdate);
router.put('/farmer-wallet-add-balance/:id', farmerWalletAddBalance);
router.put('/farmer-wallet-deduct-balance/:id', farmerWalletDeductBalance);    
router.get('/farmer-get-all', farmerGetAll);
router.get('/farmer-get/:id', farmerGetById);
router.put('/farmer-update/:id', farmerUpdate);
router.delete('/farmer-delete/:id', farmerDelete);

module.exports = router;