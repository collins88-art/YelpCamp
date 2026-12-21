const mongoose =require('mongoose');
const Review=require('./reviews');
const { coordinates } = require('@maptiler/client');
const Schema=mongoose.Schema

const imageSchema= new Schema(
          {
                url:String,
                filename:String
            }
        );

 imageSchema.virtual('thumbnail').get(function (){
   return this.url.replace('upload','upload/w_300');
   
 })       

const opts = { toJSON: { virtuals: true } };

const campgroundSchema= new Schema(
    {
        title: String,
        images:[imageSchema],
        geometry:{
            type:{
                type: String,
                enum:['Point'],
                required:true
            },
            coordinates:{
                type:[Number],
                required:true
            }
        },
        price:Number,
        description:String,
        location: String,
        author:{
            type:Schema.Types.ObjectId,
            ref:'User'
        },
        reviews:[
            {
                type:Schema.Types.ObjectId, 
                ref:'Review'
            }
        ]
    },
    opts
)

campgroundSchema.virtual('properties').get(function () {
    return {
        id: this.id,
        title: this.title,
        description: this.description.substring(0, 40) + '...'
    };
});

//Middleware to delete all campground related reviews
campgroundSchema.post('findOneAndDelete',async (doc)=>{
    if(doc){
        await Review.deleteMany({  _id:{$in:doc.reviews}})
    }
})

module.exports =mongoose.model('Campground',campgroundSchema);

