const express= require('express');
const path = require('path');
const mongoose=require('mongoose')
const campground=require('./models/campground')

mongoose.connect('mongodb://localhost:27017/yelp-camp')
    .then(() => console.log('Database connected'))
    .catch(err => console.log('Connection error:', err));

const app= express();

app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));


app.get('/', (req, res) => {
    res.render('home');
});
app.get('/makecamp',async (req, res) => {
    const camp=  new campground({
      title:'My Backyard',
      price:250,
      description:'Cheap camping'  
    })
   await camp.save()
   res.send(camp) 
});



app.listen(3000, () => {
    console.log('Server is running on port 3000');
});