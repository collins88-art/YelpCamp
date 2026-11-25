const express= require('express');
const path = require('path');
const mongoose=require('mongoose')
const methodOverride=require('method-override')
const ejsMate = require('ejs-mate')
const Campground=require('./models/campground');

mongoose.connect('mongodb://localhost:27017/yelp-camp')
    .then(() => console.log('Database connected'))
    .catch(err => console.log('Connection error:', err));

const app= express();

app.engine('ejs',ejsMate)
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));
app.use(express.urlencoded({ extended: true }));

app.use(methodOverride('_method'));


app.get('/', (req, res) => {
    res.render('home');
});
// index route
app.get('/campgrounds',async(req,res)=>{
    const campgrounds= await Campground.find({})
    res.render('campgrounds/index',{campgrounds})
})

//creating new campground
app.get('/campgrounds/new',(req,res)=>{
    res.render('campgrounds/new')
})

//saving it to our database
app.post('/campgrounds',async(req,res)=>{
    const campground= new Campground(req.body.campground)
    await campground.save();
    res.redirect(`/campgrounds/${campground._id}`)
})

// show or details route
app.get('/campgrounds/:id',async(req,res)=>{
    const camp= await Campground.findById(req.params.id);
    res.render('campgrounds/show',{camp})
})

app.get('/campgrounds/:id/edit',async(req,res)=>{
    const camp=await Campground.findById(req.params.id)
    res.render('campgrounds/edit',{camp})
})

//updating campground
app.put('/campgrounds/:id',async(req,res)=>{
    const {id}=req.params;
    const campground= await Campground.findByIdAndUpdate(id,{...req.body.campground})
    res.redirect(`/campgrounds/${campground.id}`)
})


app.delete('/campgrounds/:id',async(req,res)=>{
    const {id}=req.params;
    const campground= await Campground.findByIdAndDelete(id)
    res.redirect('/campgrounds')
})

app.listen(3000, () => {
    console.log('Server is running on port 3000');
});