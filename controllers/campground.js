const Campground=require('../models/campground');
const mongoose= require('mongoose')
const maptilerClient = require('@maptiler/client')
maptilerClient.config.apiKey = process.env.MAPTILER_KEY
const {cloudinary}=require('../cloudinary');
//controllers
//index page

// Our functions to protect user input
const escapeRegex=(text)=> text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
// Reading and  Validating the search text 
const readText= (value) => (typeof value === 'string'? value.trim().slice(0,50):'')
// Reading and validating price
const readPrice=(value)=>{
    if(typeof value !== 'string' || value.trim()==='') return null
    const number=Number(value)
    return Number.isFinite(number) && number >=0 ? number: null
}
// the only sort orders we allow: a whitelist. Never sort by whatever the browser sends
const SORTS = {
    newest:    { label: 'Newest',             order: { _id: -1 } },
    rating:    { label: 'Best rated',         order: { avgRating: -1, reviewCount: -1, _id: -1 } },
    priceLow:  { label: 'Price: low to high', order: { price: 1, _id: -1 } },
    priceHigh: { label: 'Price: high to low', order: { price: -1, _id: -1 } }
};
const readSort=(value) => typeof value ==='string'&& Object.hasOwn(SORTS,value) ? value :'newest'

const RATING_STAGES=[
    {
        $lookup:{
            from:'reviews',    // the collection to join
            localField:'reviews', // the list of review IDs on each campground
            foreignField:'_id', // match them to each review's _id
            as:'reviewDocs'       // put the found reviews in a new list called reviewDocs
        }
    },
      {
        $addFields: {
            avgRating: { $avg: '$reviewDocs.rating' },  // average of all the ratings
            reviewCount: { $size: '$reviewDocs' }        // how many reviews were found
        }
    },
    { $project: { reviewDocs: 0 } }   // drop the full reviews: the cards only need the numbers
];

