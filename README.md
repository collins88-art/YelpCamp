# YelpCamp

A full-stack campground review web application where users can browse campgrounds on a map, add their own with photos, and leave star-rated reviews.

**Live site:** [your-app-name.onrender.com](https://yelpcamp-6pbv.onrender.com/)
*(Hosted on Render's free plan, so the first visit after a quiet spell can take about a minute to wake up.)*

Built while following Colt Steele's *The Web Developer Bootcamp*, and extended beyond the course as I learn backend development with Node.js, Express and MongoDB.

## Features

- **User accounts**: register, log in and log out (Passport.js, local strategy), with logins stored in MongoDB so they survive server restarts
- **Campgrounds (CRUD)**: create, view, edit and delete campgrounds
- **Image uploads**: multiple photos per campground, stored on Cloudinary, with a preview before upload
- **Maps**: each campground's location is geocoded with MapTiler and shown on a map with a marker and popup
- **Cluster map**: all campgrounds on one map, grouped into clusters that split as you zoom in
- **Pagination**: the campground list loads 20 at a time, while the map still shows every campground using a lighter query
- **Reviews and ratings**: reviews with a required 1 to 5 star rating
- **Authorization**: only the author of a campground or review can edit or delete it
- **Validation**: client-side (Bootstrap) and server-side (Joi) validation
- **Responsive design**: a custom design system built on Bootstrap 5, for phones and laptops

## Security

- **Content Security Policy** with Helmet: scripts, images and connections load only from trusted sources, with no inline scripts
- **Mongo injection protection**: Mongoose `sanitizeFilter` plus custom middleware that removes `$` and `.` keys from user input
- **XSS protection**: a custom Joi rule rejects HTML in user text, EJS escapes output, and map data is passed as JSON rather than inline code
- **Session cookies**: `httpOnly`, `sameSite`, and `secure` in production, with a custom cookie name
- **Error handling**: visitors see friendly messages, while technical details stay in the server logs
- **Secrets** kept in environment variables, never in the code

## Tech Stack

| Layer | Technology |
|---|---|
| Backend | Node.js, Express 5 |
| Database | MongoDB Atlas, Mongoose |
| Authentication | Passport.js, passport-local-mongoose, express-session, connect-mongo |
| Views | EJS, ejs-mate, Bootstrap 5 |
| Maps | MapTiler (geocoding and SDK) |
| File uploads | Multer, Cloudinary |
| Validation | Joi, sanitize-html |
| Security | Helmet |
| Hosting | Render |

## Project Structure

```
YelpCamp/
├── app.js            # App setup, security, sessions, routes, error handler
├── middleware.js     # Login, ownership and validation checks
├── schemas.js        # Joi validation schemas, including the escapeHTML rule
├── cloudinary/       # Cloudinary and upload storage config
├── controllers/      # Route logic (campgrounds, reviews, users)
├── models/           # Mongoose models (Campground, Review, User)
├── routes/           # Express routers
├── views/            # EJS templates
├── public/           # Static files: JavaScript, CSS and images
├── seeds/            # Script to fill a local database with sample data
└── utils/            # Error helpers and input sanitizer
```

## Running Locally

**Requirements:** Node.js 24, MongoDB running locally, and free accounts with Cloudinary and MapTiler.

1. Clone the repository
   ```bash
   git clone https://github.com/collins88-art/YelpCamp.git
   cd YelpCamp
   ```
2. Install dependencies
   ```bash
   npm install
   ```
3. Create a `.env` file in the project root
   ```
   CLOUDINARY_CLOUD_NAME=your_cloud_name
   CLOUDINARY_KEY=your_api_key
   CLOUDINARY_SECRET=your_api_secret
   MAPTILER_KEY=your_maptiler_key
   SESSION_SECRET=any_long_random_text
   # DB_URL=your_mongodb_atlas_connection_string
   ```

4. (Optional) Fill the local database with sample campgrounds
   ```bash
   node seeds/index.js
   ```
   The seed script uses a fixed author ID, so register a user first and replace the `author` value in `seeds/index.js` with your own user's ID.
5. Start the app
   ```bash
   npm start
   ```
6. Open http://localhost:3000

## Deployment

The live site runs on **Render** (Frankfurt region) with a **MongoDB Atlas** database in the same region. Environment variables are set in Render's dashboard, with `NODE_ENV=production`, which turns on secure cookies. The app reads Render's `PORT` and trusts Render's proxy so that HTTPS cookies work.

## What I Learned

- Structuring an Express app with routes, controllers and models (MVC pattern)
- Modelling related data in MongoDB, and using virtuals for calculated fields
- Authentication and authorization with sessions and Passport
- Uploading files and storing images in the cloud
- Geocoding addresses and displaying data with GeoJSON on interactive maps
- Paginating data with `sort`, `skip` and `limit`, and keeping queries light with projections
- Protecting an app against injection, XSS and cookie attacks, and setting a Content Security Policy
- Deploying to the cloud with environment-based configuration

## Next Steps

- Search and filters
- Average rating with MongoDB aggregation
- A stats dashboard with charts
- Password reset by email
- Rate limiting for login attempts
- Automated tests
- A JSON API

## Author

**Collins Asante**: BSc Business Administration (Business Information Technology), KNUST, Ghana
GitHub: [collins88-art](https://github.com/collins88-art)