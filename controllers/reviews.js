const Campground=require('../models/campground');
const Review=require('../models/reviews');

//create new review
module.exports.createReview=async(req,res)=>{
      console.log(req.params) 
     const campground=await Campground.findById(req.params.id)
     const review=new Review(req.body.review)
     review.author=req.user._id;
     campground.reviews.push(review)
     await campground.save();
     await review.save();
     req.flash('success','Review created successfuly!!')
     res.redirect(`/campgrounds/${campground._id}`);

}
// Delete Review
module.exports.deleteReview=async(req,res)=>{
        const {id,reviewId}=req.params;
        await Campground.findByIdAndUpdate(id,{$pull:{reviews:reviewId}});
        await Review.findByIdAndDelete(reviewId) 
        req.flash('success','Deleted review successfully')
        res.redirect(`/campgrounds/${id}`)
}