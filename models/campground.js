const mongoose =require('mongoose');
// schema
const Schema=mongoose.Schema

const campgroundSchema= new Schema(
    {
        title: String,
        price:Number,
        description:String,
        location: String
    }
)

module.exports =mongoose.model('campground',campgroundSchema);

