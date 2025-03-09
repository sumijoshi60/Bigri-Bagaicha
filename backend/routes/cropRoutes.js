const express = require('express');
const router = express.Router();
const upload = require('../middlewares/multer');
const { cropAdd, cropsGetByFarmerId, cropGetById, cropUpdate, cropDelete, markAsSold, uploadImgVideo, getAllCrops } = require('../controllers/cropController');

router.get('/all-crops', getAllCrops);
router.post('/crop-upload-imgvideo', upload.array('imgvideo'), uploadImgVideo);
router.post('/crop-add/:farmerId', cropAdd);
router.get('/crops-get/:farmerId', cropsGetByFarmerId);
router.get('/crop-get/:id', cropGetById);
router.put('/crop-update/:id', cropUpdate);
router.delete('/crop-delete/:id', cropDelete);
router.put('/crop-mark-as-sold/:id', markAsSold);

module.exports = router;
