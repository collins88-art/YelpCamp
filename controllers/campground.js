const Campground=require('../models/campground');
const { campgroundPagePipeline } = require('../utils/pipeline');
const { SORTS, readSearch, readPage } = require('../utils/search');

const maptilerClient = require('@maptiler/client')
maptilerClient.config.apiKey = process.env.MAPTILER_KEY
const {cloudinary}=require('../cloudinary');
//controllers
//index page

const PER_PAGE=20
module.exports.index = async (req, res) => {
    // read and clean the search, and turn it into a MongoDB filter
    const { q, sort, minPrice, maxPrice, filter } = readSearch(req.query);
    let page = readPage(req.query.page);

    // count only the matching campgrounds, and keep the page inside the real range
    const total = await Campground.countDocuments(filter);
    const totalPages = Math.max(1, Math.ceil(total / PER_PAGE));
    if (page > totalPages) page = totalPages;
    const skip = (page - 1) * PER_PAGE;

    const campgrounds = await Campground.aggregate(
        campgroundPagePipeline({ filter, sort, skip, limit: PER_PAGE })
    )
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