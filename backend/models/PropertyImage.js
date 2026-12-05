const { DataTypes } = require("sequelize");
const sequelize = require("../config/db");

const PropertyImage = sequelize.define("PropertyImage", {
    id: {
        type: DataTypes.INTEGER,
        autoIncrement: true,
        primaryKey: true,
    },

    imageUrl: {
        type: DataTypes.STRING,
        allowNull: false,
    },

    isCover: {
        type: DataTypes.BOOLEAN,
        defaultValue: false,
    },
});

module.exports = PropertyImage;