const dotenv = require("dotenv");
dotenv.config();

const express = require("express");
const cors = require("cors");



const sequelize = require("./config/db");

// Import models
const User = require("./models/User");
const Property = require("./models/Property");
const Favorite = require("./models/Favorite");
const Booking = require("./models/Booking");
const PropertyImage = require("./models/PropertyImage");
const Review = require("./models/Review");

// Import routes
// Import routes
const authRoutes = require("./routes/authRoutes");
const propertyRoutes = require("./routes/propertyRoutes");
const favoriteRoutes = require("./routes/favoriteRoutes");
const bookingRoutes = require("./routes/bookingRoutes");
const reviewRoutes = require("./routes/reviewRoutes");


const app = express();

// Middleware
const allowedOrigins = [
    "http://localhost:5173",
    "https://staybnb-liart.vercel.app"
];

app.use(cors({
    origin: function (origin, callback) {
        if (!origin || allowedOrigins.includes(origin)) {
            callback(null, true);
        } else {
            callback(new Error("Not allowed by CORS"));
        }
    }
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));



// =====================================
// DATABASE ASSOCIATIONS
// =====================================

// User and Property (Favorites)
User.belongsToMany(Property, {
    through: Favorite,
    foreignKey: "userId"
});

Property.belongsToMany(User, {
    through: Favorite,
    foreignKey: "propertyId"
});

// Favorite associations
Favorite.belongsTo(User, {
    foreignKey: "userId"
});

Favorite.belongsTo(Property, {
    foreignKey: "propertyId"
});

// User and Booking
User.hasMany(Booking, {
    foreignKey: "userId"
});

Booking.belongsTo(User, {
    foreignKey: "userId"
});

// Property and Booking
Property.hasMany(Booking, {
    foreignKey: "propertyId"
});

Booking.belongsTo(Property, {
    foreignKey: "propertyId"
});

// Property and PropertyImage
Property.hasMany(PropertyImage, {
    foreignKey: "propertyId",
    as: "images",
    onDelete: "CASCADE"
});

PropertyImage.belongsTo(Property, {
    foreignKey: "propertyId",
    as: "property"
});

// =====================================
// REVIEW ASSOCIATIONS
// =====================================

// User and Review
User.hasMany(Review, {
    foreignKey: "userId",
    onDelete: "CASCADE"
});

Review.belongsTo(User, {
    foreignKey: "userId"
});

// Property and Review
Property.hasMany(Review, {
    foreignKey: "propertyId",
    onDelete: "CASCADE"
});

Review.belongsTo(Property, {
    foreignKey: "propertyId"
});

// =====================================
// API ROUTES
// =====================================

app.use("/api/auth", authRoutes);
app.use("/api/properties", propertyRoutes);
app.use("/api/favorites", favoriteRoutes);
app.use("/api/bookings", bookingRoutes);
app.use("/api/reviews", reviewRoutes);

// Test route
app.get("/", (req, res) => {
    res.send("Staybnb API is running successfully!");
});

// GLOBAL ERROR HANDLER
app.use((err, req, res, next) => {
    console.error("GLOBAL SERVER ERROR:");
    console.error(err.stack || err);

    res.status(err.http_code || err.status || 500).json({
        message: err.message || "Internal Server Error"
    });
});

// =====================================
// DATABASE CONNECTION AND SERVER
// =====================================

const PORT = process.env.PORT || 5000;

sequelize.sync({ alter: true })
    .then(() => {
        console.log("Database synchronized successfully");

        app.listen(PORT, () => {
            console.log(`Server running on port ${PORT}`);
        });
    })
    .catch((error) => {
        console.error("Database synchronization error:", error);
    });
