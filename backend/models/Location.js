const mongoose = require('mongoose');

const LOCATION_CATEGORIES = [
  'academic',
  'hostel',
  'food',
  'medical',
  'sports',
  'administration',
  'other',
];

const locationSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Location name is required'],
      trim: true,
    },
    category: {
      type: String,
      enum: LOCATION_CATEGORIES,
      required: [true, 'Category is required'],
    },
    description: {
      type: String,
      default: '',
      trim: true,
    },
    coordinates: {
      latitude: {
        type: Number,
        required: [true, 'Latitude is required'],
      },
      longitude: {
        type: Number,
        required: [true, 'Longitude is required'],
      },
    },
    accessibility: {
      wheelchairAccessible: { type: Boolean, default: false },
      hasRamp: { type: Boolean, default: false },
      hasLift: { type: Boolean, default: false },
      hasStairs: { type: Boolean, default: false },
      notes: { type: String, default: '', trim: true },
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Location', locationSchema);
