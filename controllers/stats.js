const Campground = require('../models/campground');
const Review = require('../models/reviews');
const { RATING_STAGES } = require('../utils/pipeline');

//The big numbers
const CAMPGROUNDS_TOTALS=[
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
const PRICE_RANGES = [
    {
        $bucket: {
            groupBy: '$price',                 
            boundaries: [0, 10, 15, 20, 25, 30, 50],   
            default: 'over50',              
            output: { count: { $sum: 1 } }     
        }
    }
];

// 4. Which are the best? Reuse the rating stages, then take the top 5
const TOP_RATED = [
    ...RATING_STAGES,
    { $match: { reviewCount: { $gt: 0 } } },
    { $sort: { avgRating: -1, reviewCount: -1, _id: 1 } },
    { $limit: 5 },
    { $project: { title: 1, location: 1, avgRating: 1, reviewCount: 1 } }
];

module.exports = { CAMPGROUND_TOTALS, REVIEW_TOTALS, BY_STATE, PRICE_RANGES, TOP_RATED };