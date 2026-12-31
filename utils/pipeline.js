const { SORTS } = require('./search');

module.exports.RATING_STAGES=[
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


// one page of campgrounds with their average ratings, in the order asked for
module.exports.campgroundPagePipeline = ({ filter, sort, skip, limit }) => {
    const onePage = [{ $sort: SORTS[sort].order }, { $skip: skip }, { $limit: limit }];
    // sorting by rating needs every average first; any other sort only needs averages for this page
    if (sort === 'rating') {
        return [{ $match: filter }, ...module.exports.RATING_STAGES, ...onePage];
    }
    return [{ $match: filter }, ...onePage, ...module.exports.RATING_STAGES];
};