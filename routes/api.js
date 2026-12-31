const express = require('express');
const router = express.Router();
const catchAsync = require('../utils/catchAsync');
const api = require('../controllers/api');


router.get('/campgrounds', catchAsync(api.listCampgrounds));
router.get('/campgrounds/:id', catchAsync(api.showCampground));

router.use((req,res)=>{
    res.status(404).json({error:'Not found'});
})

module.exports = router;