const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const accessibilityNeedsSchema = new mongoose.Schema(
  {
    usesWheelchair: { type: Boolean, default: false },
    needsRamp: { type: Boolean, default: false },
    avoidsStairs: { type: Boolean, default: false },
    needsLift: { type: Boolean, default: false },
    notes: { type: String, default: '', trim: true },
  },
  { _id: false }
);

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Name is required'],
      trim: true,
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      lowercase: true,
      trim: true,
    },
    password: {
      type: String,
      required: [true, 'Password is required'],
      minlength: [6, 'Password must be at least 6 characters'],
      select: false,
    },
    role: {
      type: String,
      enum: ['user', 'admin'],
      default: 'user',
    },
    accessibilityNeeds: {
      type: accessibilityNeedsSchema,
      default: () => ({}),
    },
  },
  { timestamps: true }
);

userSchema.pre('save', async function () {
  if (!this.isModified('password')) return;
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
});

userSchema.methods.comparePassword = async function (candidatePassword) {
  return bcrypt.compare(candidatePassword, this.password);
};

module.exports = mongoose.model('User', userSchema);
