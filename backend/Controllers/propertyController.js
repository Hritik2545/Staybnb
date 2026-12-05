
const Property = require("../models/Property");
const PropertyImage = require("../models/PropertyImage");

// Validate latitude and longitude
function validateCoordinates(latitude, longitude) {
    const hasLatitude =
        latitude !== undefined && latitude !== null && latitude !== "";

    const hasLongitude =
        longitude !== undefined && longitude !== null && longitude !== "";

    if (hasLatitude !== hasLongitude) {
        return {
            valid: false,
            message: "Please provide both latitude and longitude."
        };
    }

    if (!hasLatitude && !hasLongitude) {
        return {
            valid: true,
            latitude: null,
            longitude: null
        };
    }

    const lat = Number(latitude);
    const lng = Number(longitude);

    if (
        !Number.isFinite(lat) ||
        lat < -90 ||
        lat > 90
    ) {
        return {
            valid: false,
            message: "Invalid latitude. It must be between -90 and 90."
        };
    }

    if (
        !Number.isFinite(lng) ||
        lng < -180 ||
        lng > 180
    ) {
        return {
            valid: false,
            message: "Invalid longitude. It must be between -180 and 180."
        };
    }

    return {
        valid: true,
        latitude: lat,
        longitude: lng
    };
}


// CREATE PROPERTY WITH MULTIPLE IMAGES
exports.createProperty = async (req, res) => {
    try {
        const {
            title,
            description,
            price,
            location,
            latitude,
            longitude
        } = req.body;

        const coordinates = validateCoordinates(
            latitude,
            longitude
        );

        if (!coordinates.valid) {
            return res.status(400).json({
                message: coordinates.message
            });
        }

        const files = req.files || [];

        if (files.length === 0) {
            return res.status(400).json({
                message: "Please upload at least one property image."
            });
        }

        const coverImage = `/uploads/${files[0].filename}`;

        const property = await Property.create({
            title,
            description,
            price,
            location,
            latitude: coordinates.latitude,
            longitude: coordinates.longitude,
            image: coverImage,
            userId: req.user.id
        });

        const imageRecords = files.map((file, index) => ({
            propertyId: property.id,
            imageUrl: `/uploads/${file.filename}`,
            isCover: index === 0
        }));

        await PropertyImage.bulkCreate(imageRecords);

        const createdProperty = await Property.findByPk(property.id, {
            include: [{
                model: PropertyImage,
                as: "images"
            }]
        });

        res.status(201).json({
            message: "Property created successfully",
            property: createdProperty
        });

    } catch (error) {
        console.error("Create property error:", error);

        res.status(500).json({
            message: error.message
        });
    }
};


// GET ALL PROPERTIES
exports.getAllProperties = async (req, res) => {
    try {
        const properties = await Property.findAll({
            include: [{
                model: PropertyImage,
                as: "images"
            }]
        });

        res.status(200).json(properties);

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};


// GET SINGLE PROPERTY
exports.getPropertyByID = async (req, res) => {
    try {
        const property = await Property.findByPk(req.params.id, {
            include: [{
                model: PropertyImage,
                as: "images"
            }]
        });

        if (!property) {
            return res.status(404).json({
                message: "Property not found"
            });
        }

        res.status(200).json(property);

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};


// UPDATE PROPERTY
exports.updateProperty = async (req, res) => {
    try {
        const { id } = req.params;

        const property = await Property.findOne({
            where: {
                id,
                userId: req.user.id
            }
        });

        if (!property) {
            return res.status(404).json({
                message: "Property not found or you are not authorized."
            });
        }

        const {
            title,
            description,
            price,
            location,
            latitude,
            longitude
        } = req.body;

        const coordinates = validateCoordinates(
            latitude,
            longitude
        );

        if (!coordinates.valid) {
            return res.status(400).json({
                message: coordinates.message
            });
        }

        const updatedData = {
            title,
            description,
            price,
            location,
            latitude: coordinates.latitude,
            longitude: coordinates.longitude
        };

        await property.update(updatedData);

        res.status(200).json({
            message: "Property updated successfully",
            property
        });

    } catch (error) {
        console.error("Update property error:", error);

        res.status(500).json({
            message: error.message
        });
    }
};


// DELETE PROPERTY
exports.deleteProperty = async (req, res) => {
    try {
        const { id } = req.params;

        const property = await Property.findOne({
            where: {
                id,
                userId: req.user.id
            }
        });

        if (!property) {
            return res.status(404).json({
                message: "Property not found or you are not authorized."
            });
        }

        await property.destroy();

        res.status(200).json({
            message: "Property deleted successfully"
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};


// GET LOGGED-IN HOST'S PROPERTIES
exports.getMyProperties = async (req, res) => {
    try {
        const properties = await Property.findAll({
            where: {
                userId: req.user.id
            },
            include: [{
                model: PropertyImage,
                as: "images"
            }]
        });

        res.status(200).json(properties);

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};
