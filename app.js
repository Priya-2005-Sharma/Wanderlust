if (process.env.NODE_ENV !== "production") {
  require("dotenv").config();
}

// Stop early with a clear message if required settings are missing
const missing = ["ATLASDB_URL", "SECRET"].filter((name) => !process.env[name]);
if (missing.length > 0) {
  console.error("Missing environment variables: " + missing.join(", "));
  process.exit(1);
}

const express = require("express");
const app = express();
app.set("trust proxy", 1);

const mongoose = require("mongoose");
const path = require("path");
const methodOverride = require("method-override");
const ejsMate = require("ejs-mate");

const ExpressError = require("./utils/ExpressError.js");

const session = require("express-session");
const MongoStore = require("connect-mongo");
const flash = require("connect-flash");

const passport = require("passport");
const LocalStrategy = require("passport-local");
const User = require("./models/user.js");

// ROUTES
const listingRouter = require("./routes/listing.js");
const reviewRouter = require("./routes/review.js");
const userRouter = require("./routes/user.js");

// DATABASE

const dbUrl = process.env.ATLASDB_URL;

mongoose
  .connect(dbUrl)
  .then(() => console.log("Connected to MongoDB Atlas"))
  .catch((err) => console.log("MongoDB connection error:", err));

// VIEW ENGINE

app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));
app.engine("ejs", ejsMate);

// MIDDLEWARE

app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(methodOverride("_method"));
app.use(express.static(path.join(__dirname, "public")));

// SESSION STORE

const store = MongoStore.create({
  mongoUrl: dbUrl,
  crypto: {
    secret: process.env.SECRET,
  },
  touchAfter: 24 * 3600,
});

store.on("error", (err) => {
  console.log("ERROR IN MONGO SESSION STORE", err);
});

// SESSION CONFIG

app.use(
  session({
    store,
    secret: process.env.SECRET,
    resave: false,
    saveUninitialized: false,
    cookie: {
      httpOnly: true,
      maxAge: 7 * 24 * 60 * 60 * 1000,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
    },
  })
);

app.use(flash());

// PASSPORT

app.use(passport.initialize());
app.use(passport.session());

passport.use(new LocalStrategy(User.authenticate()));
passport.serializeUser(User.serializeUser());
passport.deserializeUser(User.deserializeUser());


// LOCALS

app.use((req, res, next) => {
  res.locals.success = req.flash("success");
  res.locals.error = req.flash("error");
  res.locals.currUser = req.user;
  res.locals.search = ""; // the navbar search box is on every page
  next();
});

// ROUTES

app.get("/", (req, res) => {
  res.redirect("/listings");
});

app.use("/listings", listingRouter);
app.use("/listings/:id/reviews", reviewRouter);
app.use("/", userRouter);


// 404


app.all("*", (req, res, next) => {
  next(new ExpressError(404, "Page not found"));
});

// ERROR HANDLER


app.use((err, req, res, next) => {
  if (res.headersSent) return next(err);
  // Mongoose throws a CastError when the ID in the URL is not a valid ObjectId
  if (err.name === "CastError") err = new ExpressError(404, "Page not found");

  let { statusCode = 500, message } = err;
  if (statusCode >= 500) {
    // Keep the details in the server log, not on the page
    console.error(err);
    message = "Something went wrong!";
  }
  res.status(statusCode).render("error.ejs", { message });
});

// SERVER


const PORT = process.env.PORT || 8080;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
