const Obstacle = require('../models/Obstacle');

/**
 * Normalize coordinates from nested object, JSON string, bracketed FormData keys,
 * or flat latitude/longitude fields.
 */
const normalizeCoordinates = (body = {}) => {
  let rawCoords = body.coordinates;

  if (typeof rawCoords === 'string') {
    try {
      rawCoords = JSON.parse(rawCoords);
    } catch {
      rawCoords = undefined;
    }
  }

  const rawLat =
    rawCoords?.latitude ??
    body['coordinates[latitude]'] ??
    body.latitude;

  const rawLng =
    rawCoords?.longitude ??
    body['coordinates[longitude]'] ??
    body.longitude;

  if (rawLat === undefined || rawLat === '' || rawLng === undefined || rawLng === '') {
    return null;
  }

  const latitude = Number(rawLat);
  const longitude = Number(rawLng);

  if (
    !Number.isFinite(latitude) ||
    !Number.isFinite(longitude) ||
    latitude < -90 ||
    latitude > 90 ||
    longitude < -180 ||
    longitude > 180
  ) {
    return null;
  }

  return { latitude, longitude };
};

/**
 * GET /api/obstacles
 * Optional query filters: ?status= and ?category=
 */
const getObstacles = async (req, res, next) => {
  try {
    const filter = {};

    if (req.query.status && req.query.status !== 'all') {
      filter.status = req.query.status;
    }

    if (req.query.category && req.query.category !== 'all') {
      filter.category = req.query.category;
    }

    const obstacles = await Obstacle.find(filter)
      .populate('reportedBy', 'name')
      .sort({ createdAt: -1 });

    return res.status(200).json(obstacles);
  } catch (error) {
    return next(error);
  }
};

/**
 * GET /api/obstacles/:id
 */
const getObstacleById = async (req, res, next) => {
  try {
    const obstacle = await Obstacle.findById(req.params.id).populate('reportedBy', 'name');
    if (!obstacle) {
      return res.status(404).json({ message: 'Obstacle not found' });
    }
    return res.status(200).json(obstacle);
  } catch (error) {
    return next(error);
  }
};

/**
 * POST /api/obstacles (protected, supports multipart upload)
 */
const createObstacle = async (req, res, next) => {
  try {
    const coordinates = normalizeCoordinates(req.body);
    if (!coordinates) {
      return res.status(400).json({ message: 'Valid latitude and longitude coordinates are required' });
    }

    const imageUrl = req.file ? `/uploads/${req.file.filename}` : '';

    const obstacle = await Obstacle.create({
      title: req.body.title,
      description: req.body.description || '',
      category: req.body.category,
      coordinates,
      imageUrl,
      reportedBy: req.user._id,
    });

    await obstacle.populate('reportedBy', 'name');
    return res.status(201).json(obstacle);
  } catch (error) {
    return next(error);
  }
};

/**
 * PUT /api/obstacles/:id (admin only, status update)
 */
const updateObstacle = async (req, res, next) => {
  try {
    const { status } = req.body;
    if (!['pending', 'resolved'].includes(status)) {
      return res.status(400).json({ message: 'Status must be pending or resolved' });
    }

    const obstacle = await Obstacle.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true, runValidators: true }
    ).populate('reportedBy', 'name');

    if (!obstacle) {
      return res.status(404).json({ message: 'Obstacle not found' });
    }

    return res.status(200).json(obstacle);
  } catch (error) {
    return next(error);
  }
};

/**
 * DELETE /api/obstacles/:id (admin only)
 */
const deleteObstacle = async (req, res, next) => {
  try {
    const obstacle = await Obstacle.findByIdAndDelete(req.params.id);
    if (!obstacle) {
      return res.status(404).json({ message: 'Obstacle not found' });
    }
    return res.status(200).json({ message: 'Obstacle deleted' });
  } catch (error) {
    return next(error);
  }
};

/**
 * POST /api/obstacles/:id/confirm (protected)
 */
const confirmObstacle = async (req, res, next) => {
  try {
    const obstacle = await Obstacle.findByIdAndUpdate(
      req.params.id,
      {
        $addToSet: { confirmedBy: req.user._id },
        $pull: { disputedBy: req.user._id },
      },
      { new: true }
    ).populate('reportedBy', 'name');

    if (!obstacle) {
      return res.status(404).json({ message: 'Obstacle not found' });
    }

    return res.status(200).json(obstacle);
  } catch (error) {
    return next(error);
  }
};

/**
 * POST /api/obstacles/:id/dispute (protected)
 */
const disputeObstacle = async (req, res, next) => {
  try {
    const obstacle = await Obstacle.findByIdAndUpdate(
      req.params.id,
      {
        $addToSet: { disputedBy: req.user._id },
        $pull: { confirmedBy: req.user._id },
      },
      { new: true }
    ).populate('reportedBy', 'name');

    if (!obstacle) {
      return res.status(404).json({ message: 'Obstacle not found' });
    }

    return res.status(200).json(obstacle);
  } catch (error) {
    return next(error);
  }
};

module.exports = {
  getObstacles,
  getObstacleById,
  createObstacle,
  updateObstacle,
  deleteObstacle,
  confirmObstacle,
  disputeObstacle,
};
