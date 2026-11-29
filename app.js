const express= require('express');
const path = require('path');
const mongoose=require('mongoose')
const methodOverride=require('method-override')
const ejsMate = require('ejs-mate');
const catchAsync=require('./utils/catchAsync');
const ExpressError=require('./utils/ExpressError');
const Campground=require('./models/campground');
const {campgroundSchema,reviewSchema}=require('./schemas');
const Review=require('./models/reviews');
const campgroundRouter=require('./routes/campground');

mongoose.connect('mongodb://localhost:27017/yelp-camp')
    .then(() => console.log('Database connected'))
    .catch(err => console.log('Connection error:', err));

const app= express();

app.engine('ejs',ejsMate)
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));
app.use(express.urlencoded({ extended: true }));

app.use(methodOverride('_method'));
app.use(express.static(path.join(__dirname, 'public')));


const validateReview=(req,res,next)=>{
   const {error}= reviewSchema.validate(req.body);
    if(error){
        const msg=error.details.map(el => el.message).join(',')
        throw new ExpressError(msg,400)
    }else{
        next()
    }
}

app.use('/campgrounds',campgroundRouter);

app.get('/', (req, res) => {
    res.render('home');
});

app.post('/campgrounds/:id/reviews',validateReview,catchAsync(async(req,res)=>{
     const campground=await Campground.findById(req.params.id)
     const review=new Review(req.body.review)
     campground.reviews.push(review)
     await campground.save();
     await review.save();
     res.redirect(`/campgrounds/${campground._id}`);

}));


app.delete('/campgrounds/:id',catchAsync(async(req,res)=>{
    const {id}=req.params;
    const campground= await Campground.findByIdAndDelete(id)
    res.redirect('/campgrounds')
}));

app.delete('/campgrounds/:id/reviews/:reviewId',catchAsync(async(req,res)=>{
        const {id,reviewId}=req.params;
        await Campground.findByIdAndUpdate(id,{$pull:{reviews:reviewId}});
        await Review.findByIdAndDelete(reviewId) 
        res.redirect(`/campgrounds/${id}`)
}));
app.all(/(.*)/,(req,res,next)=>{
    next(new ExpressError('Page Not Found',404))
})
// error handler
app.use((err,req,res,next)=>{
    const {statusCode=500}=err
    if(!err.message) err.message='Something went wrong'
    res.status(statusCode).render('error',{err});
});
app.listen(3000, () => {
    console.log('Server is running on port 3000');
});