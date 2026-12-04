const express= require('express');
const path = require('path');
const mongoose=require('mongoose')
const methodOverride=require('method-override')
const ejsMate = require('ejs-mate');
const session =require('express-session');
const flash =require('connect-flash');
const passport=require('passport');
const LocalStrategy=require('passport-local')


const catchAsync=require('./utils/catchAsync');
const ExpressError=require('./utils/ExpressError');
const Campground=require('./models/campground');
const {campgroundSchema,reviewSchema}=require('./schemas');
const Review=require('./models/reviews');
const User=require('./models/user')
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

//session configuration
const sessionConfig ={
    secret:'thiswilbechangelaterdonotcopy',
    resave:false,
    saveUninitialized:true,
    cookie:{
        httpOnly:true,
        expires:Date.now() + 1000 *60 *60 *24*7,
        maxAge:1000 *60 *60 *24*7
    }
};

app.use(session(sessionConfig));
app.use(flash());

app.use(passport.initialize());
app.use(passport.session());
passport.use(new LocalStrategy(User.authenticate()));

passport.serializeUser(User.serializeUser());
passport.deserializeUser(User.deserializeUser());


//flash middleware
app.use((req,res,next)=>{
    res.locals.success=req.flash('success');
    res.locals.error=req.flash('error');
    next();
})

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
     req.flash('success','Review created successfuly!!')
     res.redirect(`/campgrounds/${campground._id}`);

}));



app.delete('/campgrounds/:id/reviews/:reviewId',catchAsync(async(req,res)=>{
        const {id,reviewId}=req.params;
        await Campground.findByIdAndUpdate(id,{$pull:{reviews:reviewId}});
        await Review.findByIdAndDelete(reviewId) 
        req.flash('success','Deleted review successfully')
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