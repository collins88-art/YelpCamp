const mongoose=require('mongoose')
const Campground=require('../models/campground')
const cities= require('./cities')
const {places,descriptors,descriptions}=require('./seedHelpers')

mongoose.connect('mongodb://localhost:27017/yelp-camp')
    .then(() => console.log('Database connected'))
    .catch(err => console.log('Connection error:', err));

const sample=array => array[Math.floor(Math.random() * array.length)]

const seedDB= async()=>{
    await Campground.deleteMany({});

    for (let i=0; i<50; i++){
        const randIdx=Math.floor(Math.random() *1000);
        const price=Math.floor(Math.random()*20)+10;
        const camp= new Campground({
            author:'6b12a960a2faee4b487b064b',
            title:`${sample(descriptors)} ${sample(places)}`,
            image: `https://picsum.photos/400?random=${Math.random()}`,
            price,
            location:`${cities[randIdx].city},${cities[randIdx].state}`,
            description:`${sample(descriptions)}`
        })
        await camp.save();
    }
} 
seedDB().then(()=>{
    mongoose.connection.close()
});   