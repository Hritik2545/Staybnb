
const { DataTypes } = require("sequelize");
const sequelize = require("../config/db");

const Booking = sequelize.define("Booking", {
    checkIn: {
        type: DataTypes.DATEONLY,
        allowNull: false
    },

    checkout: {
        type: DataTypes.DATEONLY,
        allowNull: false
    },

    guests: {
        type: DataTypes.INTEGER,
        allowNull: false
    },

    totalPrice: {
        type: DataTypes.FLOAT,
        allowNull: false
    }
});

module.exports = Booking;
