const express= require('express')
const router =express.Router();
const catchAsync=require('../utils/catchAsync');
const Campground=require('../models/campground');
const {isLoggedIn,validateCampground,isAuthor}=require('../middleware')


// index route
router.get('/',catchAsync(async(req,res)=>{
    const campgrounds= await Campground.find({})
    res.render('campgrounds/index',{campgrounds})
}));

//creating new campground
router.get('/new',isLoggedIn,(req,res)=>{
    res.render('campgrounds/new')
})

//saving it to our database
router.post('/',isLoggedIn,validateCampground,catchAsync(async(req,res)=>{
    const campground= new Campground(req.body.campground)
    //assigning it to the author
    campground.author=req.user_id
    await campground.save();
    req.flash('success','Successfuly made new campground')
    res.redirect(`/campgrounds/${campground._id}`)
}));

// show or details route
router.get('/:id',catchAsync(async(req,res)=>{
    const camp= await Campground.findById(req.params.id)
    .populate(
        {path:'reviews', //populate all the reviews on campground
        populate:{path:'author'}    // populate the authors for each review
    })
    .populate('author'); // populate the author for each campground
    if(!camp){
        req.flash('error','Campground not found')
        return res.redirect('/campgrounds')
    }
    res.render('campgrounds/show',{camp})
}));

router.get('/:id/edit',isLoggedIn,isAuthor,catchAsync(async(req,res)=>{
    const camp=await Campground.findById(req.params.id)
     if(!camp){
        req.flash('error','Campground not found')
        return res.redirect('/campgrounds')
    }
    res.render('campgrounds/edit',{camp})
}));

//updating campground
router.put('/:id',isLoggedIn,isAuthor,validateCampground,catchAsync(async(req,res)=>{
    const {id}=req.params;
    const campground= await Campground.findByIdAndUpdate(id,{...req.body.campground})
     req.flash('success','Updated campground successfuly')
    res.redirect(`/campgrounds/${campground.id}`)
}));

router.delete('/:id',isLoggedIn, isAuthor,catchAsync(async(req,res)=>{
    const {id}=req.params;
    const campground= await Campground.findByIdAndDelete(id)
    req.flash('success','Deleted campground successfully')
    res.redirect('/campgrounds')
}));

module.exports=router;