const PER_PAGE=20
module.exports.index=async(req,res)=>{
    // let's read and clean what the vistors search for
    const q= readText(req.query.q)
    // reading the sort value
    const sort=readSort(req.query.sort);
    let minPrice=readPrice(req.query.minPrice)
    let maxPrice=readPrice(req.query.maxPrice)
    // checking if minPrice > maxPrice  then we swapped them
    if(minPrice!==null && maxPrice !== null && minPrice > maxPrice){
        [minPrice,maxPrice]=[maxPrice,minPrice]
    }

    // turning search  queries or items into mongo conditions
    const filter ={}
    if(q){
        const pattern = new RegExp(escapeRegex(q),'i');
        filter.$or=[{title:pattern},{location:pattern}]
    }
    if(minPrice !== null || maxPrice !== null){
        const price={}
        if(minPrice !==null)price.$gte=minPrice
        if(maxPrice !==null)price.$lte=maxPrice
        //our own checked numbers, so tell sanitizeFilter to let these operators through 
        filter.price=mongoose.trusted(price);
    }
    //read and cleaning the page number from req.query.page
    let page =parseInt(req.query.page,10)
    if(!Number.isInteger(page) || page < 1) page=1
    //count and workout pages
    //counting the total campground that only matches
    const  total=  await Campground.countDocuments(filter);
    const totalPages = Math.max(1,Math.ceil(total / PER_PAGE))
    //controlling outbound pages
    if(page > totalPages)page=totalPages
    // counting how many campgrounds to skip a page to next page
    const skip =(page -1) * PER_PAGE
    // sorting the newest campgrounds  first on a page . the list for a page
    // const campgrounds= await Campground.find(filter) // one page for the matching campgrounds
    //                         .sort({_id:-1}).
    //                         skip(skip)
    //                         .limit(PER_PAGE)
    const order=SORTS[sort].order;
    const pipeline= [{$match:filter}]
    if (sort === 'rating') {
        // need every average BEFORE sorting by it
        pipeline.push(...RATING_STAGES, { $sort: order }, { $skip: skip }, { $limit: PER_PAGE });
    } else {
        // sort and take one page first, then work out averages for just those 20
        pipeline.push({ $sort: order }, { $skip: skip }, { $limit: PER_PAGE }, ...RATING_STAGES);
    }
    const campgrounds= await Campground.aggregate(pipeline)
    //  The full campgrounds for the map. Now showing only the matching campgrounds on the map
    const mapCampgrounds= await Campground.find(filter).select('geometry title description');
      // NEW: page links that keep the search, e.g. /campgrounds?q=texas&page=2
    const searchParams = new URLSearchParams();
    if (q) searchParams.set('q', q);
    if (minPrice !== null) searchParams.set('minPrice', minPrice);
    if (maxPrice !== null) searchParams.set('maxPrice', maxPrice);
    if(sort !=='newest') searchParams.set('sort',sort);
    const pageUrl = (n) => {
            const params = new URLSearchParams(searchParams);
            params.set('page', n);
            return `/campgrounds?${params}`;
    };
    res.render('campgrounds/index',
        {
        campgrounds,
        mapCampgrounds,
        page,
        totalPages,
        total,
        pageUrl,
        sorts:SORTS,
        search: { q, minPrice, maxPrice,sort },
        isSearching: Boolean(q || minPrice !== null || maxPrice !== null),
        maptilerKey: process.env.MAPTILER_KEY
    })
};
//renderNewForm
module.exports.renderNewForm=(req,res)=>{
    res.render('campgrounds/new')
};
// createCampground
module.exports.createCampground=async(req,res)=>{
    const geoData = await maptilerClient.geocoding.forward(
        req.body.campground.location,
         { limit: 1 }
        ) 
    const campground= new Campground(req.body.campground)
     campground.geometry= geoData.features[0].geometry; 
   campground.images= req.files.map(f => ({url:f.path, filename:f.filename}))  
    //assigning it to the author
    campground.author=req.user._id
    await campground.save();
    req.flash('success','Successfuly made new campground')
    res.redirect(`/campgrounds/${campground._id}`)
};
//showCampground
module.exports.showCampground=async(req,res)=>{
    const camp= await Campground.findById(req.params.id)
    .populate(
        {path:'reviews', //populate all the reviews on campground
        populate:{path:'author'}    // populate the authors for each review
    })
    .populate('author'); // populate the author for each campground
    if(!camp){
        req.flash('error','Campground not found')
        return res.redirect('/campgrounds')
    }
    // iterating through reviews and taking only the rating
    const ratings=camp.reviews.map((review)=>review.rating)
    const reviewCount=ratings.length 
    const avgRating= reviewCount ? ratings.reduce((total,rating) => total + rating,0)/reviewCount : null;
    res.render('campgrounds/show', 
        { 
            camp,
            avgRating,
            reviewCount, 
            maptilerKey: process.env.MAPTILER_KEY 
        })
}
//renderEditForm
module.exports.renderEditForm=async(req,res)=>{
    const camp=await Campground.findById(req.params.id)
     if(!camp){
        req.flash('error','Campground not found')
        return res.redirect('/campgrounds')
    }
    res.render('campgrounds/edit',{camp})
}
//updateCampground
module.exports.updateCampground=async(req,res)=>{
    const {id}=req.params;
    const campground= await Campground.findByIdAndUpdate(id,{...req.body.campground})
    const imgs=req.files.map(f => ({url:f.path, filename:f.filename}))
    campground.images.push(...imgs);
    await campground.save();
    if(req.body.deleteImages){
        for(let filename of req.body.deleteImages){
             await cloudinary.uploader.destroy(filename)
        }
      await campground.updateOne({$pull:{images:{filename:{$in:req.body.deleteImages}}}})
    }
    req.flash('success','Updated campground successfuly')
    res.redirect(`/campgrounds/${campground.id}`)
}
//delete campground
module.exports.deleteCampground=async(req,res)=>{
    const {id}=req.params;
    const campground= await Campground.findByIdAndDelete(id)
    req.flash('success','Deleted campground successfully')
    res.redirect('/campgrounds')
}