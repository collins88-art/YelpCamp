const express= require('express')
const router =express.Router();
const catchAsync=require('../utils/catchAsync');
const {isLoggedIn,validateCampground,isAuthor}=require('../middleware')
const campgrounds=require('../controllers/campground')


// index route
router.get('/',catchAsync(campgrounds.index));

//creating new campground
router.get('/new',isLoggedIn,campgrounds.renderNewForm)

//saving it to our database
router.post('/',isLoggedIn,validateCampground,catchAsync(campgrounds.createCampground));

// show or details route
router.get('/:id',catchAsync(campgrounds.showCampground));

router.get('/:id/edit',isLoggedIn,isAuthor,catchAsync(campgrounds.renderEditForm));

//updating campground
router.put('/:id',isLoggedIn,isAuthor,validateCampground,catchAsync(campgrounds.updateCampground));

router.delete('/:id',isLoggedIn, isAuthor,catchAsync(campgrounds.deleteCampground));

module.exports=router;