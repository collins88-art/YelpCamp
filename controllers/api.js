const mongoose = require('mongoose');
const Campground = require('../models/campground');
const { readSearch, readPage, readLimit } = require('../utils/search');
const { campgroundPagePipeline } = require('../utils/pipeline');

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

module.exports.listCampgrounds = async (req, res) => {
    const { q, sort, minPrice, maxPrice, filter } = readSearch(req.query);
    const limit = readLimit(req.query.limit);
    let page = readPage(req.query.page);

    const total = await Campground.countDocuments(filter);
    const totalPages = Math.max(1, Math.ceil(total / limit));
    if (page > totalPages) page = totalPages;
    const skip = (page - 1) * limit;

    const campgrounds = await Campground.aggregate(
        campgroundPagePipeline({ filter, sort, skip, limit })
    );

    res.json({
        data: campgrounds.map((camp) => ({
            ...campgroundToJson(camp),
            avgRating: camp.avgRating,
            reviewCount: camp.reviewCount
        })),
        page,
        totalPages,
        total,
        limit,
        // null on the last page, so a program knows when to stop
        nextPage: page < totalPages ? page + 1 : null,
        search: { q, minPrice, maxPrice, sort }
    });
};