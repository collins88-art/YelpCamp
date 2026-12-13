# YelpCamp
# YelpCamp

A full-stack campground review web application where users can browse campgrounds, add their own with photos, and leave star-rated reviews.

Built while following Colt Steele's *The Web Developer Bootcamp*, and extended as I learn backend development with Node.js, Express and MongoDB.


## Features

- **User accounts**: register, log in and log out (Passport.js, local strategy)
- **Campgrounds (CRUD)**: create, view, edit and delete campgrounds
- **Image uploads**: upload multiple photos per campground, stored on Cloudinary
- **Reviews and ratings**: leave reviews with a 1 to 5 star rating
- **Authorization**: only the author of a campground or review can edit or delete it
- **Validation**: client-side (Bootstrap) and server-side (Joi) validation
- **Error handling**: custom error class, async error wrapper and error page
- **Flash messages**: success and error feedback for user actions

## Tech Stack

| Layer | Technology |
|---|---|
| Backend | Node.js, Express |
| Database | MongoDB, Mongoose |
| Authentication | Passport.js, passport-local-mongoose, express-session |
| Views | EJS, ejs-mate, Bootstrap |
| File uploads | Multer, Cloudinary |
| Validation | Joi |

## Project Structure

```
YelpCamp/
├── app.js            # App setup, middleware, routes, error handler
├── middleware.js     # Login, ownership and validation checks
├── schemas.js        # Joi validation schemas
├── cloudinary/       # Cloudinary and upload storage config
├── controllers/      # Route logic (campgrounds, reviews, users)
├── models/           # Mongoose models (Campground, Review, User)
├── routes/           # Express routers
├── views/            # EJS templates
├── public/           # Static files (JS, CSS)
├── seeds/            # Script to fill the database with sample data
└── utils/            # Error helpers
```

## Running Locally

**Requirements:** Node.js, MongoDB running locally, and a free Cloudinary account.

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
   ```
   ```bash
   node seeds/index.js
   ```
4. Start the app
   ```bash
   node app.js
   ```
5. Open http://localhost:3000

## What I Learned

- Structuring an Express app with routes, controllers and models (MVC pattern)
- Modelling related data in MongoDB (campgrounds, reviews and users)
- Authentication and authorization with sessions and Passport
- Handling file uploads and storing images in the cloud
- Validating input on both the client and the server
- Handling errors in asynchronous code

## Next Steps

- [ ] Delete images when editing a campground
- [ ] Add maps for campground locations
- [ ] Improve styling and responsiveness
- [ ] Deploy the app online

## Author

**Collins Asante**: BSc Business Administration (Business Information Technology), KNUST, Ghana
GitHub: [collins88-art](https://github.com/collins88-art)