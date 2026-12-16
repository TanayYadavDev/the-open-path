const Location = require('../models/Location');

/**
 * GET /api/locations
 * Optional query filters: ?category= and ?wheelchairAccessible=
 */
const getLocations = async (req, res, next) => {
  try {
    const filter = {};

    if (req.query.category && req.query.category !== 'all') {
      filter.category = req.query.category;
    }

    if (req.query.wheelchairAccessible === 'true') {
      filter['accessibility.wheelchairAccessible'] = true;
    } else if (req.query.wheelchairAccessible === 'false') {
      filter['accessibility.wheelchairAccessible'] = false;
    }

    const locations = await Location.find(filter).sort({ name: 1 });
    return res.status(200).json(locations);
  } catch (error) {
    return next(error);
  }
};

/**
 * GET /api/locations/:id
 */
const getLocationById = async (req, res, next) => {
  try {
    const location = await Location.findById(req.params.id);
    if (!location) {
      return res.status(404).json({ message: 'Location not found' });
    }
    return res.status(200).json(location);
  } catch (error) {
    return next(error);
  }
};

/**
 * POST /api/locations (admin only)
 */
const createLocation = async (req, res, next) => {
  try {
    const location = await Location.create(req.body);
    return res.status(201).json(location);
  } catch (error) {
    return next(error);
  }
};

/**
 * PUT /api/locations/:id (admin only)
 */
const updateLocation = async (req, res, next) => {
  try {
    const location = await Location.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });

    if (!location) {
      return res.status(404).json({ message: 'Location not found' });
    }

    return res.status(200).json(location);
  } catch (error) {
    return next(error);
  }
};

/**
 * DELETE /api/locations/:id (admin only)
 */
const deleteLocation = async (req, res, next) => {
  try {
    const location = await Location.findByIdAndDelete(req.params.id);
    if (!location) {
      return res.status(404).json({ message: 'Location not found' });
    }
    return res.status(200).json({ message: 'Location deleted' });
  } catch (error) {
    return next(error);
  }
};

module.exports = {
  getLocations,
  getLocationById,
  createLocation,
  updateLocation,
  deleteLocation,
};
