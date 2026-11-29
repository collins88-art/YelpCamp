const express= require('express')
const router =express.Router();
const catchAsync=require('../utils/catchAsync');
const ExpressError=require('../utils/ExpressError');
const Campground=require('../models/campground');
const {campgroundSchema}=require('../schemas');


const validateCampground=(req,res,next)=>{
   const {error}= campgroundSchema.validate(req.body);
    if(error){
        const msg=error.details.map(el => el.message).join(',')
        throw new ExpressError(msg,400)
    }else{
        next()
    }
}

// index route
router.get('/',catchAsync(async(req,res)=>{
    const campgrounds= await Campground.find({})
    res.render('campgrounds/index',{campgrounds})
}));

//creating new campground
router.get('/new',(req,res)=>{
    res.render('campgrounds/new')
})

//saving it to our database
router.post('/',validateCampground,catchAsync(async(req,res)=>{
    const campground= new Campground(req.body.campground)
    await campground.save();
    res.redirect(`/campgrounds/${campground._id}`)
}));

// show or details route
router.get('/:id',catchAsync(async(req,res)=>{
    const camp= await Campground.findById(req.params.id).populate('reviews');
    res.render('campgrounds/show',{camp})
}));

router.get('/:id/edit',catchAsync(async(req,res)=>{
    const camp=await Campground.findById(req.params.id)
    res.render('campgrounds/edit',{camp})
}));

//updating campground
router.put('/:id',validateCampground,catchAsync(async(req,res)=>{
    const {id}=req.params;
    const campground= await Campground.findByIdAndUpdate(id,{...req.body.campground})
    res.redirect(`/campgrounds/${campground.id}`)
}));


module.exports=router;