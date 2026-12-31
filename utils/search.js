const mongoose = require('mongoose');

// helpers that read and clean what visitors type in the search form
const escapeRegex = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const readText = (value) => (typeof value === 'string' ? value.trim().slice(0, 50) : '');

const readPrice = (value) => {
    if (typeof value !== 'string' || value.trim() === '') return null;
    const number = Number(value);
    return Number.isFinite(number) && number >= 0 ? number : null;
};

// the only sort orders we allow: a whitelist. Never sort by whatever the browser sends
const SORTS = {
    newest:    { label: 'Newest',             order: { _id: -1 } },
    rating:    { label: 'Best rated',         order: { avgRating: -1, reviewCount: -1, _id: -1 } },
    priceLow:  { label: 'Price: low to high', order: { price: 1, _id: -1 } },
    priceHigh: { label: 'Price: high to low', order: { price: -1, _id: -1 } }
};

const readSort = (value) => (typeof value === 'string' && Object.hasOwn(SORTS, value) ? value : 'newest');

// NEW: a page number of 1 or more; anything else means page 1
const readPage = (value) => {
    const page = parseInt(value, 10);
    return Number.isInteger(page) && page >= 1 ? page : 1;
};

// NEW: how many per page for the API. Capped, so nobody can ask for a million at once
const readLimit = (value, fallback = 20, max = 100) => {
    const limit = parseInt(value, 10);
    if (!Number.isInteger(limit) || limit < 1) return fallback;
    return Math.min(limit, max);
};

// NEW: reads the whole search from the query string and builds the MongoDB filter
const readSearch = (query) => {
    const q = readText(query.q);
    const sort = readSort(query.sort);
    let minPrice = readPrice(query.minPrice);
    let maxPrice = readPrice(query.maxPrice);
    // someone typed them the wrong way round, so swap them
    if (minPrice !== null && maxPrice !== null && minPrice > maxPrice) {
        [minPrice, maxPrice] = [maxPrice, minPrice];
    }

    const filter = {};
    if (q) {
        const pattern = new RegExp(escapeRegex(q), 'i');
        filter.$or = [{ title: pattern }, { location: pattern }];
    }
    if (minPrice !== null || maxPrice !== null) {
        const price = {};
        if (minPrice !== null) price.$gte = minPrice;
        if (maxPrice !== null) price.$lte = maxPrice;
        // our own checked numbers, so sanitizeFilter must let these operators through
        filter.price = mongoose.trusted(price);
    }

    return { q, sort, minPrice, maxPrice, filter };
};

module.exports = { escapeRegex, readText, readPrice, SORTS, readSort, readPage, readLimit, readSearch };