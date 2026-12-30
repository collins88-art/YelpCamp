// runs before any test file, so app.js connects to a throwaway test database
process.env.DB_URL = 'mongodb://localhost:27017/yelp-camp-test';
// never send real emails from tests: without a key, emails are printed instead
process.env.BREVO_API_KEY = '';