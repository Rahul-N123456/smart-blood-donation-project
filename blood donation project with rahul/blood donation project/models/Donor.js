const mongoose = require("mongoose");

const donorSchema = new mongoose.Schema(
  {
    name: String,
    bloodGroup: String,
    phone: String,
    latitude: Number,
    longitude: Number,
    available: {
      type: Boolean,
      default: true
    }
  },
  { timestamps: true }
);

module.exports = mongoose.model("Donor", donorSchema);