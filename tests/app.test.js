const request = require('supertest');
const mongoose = require('mongoose');
const { app, store } = require('../app');

// close the database connections when all tests are done, so Jest can finish
afterAll(async () => {
    await mongoose.connection.close();
    await store.close();
});

describe('public pages', () => {
    test('the home page loads', async () => {
        const res = await request(app).get('/');
        expect(res.status).toBe(200);
        expect(res.text).toContain('YelpCamp');
    });

    test('the campgrounds list loads', async () => {
        const res = await request(app).get('/campgrounds');
        expect(res.status).toBe(200);
    });

    test('an unknown page shows the 404 page', async () => {
        const res = await request(app).get('/no-such-page');
        expect(res.status).toBe(404);
        expect(res.text).toContain('Page not found');
    });
});

describe('pages that need a login', () => {
    test('stats sends visitors who are not logged in to the login page', async () => {
        const res = await request(app).get('/stats');
        expect(res.status).toBe(302);
        expect(res.headers.location).toBe('/login');
    });

    test('the new campground form sends visitors to the login page', async () => {
        const res = await request(app).get('/campgrounds/new');
        expect(res.status).toBe(302);
        expect(res.headers.location).toBe('/login');
    });
});