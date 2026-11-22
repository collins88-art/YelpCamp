const mongoose=require('mongoose')
const campground=require('../models/campground')
const cities= require('./cities')
const {places,descriptors}=require('./seedHelpers')

mongoose.connect('mongodb://localhost:27017/yelp-camp')
    .then(() => console.log('Database connected'))
    .catch(err => console.log('Connection error:', err));

const sample=array => array[Math.floor(Math.random() * array.length)]

const seedDB= async()=>{
    await campground.deleteMany({});

    for (let i=0; i<50; i++){
        const randIdx=Math.floor(Math.random() *1000)
        const camp= new campground({
            title:`${sample(descriptors)} ${sample(places)}`,
            location:`${cities[randIdx].city},${cities[randIdx].state}`
        })
        await camp.save();
    }
} 
seedDB().then(()=>{
    mongoose.connection.close()
});   