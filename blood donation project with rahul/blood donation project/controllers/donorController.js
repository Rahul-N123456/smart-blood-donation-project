const Donor = require("../models/Donor");

// ================= REGISTER DONOR =================
const registerDonor = async (req, res) => {
  try {
    const { name, bloodGroup, phone, latitude, longitude } = req.body;

    if (!name || !bloodGroup || !phone || latitude == null || longitude == null) {
      return res.json({ message: "All fields required" });
    }

    const existing = await Donor.findOne({ phone });
    if (existing) {
      return res.json({ message: "Already registered donor" });
    }

    const donor = new Donor({
      name,
      bloodGroup: bloodGroup.replace(/\s+/g, "").toUpperCase(),
      phone,
      latitude,
      longitude,
      available: true
    });

    await donor.save();
    res.json({ message: "Donor registered successfully" });

  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// ================= FIND NEARBY DONORS =================
const getNearbyDonors = async (req, res) => {
  try {
    const { bloodGroup, latitude, longitude } = req.query;

    const lat = parseFloat(latitude);
    const lon = parseFloat(longitude);

    const donors = await Donor.find({
      bloodGroup: bloodGroup.replace(/\s+/g, "").toUpperCase(),
      available: true
    });

    const R = 6371;
    const toRad = v => (v * Math.PI) / 180;

    const result = donors.map(d => {
      const dLat = toRad(d.latitude - lat);
      const dLon = toRad(d.longitude - lon);

      const a =
        Math.sin(dLat / 2) ** 2 +
        Math.cos(toRad(lat)) *
          Math.cos(toRad(d.latitude)) *
          Math.sin(dLon / 2) ** 2;

      const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
      const distance = R * c;

      return {
        name: d.name,
        bloodGroup: d.bloodGroup,
        phone: d.phone,
        latitude: d.latitude,
        longitude: d.longitude,
        distance: distance.toFixed(2)
      };
    });

    result.sort((a, b) => a.distance - b.distance);

    res.json(result);

  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

module.exports = {
  registerDonor,
  getNearbyDonors
};