const { campgroundSchema, reviewSchema } = require('../schemas');

// a campground that passes every rule. Each test changes one thing
const validCampground = () => ({
    campground: {
        title: 'Lake Bosomtwe Camp',
        location: 'Ashanti, Ghana',
        price: 25,
        description: 'Quiet tents by the crater lake.'
    }
});

describe('campgroundSchema', () => {
    test('accepts a normal campground', () => {
        const { error } = campgroundSchema.validate(validCampground());
        expect(error).toBeUndefined();
    });

    test('turns a price typed in the form into a number', () => {
        const data = validCampground();
        data.campground.price = '25';
        const { error, value } = campgroundSchema.validate(data);
        expect(error).toBeUndefined();
        expect(value.campground.price).toBe(25);
    });

    test('rejects a missing title', () => {
        const data = validCampground();
        delete data.campground.title;
        const { error } = campgroundSchema.validate(data);
        expect(error).toBeDefined();
        expect(error.details[0].message).toBe('"campground.title" is required');
    });

    test('rejects a negative price', () => {
        const data = validCampground();
        data.campground.price = -5;
        const { error } = campgroundSchema.validate(data);
        expect(error).toBeDefined();
    });

    test('rejects a script tag in the title', () => {
        const data = validCampground();
        data.campground.title = '<script>alert("hacked")</script>';
        const { error } = campgroundSchema.validate(data);
        expect(error).toBeDefined();
        expect(error.details[0].message).toBe('"campground.title" must not include HTML');
    });

    test('rejects HTML hidden in the description', () => {
        const data = validCampground();
        data.campground.description = 'Nice place <img src=x onerror="steal()">';
        const { error } = campgroundSchema.validate(data);
        expect(error).toBeDefined();
    });

    test('still allows normal symbols like & and apostrophes', () => {
        const data = validCampground();
        data.campground.title = "Kofi & Ama's Camp";
        const { error } = campgroundSchema.validate(data);
        expect(error).toBeUndefined();
    });

    test('rejects a form with no campground at all', () => {
        const { error } = campgroundSchema.validate({});
        expect(error).toBeDefined();
    });
});

describe('reviewSchema', () => {
    test('accepts ratings from 1 to 5', () => {
        for (const rating of [1, 3, 5]) {
            const { error } = reviewSchema.validate({ review: { rating, body: 'Great place' } });
            expect(error).toBeUndefined();
        }
    });

    test('rejects ratings outside 1 to 5', () => {
        for (const rating of [0, 6]) {
            const { error } = reviewSchema.validate({ review: { rating, body: 'Great place' } });
            expect(error).toBeDefined();
        }
    });

    test('rejects HTML in a review', () => {
        const { error } = reviewSchema.validate({ review: { rating: 4, body: '<b>Best</b> camp' } });
        expect(error).toBeDefined();
        expect(error.details[0].message).toBe('"review.body" must not include HTML');
    });
});