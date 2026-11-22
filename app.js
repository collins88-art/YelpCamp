const express= require('express');
const path = require('path');
const mongoose=require('mongoose')
const Campground=require('./models/campground');

mongoose.connect('mongodb://localhost:27017/yelp-camp')
    .then(() => console.log('Database connected'))
    .catch(err => console.log('Connection error:', err));

const app= express();

app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));


app.get('/', (req, res) => {
    res.render('home');
});
// index route
app.get('/campgrounds',async(req,res)=>{
    const campgrounds= await Campground.find({})
    res.render('campgrounds/index',{campgrounds})
})
// show or details route
app.get('/campgrounds/:id',async(req,res)=>{
    const {id}=req.params;
    const camp= await Campground.findById(id);
    res.render('campgrounds/show',{camp})
})



app.listen(3000, () => {
    console.log('Server is running on port 3000');
});