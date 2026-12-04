const express=require('express')
const router=express.Router();
const catchAsync=require('../utils/catchAsync');
const Campground=require('../models/campground');
const Review=require('../models/reviews');
const {validateReview,isLoggedIn,isReviewAuthor}=require('../middleware')




router.post('/',isLoggedIn,validateReview,catchAsync(async(req,res)=>{
     const campground=await Campground.findById(req.params.id)
     const review=new Review(req.body.review)
     review.author=req.user._id;
     campground.reviews.push(review)
     await campground.save();
     await review.save();
     req.flash('success','Review created successfuly!!')
     res.redirect(`/campgrounds/${campground._id}`);

}));



router.delete('/:reviewId',isLoggedIn,isReviewAuthor,catchAsync(async(req,res)=>{
        const {id,reviewId}=req.params;
        await Campground.findByIdAndUpdate(id,{$pull:{reviews:reviewId}});
        await Review.findByIdAndDelete(reviewId) 
        req.flash('success','Deleted review successfully')
        res.redirect(`/campgrounds/${id}`)
}));

module.exports=router;