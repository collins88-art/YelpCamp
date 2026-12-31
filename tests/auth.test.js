const request = require('supertest');
const mongoose = require('mongoose');
const { app, store } = require('../app');
const User = require('../models/user');

const PASSWORD = 'test-password-123';

// a "browser" that logs in and keeps its cookie for the next requests
const loginAs = async (username, password = PASSWORD) => {
    const agent = request.agent(app);
    await agent.post('/login').type('form').send({ username, password });
    return agent;
};

beforeAll(async () => {
    await mongoose.connection.asPromise();
    // these tests delete every user, so only ever run them on the test database
    if (mongoose.connection.name !== 'yelp-camp-test') {
        throw new Error(`Tests must run on yelp-camp-test, not ${mongoose.connection.name}`);
    }
    await User.deleteMany({});
    await User.register(new User({ username: 'kwame', email: 'kwame@test.com' }), PASSWORD);
    await User.register(new User({ username: 'esi', email: 'esi@test.com', role: 'admin' }), PASSWORD);
    await User.register(new User({ username: 'kofi', email: 'kofi@test.com' }), PASSWORD);
});

afterAll(async () => {
    await mongoose.connection.close();
    await store.close();
});

describe('logging in', () => {
    test('the right password goes to the campgrounds page', async () => {
        const res = await request(app).post('/login').type('form')
            .send({ username: 'kwame', password: PASSWORD });
        expect(res.status).toBe(302);
        expect(res.headers.location).toBe('/campgrounds');
    });

    test('a wrong password goes back to the login page', async () => {
        const res = await request(app).post('/login').type('form')
            .send({ username: 'kwame', password: 'not-my-password' });
        expect(res.status).toBe(302);
        expect(res.headers.location).toBe('/login');
    });
});

describe('stats dashboard is for admins only', () => {
    test('a normal user gets 403', async () => {
        const kwame = await loginAs('kwame');
        const res = await kwame.get('/stats');
        expect(res.status).toBe(403);
        expect(res.text).toContain('permission to see this page');
    });

    test('an admin sees the dashboard', async () => {
        const esi = await loginAs('esi');
        const res = await esi.get('/stats');
        expect(res.status).toBe(200);
        expect(res.text).toContain('YelpCamp stats');
    });
});

describe('registering', () => {
    test('a role sent with the form is ignored, so nobody can make themselves admin', async () => {
        await request(app).post('/register').type('form')
            .send({ username: 'yaw', email: 'yaw@test.com', password: PASSWORD, role: 'admin' });
        const yaw = await User.findOne({ username: 'yaw' });
        expect(yaw.role).toBe('user');
    });
});

describe('login rate limit', () => {
    test('after 5 wrong passwords, even the right one is blocked for that account', async () => {
        const browser = request.agent(app);
        for (let i = 0; i < 5; i++) {
            await browser.post('/login').type('form').send({ username: 'kofi', password: 'wrong' });
        }
        const blocked = await browser.post('/login').type('form')
            .send({ username: 'kofi', password: PASSWORD });
        expect(blocked.headers.location).toBe('/login');

        const page = await browser.get('/login');
        expect(page.text).toContain('Too many failed login attempts for this account');
    });

    test('another person on the same laptop can still log in', async () => {
        const res = await request(app).post('/login').type('form')
            .send({ username: 'kwame', password: PASSWORD });
        expect(res.headers.location).toBe('/campgrounds');
    });
});