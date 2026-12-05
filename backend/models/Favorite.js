
const { DataTypes } = require("sequelize");
const sequelize = require("../config/db");

const Favorite = sequelize.define("Favorite", {
    userId: {
        type: DataTypes.INTEGER,
        allowNull: false
    },

    propertyId: {
        type: DataTypes.INTEGER,
        allowNull: false
    }
});

module.exports = Favorite;
