const express = require("express");
const router = express.Router();

const {
  registerDonor,
  getNearbyDonors
} = require("../controllers/donorController");

router.post("/", registerDonor);
router.get("/nearby", getNearbyDonors);

module.exports = router;