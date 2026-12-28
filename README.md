# Wanderlust

A server-rendered web app for listing and reviewing places to stay, in the style of Airbnb.

I built this while following the Apna College Delta course. The idea, the overall structure and the sample data come from that course project.

## Features

- Sign up, log in and log out, with sessions stored in MongoDB
- Browse all listings and open one to see its details and reviews
- Logged-in users can create a listing with an image, which is uploaded to Cloudinary
- Only a listing's owner can edit or delete it
- Logged-in users can leave a review with a star rating, and only its author can delete it
- Listing and review forms are validated on the server with Joi
- A switch on the listings page shows or hides a "+18% GST" note

The search box, the category filters and the Privacy and Terms links in the footer are only there for looks. They do not work yet.

## Built with

- Node.js and Express 4
- MongoDB with Mongoose
- EJS templates and Bootstrap 5
- Passport (local username and password)
- Multer and Cloudinary for image uploads

## Run it locally

You need Node.js 24, a MongoDB database (local or Atlas) and a free Cloudinary account.

1. Clone the repository and install the packages:

   ```
   git clone https://github.com/Priya-2005-Sharma/Wanderlust.git
   cd Wanderlust
   npm ci
   ```

2. Create a file named `.env` in the project folder with these variables:

   | Name | What it is |
   | --- | --- |
   | `ATLASDB_URL` | MongoDB connection string, for example `mongodb://127.0.0.1:27017/wanderlust` |
   | `SECRET` | A long random string used to protect sessions |
   | `CLOUDINARY_CLOUD_NAME` | Cloudinary cloud name |
   | `CLOUDINARY_KEY` | Cloudinary API key |
   | `CLOUDINARY_SECRET` | Cloudinary API secret |

   `.env` is ignored by Git. The app will not start without `ATLASDB_URL` and `SECRET`. Image uploads need the three Cloudinary values.

3. Start the app and open http://localhost:8080:

   ```
   npm start
   ```

### Sample data (optional)

`node init/index.js` fills the local database `mongodb://127.0.0.1:27017/wanderlust` with sample listings. **It deletes every listing already in that database first.** Press Ctrl+C when it prints that the data was initialized. The sample listings show their owner as "Unknown", because their owner account does not exist in a new database.

## Project structure

| Path | Purpose |
| --- | --- |
| `app.js` | App setup, sessions, login setup and error handling |
| `routes/` | URL definitions |
| `controllers/` | What each route does |
| `models/` | Mongoose models for listings, reviews and users |
| `middleware.js` | Login, ownership and form validation checks |
| `views/` | EJS templates |

## Known limitations

- There are no automated tests.
- Logging out is a plain link (a GET request). It should be a POST form.
- `npm audit` still reports issues in the MongoDB and Cloudinary packages. Fixing them needs major version upgrades.
