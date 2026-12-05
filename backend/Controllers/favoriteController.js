
const Favorite = require("../models/Favorite");
const Property = require("../models/Property");

exports.addFavorite = async (req, res) => {
    try {
        const propertyId = req.params.id;
        const userId = req.user.id;

        const property = await Property.findByPk(propertyId);

        if (!property) {
            return res.status(404).json({
                message: "Property not found"
            });
        }

        // Check whether this property is already favorited
        const existingFavorite = await Favorite.findOne({
            where: {
                userId,
                propertyId
            }
        });

        if (existingFavorite) {
            return res.status(409).json({
                message: "Property is already in favorites"
            });
        }

        const favorite = await Favorite.create({
            userId,
            propertyId
        });

        return res.status(201).json({
            message: "Property added to favorites",
            favorite
        });

    } catch (error) {
        console.error("Add favorite error:", error);

        return res.status(500).json({
            message: error.message
        });
    }
};


exports.getFavorite = async (req, res) => {
    try {
        const favorites = await Favorite.findAll({
            where: {
                userId: req.user.id
            },
            include: [
                {
                    model: Property
                }
            ]
        });

        return res.status(200).json(favorites);

    } catch (error) {
        console.error("Get favorites error:", error);

        return res.status(500).json({
            message: error.message
        });
    }
};


exports.removeFavorite = async (req, res) => {
    try {
        const favorite = await Favorite.findOne({
            where: {
                userId: req.user.id,
                propertyId: req.params.id
            }
        });

        if (!favorite) {
            return res.status(404).json({
                message: "Favorite not found"
            });
        }

        await favorite.destroy();

        return res.status(200).json({
            message: "Favorite removed successfully"
        });

    } catch (error) {
        console.error("Remove favorite error:", error);

        return res.status(500).json({
            message: error.message
        });
    }
};
