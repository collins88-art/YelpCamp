const request = require('supertest');
const mongoose = require('mongoose');
const { app, store } = require('../app');
const Campground = require('../models/campground');

const kumasi = { type: 'Point', coordinates: [-1.62, 6.69] };

beforeAll(async () => {
    await mongoose.connection.asPromise();
    // these tests delete every campground, so only ever run them on the test database
    if (mongoose.connection.name !== 'yelp-camp-test') {
        throw new Error(`Tests must run on yelp-camp-test, not ${mongoose.connection.name}`);
    }
    await Campground.deleteMany({});
    await Campground.create([
        { title: 'Lake Bosomtwe Camp', location: 'Ashanti, Ghana', price: 25, description: 'Crater lake', geometry: kumasi,
          images: [{ url: 'https://example.com/lake.jpg', filename: 'lake' }] },
        { title: 'Kakum Canopy Camp', location: 'Central, Ghana', price: 40, description: 'Rainforest', geometry: kumasi },
        { title: 'Mole Safari Camp', location: 'Savannah, Ghana', price: 15, description: 'Elephants', geometry: kumasi }
    ]);
});

afterAll(async () => {
    await mongoose.connection.close();
    await store.close();
});

describe('GET /api/campgrounds', () => {
    test('answers in JSON with the list and page information', async () => {
        const res = await request(app).get('/api/campgrounds');
        expect(res.status).toBe(200);
        expect(res.headers['content-type']).toMatch(/application\/json/);
        expect(res.body.data).toHaveLength(3);
        expect(res.body.total).toBe(3);
        expect(res.body.nextPage).toBeNull();
    });

    test('sends only the promised fields, nothing private', async () => {
        const res = await request(app).get('/api/campgrounds');
        const fields = Object.keys(res.body.data[0]).sort();
        expect(fields).toEqual([
            'avgRating', 'coordinates', 'description', 'id', 'images',
            'location', 'price', 'reviewCount', 'title'
        ]);
    });

    test('splits the list into pages', async () => {
        const res = await request(app).get('/api/campgrounds?limit=2');
        expect(res.body.data).toHaveLength(2);
        expect(res.body.totalPages).toBe(2);
        expect(res.body.nextPage).toBe(2);
    });

    test('never sends more than 100 per page', async () => {
        const res = await request(app).get('/api/campgrounds?limit=5000');
        expect(res.body.limit).toBe(100);
    });

    test('searches by title', async () => {
        const res = await request(app).get('/api/campgrounds?q=kakum');
        expect(res.body.data).toHaveLength(1);
        expect(res.body.data[0].title).toBe('Kakum Canopy Camp');
    });

    test('sorts by price, cheapest first', async () => {
        const res = await request(app).get('/api/campgrounds?sort=priceLow');
        const prices = res.body.data.map((camp) => camp.price);
        expect(prices).toEqual([15, 25, 40]);
    });
});

describe('GET /api/campgrounds/:id', () => {
    test('a made-up ID gets a JSON 404', async () => {
        const res = await request(app).get('/api/campgrounds/abc');
        expect(res.status).toBe(404);
        expect(res.body).toEqual({ error: 'Campground not found' });
    });
});

describe('unknown API addresses', () => {
    test('get a JSON 404, not the HTML page', async () => {
        const res = await request(app).get('/api/banana');
        expect(res.status).toBe(404);
        expect(res.body).toEqual({ error: 'Not found' });
    });
});