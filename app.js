if(process.env.NODE_ENV !== 'production'){
    require('dotenv').config({quiet:true});
}


const express= require('express');
const path = require('path');
const mongoose=require('mongoose')
const methodOverride=require('method-override')
const ejsMate = require('ejs-mate');
const session =require('express-session');
const flash =require('connect-flash');
const passport=require('passport');
const LocalStrategy=require('passport-local');
const ExpressError=require('./utils/ExpressError');
const catchAsync=require('./utils/catchAsync');        
const sanitize = require('./utils/sanitizer');   
const helmet = require('helmet');
const { MongoStore } = require('connect-mongo');


const User=require('./models/user');
const Campground=require('./models/campground');   


const campgroundRoutes=require('./routes/campground');
const reviewRoutes=require('./routes/review')
const UsersRoutes=require('./routes/user');
const statsRoutes = require('./routes/stats');
const apiRoutes = require('./routes/api');

mongoose.set('sanitizeFilter',true);

const dbUrl=process.env.DB_URL ||'mongodb://localhost:27017/yelp-camp';
mongoose.connect(dbUrl)
    .then(() => console.log('Database connected'))
    .catch(err => console.log('Connection error:', err));

const app= express();

// the guest list: where the browser may load things from
const scriptSrcUrls = [
    'https://cdn.jsdelivr.net/',   // Bootstrap
    'https://cdn.maptiler.com/'    // MapTiler SDK
];
const styleSrcUrls = [
    'https://cdn.jsdelivr.net/',
    'https://cdn.maptiler.com/'
];
const connectSrcUrls = [
    'https://api.maptiler.com/',   // map tiles, styles, geocoding
    'https://cdn.maptiler.com/',
    'https://cdn.jsdelivr.net/'    // Bootstrap's source maps (only DevTools asks for them)
];

app.use(helmet({
    contentSecurityPolicy: {
        directives: {
            defaultSrc: ["'self'"],
            scriptSrc: ["'self'", ...scriptSrcUrls],
            styleSrc: ["'self'", "'unsafe-inline'", ...styleSrcUrls],
            connectSrc: ["'self'", ...connectSrcUrls],
            workerSrc: ["'self'", 'blob:', 'https://cdn.maptiler.com/maptiler-sdk-js/'],   // the map's background worker
            childSrc: ['blob:'],
            imgSrc: [
                "'self'",
                'blob:',
                'data:',
                'https://res.cloudinary.com/ceug1rus/',   // only YOUR Cloudinary photos
                'https://api.maptiler.com/'
            ],
            fontSrc: ["'self'", 'https://cdn.jsdelivr.net/', 'https://cdn.maptiler.com/'],   // MapTiler's own font
            objectSrc: ["'none'"]
        }
    }
}));

app.engine('ejs',ejsMate)
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

// defaults for every page. An early error (e.g. a form that's too big) can reach the error page
// before the flash middleware below sets the real values, and the navbar would crash without these
app.locals.currentUser=null;
app.locals.currentPath='';
app.locals.success=[];
app.locals.error=[];

app.use(express.urlencoded({ extended: true }));
app.use(sanitize);
app.use(methodOverride('_method'));
app.use(express.static(path.join(__dirname, 'public')));

//session configuration
const secret = process.env.SESSION_SECRET || 'dev-only-secret-change-me';

// keep sessions in MongoDB so logins survive app restarts
const store = MongoStore.create({
    mongoUrl: dbUrl,
    touchAfter: 24 * 60 * 60    // re-save an unchanged session at most once a day (seconds)
});

store.on('error', (err) => console.log('Session store error:', err));

const sessionConfig = {
    store,
    name: 'yc_session',
    secret,
    resave: false,
    saveUninitialized: true,
    cookie: {
        httpOnly: true,
        sameSite: 'lax',  // other sites can't use it to act as the visitor
        secure: process.env.NODE_ENV === 'production',   // HTTPS only on the live site,        
        maxAge: 1000 * 60 * 60 * 24 * 7
    }
};

app.set('trust proxy', 1);   // Render sits in front of the app and handles HTTPS
app.use(session(sessionConfig));
app.use(flash());

app.use(passport.initialize());
app.use(passport.session());
passport.use(new LocalStrategy(User.authenticate()));

passport.serializeUser(User.serializeUser());
passport.deserializeUser(User.deserializeUser());


//flash middleware
app.use((req,res,next)=>{
    res.locals.currentUser=req.user;
    res.locals.currentPath=req.path; // lets the navbar highlight the current page
    res.locals.success=req.flash('success');
    res.locals.error=req.flash('error');
    next();
})

app.use('/',UsersRoutes)
app.use('/campgrounds',campgroundRoutes);
app.use('/campgrounds/:id/reviews',reviewRoutes)
app.use('/stats', statsRoutes);
app.use('/api',apiRoutes);


// NEW: count the campgrounds and send the number to the home page
app.get('/', catchAsync(async (req, res) => {
    const count = await Campground.countDocuments();
    res.render('home', { count });
}));


app.all(/(.*)/,(req,res,next)=>{
    next(new ExpressError('Page Not Found',404))
})
// error handler
app.use((err, req, res, next) => {
    const { statusCode = 500 } = err;
    if (!err.message) err.message = 'Something went wrong';
    if (statusCode >= 500) console.error(err); // visitors don't see the details, so print them here

    // programs can't read our HTML error page, so the API gets JSON
    if (req.originalUrl.startsWith('/api')) {
        const message = statusCode >= 500 ? 'Something went wrong on our side' : err.message;
        return res.status(statusCode).json({ error: message });
    }

    res.status(statusCode).render('error', { err });
});

if(require.main===module){
    const port = process.env.PORT || 3000;
    app.listen(port, () => {
    console.log(`Server is running on port ${port}`);
})
};

module.exports = { app, store };
