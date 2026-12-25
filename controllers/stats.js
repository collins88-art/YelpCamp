const Campground = require('../models/campground');
const Review = require('../models/reviews');
const { RATING_STAGES } = require('../utils/pipeline');

//The big numbers
const CAMPGROUND_TOTALS=[
    {
        $group:{
            _id:null,
            count:{$sum:1},
            avgPrice:{$avg:'$price'},
            minPrice:{$min:'$minPrice'},
            maxPrice:{$max:'maxPrice'}
        }
    }
];
const REVIEW_TOTALS=[
    {
        $group:{
            _id:null,
            count:{$sum:1},
            avgRating:{$avg:'$rating'}
        }
    }
]

// GROUPING BY STATE OR COUNTRY
const BY_STATE = [
    { $project: { parts: { $split: ['$location', ','] } } },
    { $project: { region: { $trim: { input: { $arrayElemAt: ['$parts', -1] } } } } },
    { $group: { _id: '$region', count: { $sum: 1 } } },
    { $sort: { count: -1, _id: 1 } },
    { $limit: 10 }
];

// GROUPING BY PRICE RANGES
// 3. How are they priced? Count campgrounds in each price range
const PRICE_BOUNDARIES= [0, 10, 15, 20, 25, 30, 50]
const PRICE_RANGES = [
    {
        $bucket: {
            groupBy: '$price',                 
            boundaries: PRICE_BOUNDARIES ,   
            default: 'over50',              
            output: { count: { $sum: 1 } }     
        }
    }
];
const PRICE_BASKETS = [
    ...PRICE_BOUNDARIES.slice(0, -1).map((low, i) => ({
        key: low,
        label: `$${low}–${PRICE_BOUNDARIES[i + 1]}`
    })),
    { key: 'over50', label: '$50+' }
]
// 4. Which are the best? Reuse the rating stages, then take the top 5
const TOP_RATED = [
    ...RATING_STAGES,
    { $match: { reviewCount: { $gt: 0 } } },
    { $sort: { avgRating: -1, reviewCount: -1, _id: 1 } },
    { $limit: 5 },
    { $project: { title: 1, location: 1, avgRating: 1, reviewCount: 1 } }
];

module.exports.showDashboard = async (req, res) => {
    // run all five pipelines at the same time, and wait for all of them
    const [campTotals, reviewTotals, byState, priceRanges, topRated] = await Promise.all([
        Campground.aggregate(CAMPGROUND_TOTALS),
        Review.aggregate(REVIEW_TOTALS),
        Campground.aggregate(BY_STATE),
        Campground.aggregate(PRICE_RANGES),
        Campground.aggregate(TOP_RATED)
    ])
    // taking the totals of campground and reviews from the list if is empty set the default to zero
    const camps=campTotals[0] ?? {count:0, avgPrice:null}
    const reviews=reviewTotals[0] ?? {count:0, avgRating:null}
    // state: getting the list of labels and it's figures for the chart
    const states={
        labels:byState.map((row) => row._id || 'Unknown'),
        counts:byState.map((row)=>row.count)
    }
     // prices: $bucket leaves out empty baskets, so fill those in with 0
    const countByBasket = new Map(priceRanges.map((bucket)=> [bucket._id,bucket.count]));
    const prices = { 
        labels: PRICE_BASKETS.map((basket) => basket.label),
        counts: PRICE_BASKETS.map((basket) => countByBasket.get(basket.key) ?? 0)
    }
        res.render('stats/index', {
        kpis: {
            campgrounds: camps.count,
            reviews: reviews.count,
            avgPrice: camps.avgPrice,
            avgRating: reviews.avgRating
        },
        topRated,
        chartData: { states, prices }
    });
};
