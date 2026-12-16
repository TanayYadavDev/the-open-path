/**
 * Seed script for MNNIT Allahabad campus locations.
 * NOTE: All latitude/longitude coordinates below are approximate campus coordinates
 * centered around 25.492, 81.866 and should be refined with on-site GPS verification.
 */
require('dotenv').config();
const mongoose = require('mongoose');
const Location = require('../models/Location');

const MNNIT_LOCATIONS = [
  {
    name: 'Main Gate',
    category: 'administration',
    description: 'Primary entrance to MNNIT Allahabad campus from Teliyarganj road.',
    coordinates: { latitude: 25.4912, longitude: 81.8639 },
    accessibility: {
      wheelchairAccessible: true,
      hasRamp: true,
      hasLift: false,
      hasStairs: false,
      notes: 'Wide paved roadway entrance with security checkpoint.',
    },
  },
  {
    name: 'Administrative Building',
    category: 'administration',
    description: 'Central administration, academic section, and registrar offices.',
    coordinates: { latitude: 25.4923, longitude: 81.8652 },
    accessibility: {
      wheelchairAccessible: true,
      hasRamp: true,
      hasLift: true,
      hasStairs: true,
      notes: 'Side entrance ramp available; lift serves upper floors.',
    },
  },
  {
    name: 'Academic Block',
    category: 'academic',
    description: 'Lecture halls and department classrooms.',
    coordinates: { latitude: 25.4929, longitude: 81.8661 },
    accessibility: {
      wheelchairAccessible: true,
      hasRamp: true,
      hasLift: true,
      hasStairs: true,
      notes: 'Main entrance has steps; west corridor provides step-free ramp access.',
    },
  },
  {
    name: 'Central Library',
    category: 'academic',
    description: 'Central campus library, reading rooms, and digital resource center.',
    coordinates: { latitude: 25.4925, longitude: 81.8668 },
    accessibility: {
      wheelchairAccessible: true,
      hasRamp: true,
      hasLift: true,
      hasStairs: true,
      notes: 'Ramp at front entrance and lift access inside.',
    },
  },
  {
    name: 'Computer Centre',
    category: 'academic',
    description: 'Central computing facility and lab terminals.',
    coordinates: { latitude: 25.4932, longitude: 81.8664 },
    accessibility: {
      wheelchairAccessible: false,
      hasRamp: false,
      hasLift: false,
      hasStairs: true,
      notes: 'Raised entrance with steps; assistance may be required.',
    },
  },
  {
    name: 'Malviya Hostel',
    category: 'hostel',
    description: 'Student residential hostel block.',
    coordinates: { latitude: 25.4941, longitude: 81.8656 },
    accessibility: {
      wheelchairAccessible: true,
      hasRamp: true,
      hasLift: false,
      hasStairs: true,
      notes: 'Ground floor rooms accessible via courtyard ramp.',
    },
  },
  {
    name: 'Central Mess',
    category: 'food',
    description: 'Main student dining facility.',
    coordinates: { latitude: 25.4936, longitude: 81.8673 },
    accessibility: {
      wheelchairAccessible: true,
      hasRamp: true,
      hasLift: false,
      hasStairs: true,
      notes: 'Level entry via service ramp near dining hall.',
    },
  },
  {
    name: 'Health Centre',
    category: 'medical',
    description: 'Campus dispensary and primary medical care center.',
    coordinates: { latitude: 25.4918, longitude: 81.8671 },
    accessibility: {
      wheelchairAccessible: true,
      hasRamp: true,
      hasLift: false,
      hasStairs: false,
      notes: 'Dedicated wheelchair ramp directly into reception.',
    },
  },
  {
    name: 'Sports Complex',
    category: 'sports',
    description: 'Athletic grounds, courts, and indoor sports complex.',
    coordinates: { latitude: 25.4908, longitude: 81.8682 },
    accessibility: {
      wheelchairAccessible: true,
      hasRamp: true,
      hasLift: false,
      hasStairs: true,
      notes: 'Ground-level path to outdoor field; spectator stands require stairs.',
    },
  },
  {
    name: 'Guest House',
    category: 'other',
    description: 'Institute guest house for visiting faculty and families.',
    coordinates: { latitude: 25.4915, longitude: 81.8658 },
    accessibility: {
      wheelchairAccessible: true,
      hasRamp: true,
      hasLift: false,
      hasStairs: true,
      notes: 'Front porch ramp leads to ground-floor lobby.',
    },
  },
  {
    name: 'Bank/ATM',
    category: 'other',
    description: 'Campus bank branch and ATM kiosk.',
    coordinates: { latitude: 25.4919, longitude: 81.8647 },
    accessibility: {
      wheelchairAccessible: false,
      hasRamp: false,
      hasLift: false,
      hasStairs: true,
      notes: 'Narrow threshold with two steps at ATM entrance.',
    },
  },
];

const seedLocations = async () => {
  if (!process.env.MONGO_URI) {
    throw new Error('MONGO_URI is required to run the seed script');
  }

  await mongoose.connect(process.env.MONGO_URI);
  console.log('[Seed] Connected to MongoDB');

  await Location.deleteMany({});
  const inserted = await Location.insertMany(MNNIT_LOCATIONS);
  console.log(`[Seed] Inserted ${inserted.length} MNNIT locations`);

  await mongoose.disconnect();
  console.log('[Seed] Disconnected');
};

seedLocations().catch((error) => {
  console.error('[Seed] Failed:', error.message);
  process.exit(1);
});
