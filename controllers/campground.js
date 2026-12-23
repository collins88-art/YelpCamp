const Campground=require('../models/campground');
const maptilerClient = require('@maptiler/client')
maptilerClient.config.apiKey = process.env.MAPTILER_KEY
const {cloudinary}=require('../cloudinary');
//controllers
//index page

const PER_PAGE=20
module.exports.index=async(req,res)=>{
    //read and cleaning the page number from req.query.page
    let page =parseInt(req.query.page,10)
    if(!Number.isInteger(page) || page < 1) page=1
    //count and workout pages
    const  total=  await Campground.countDocuments();
    const totalPages = Math.max(1,Math.ceil(total / PER_PAGE))
    //controlling outbound pages
    if(page > totalPages)page=totalPages
    // counting how many campgrounds to skip a page to next page
    const skip =(page -1) * PER_PAGE
    // sorting the newest campgrounds  first on a page . the list for a page
    const campgrounds= await Campground.find({})
                            .sort({_id:-1}).
                            skip(skip)
                            .limit(PER_PAGE)
    //  The full campgrounds for the map
    const mapCampgrounds= await Campground.find({}).select('geometry title description');
    res.render('campgrounds/index',
        {campgrounds,
        mapCampgrounds,
        page,
        totalPages,
        total,
        maptilerKey:process.env.MAPTILER_KEY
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
    res.render('campgrounds/show', { camp, maptilerKey: process.env.MAPTILER_KEY })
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