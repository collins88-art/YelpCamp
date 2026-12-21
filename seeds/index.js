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

    for (let i=0; i<500; i++){
        const randIdx=Math.floor(Math.random() *1000);
        const price=Math.floor(Math.random()*20)+10;
        const camp= new Campground({
            author:'6b12a960a2faee4b487b064b',
            title:`${sample(descriptors)} ${sample(places)}`,
              images: [
    {
      url: 'https://res.cloudinary.com/ceug1rus/image/upload/v1796502485/YelpCamp/fwqkurpaqcv9k1cnxoml.jpg',
      filename: 'YelpCamp/fwqkurpaqcv9k1cnxoml'
    },
    {
      url: 'https://res.cloudinary.com/ceug1rus/image/upload/v1796502485/YelpCamp/ot3adqy1hetaloeq1j0h.jpg',
      filename: 'YelpCamp/ot3adqy1hetaloeq1j0h'
    },
    {
      url: 'https://res.cloudinary.com/ceug1rus/image/upload/v1796502485/YelpCamp/mdgfqk4zydealmbg8qjc.jpg',
      filename: 'YelpCamp/mdgfqk4zydealmbg8qjc'
    }
               ],
            price,
            location:`${cities[randIdx].city},${cities[randIdx].state}`,
            geometry: {
                type: 'Point',
                  coordinates: [
                      cities[randIdx].longitude,
                      cities[randIdx].latitude
                ]
          },
            description:`${sample(descriptions)}`
        })
        await camp.save();
    }
} 
seedDB().then(()=>{
    mongoose.connection.close()
});   


