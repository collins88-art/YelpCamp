const mongoose = require('mongoose');
const Campground = require('../models/campground');

// only the fields outside programs need, chosen one by one
const campgroundToJson = (camp) => ({
    id: camp._id,
    title: camp.title,
    location: camp.location,
    price: camp.price,
    description: camp.description,
    images: camp.images.map((image) => image.url),
    coordinates: camp.geometry?.coordinates ?? null
});

module.exports.showCampground = async (req, res) => {
    const { id } = req.params;
    // "abc" can't be a campground ID, so answer 404 instead of letting Mongoose crash
    if (!mongoose.isValidObjectId(id)) {
        return res.status(404).json({ error: 'Campground not found' });
    }

    const camp = await Campground.findById(id);
    if (!camp) {
        return res.status(404).json({ error: 'Campground not found' });
    }

    res.json({ data: campgroundToJson(camp) });
};