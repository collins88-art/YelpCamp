const Campground=require('./models/campground');
const Review=require('./models/reviews');
const { rateLimit,ipKeyGenerator } = require('express-rate-limit');

const {campgroundSchema,reviewSchema}=require('./schemas');
const ExpressError=require('./utils/ExpressError');

module.exports.isLoggedIn=(req,res,next)=>{
        if(!req.isAuthenticated()){
           req.session.returnTo = req.originalUrl;
           req.flash('error','You must login first')
          return  res.redirect('/login')
        }
        next();
}

module.exports.isAdmin=(req,res,next)=>{
    if(req.user.role !=='admin'){
        return next( new ExpressError("You don't have permission to see this page.",403))
    }
    next();
}


module.exports.storeReturnTo = (req, res, next) => {
    if (req.session.returnTo) {
        res.locals.returnTo = req.session.returnTo;
    }
    next();
}


module.exports.validateCampground=(req,res,next)=>{
   const {error}= campgroundSchema.validate(req.body);
    if(error){
        const msg=error.details.map(el => el.message).join(',')
        throw new ExpressError(msg,400)
    }else{
        next()
    }
}

module.exports.isAuthor=async(req,res,next)=>{
    const {id}=req.params;
    const findcampground=await Campground.findById(id);
    if(!findcampground.author.equals(req.user._id)){
        req.flash('error','You do not own this campground')
       return  res.redirect(`/campgrounds/${id}`)
    }
    next();
}

module.exports.isReviewAuthor=async(req,res,next)=>{
    const {id,reviewId}=req.params;
    const findreview=await Review.findById(reviewId);
    if(!findreview.author.equals(req.user._id)){
        req.flash('error','You do not have permission to delete')
       return  res.redirect(`/campgrounds/${id}`)
    }
    next();
}


module.exports.validateReview=(req,res,next)=>{
   const {error}= reviewSchema.validate(req.body);
    if(error){
        const msg=error.details.map(el => el.message).join(',')
        throw new ExpressError(msg,400)
    }else{
        next()
    }
}

// one address can fail 20 times in 15 minutes, whatever usernames it tries
module.exports.loginIpLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 20,
    skipSuccessfulRequests: true,
    requestWasSuccessful: (req) => Boolean(req.user),
    standardHeaders: 'draft-8',
    legacyHeaders: false,
    handler: (req, res) => {
        req.flash('error', 'Too many failed login attempts from this network. Please wait 15 minutes and try again.');
        res.redirect('/login');
    }
});

// one username on one address gets 5 wrong passwords, so others on the same laptop or Wi-Fi can still log in
module.exports.loginLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 5,
    skipSuccessfulRequests: true,
    requestWasSuccessful: (req) => Boolean(req.user),
    keyGenerator: (req) => {
        const username = String(req.body.username || '').trim().toLowerCase();
        return `${ipKeyGenerator(req.ip)}:${username}`;
    },
    standardHeaders: 'draft-8',
    legacyHeaders: false,
    handler: (req, res) => {
        req.flash('error', 'Too many failed login attempts for this account. Please wait 15 minutes and try again.');
        res.redirect('/login');
    }
});

module.exports.forgotPasswordLimiter=rateLimit({
    windowMs:60 *60 *1000,
    limit:3,
    standardHeaders:'draft-8',
    legacyHeaders:false,
      handler: (req, res) => {
        req.flash('error', 'Too many reset requests. Please try again in an hour.');
        res.redirect('/forgot-password');
    }
})