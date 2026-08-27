const express = require("express");
const auth = require("../middleware/auth");
const {
  createCheckIn,
  createHabit,
  deleteHabit,
  listHabits,
} = require("../controllers/habitController");

const router = express.Router();
router.use(auth);
router.get("/", listHabits);
router.post("/", createHabit);
router.delete("/:id", deleteHabit);
router.post("/:id/checkin", createCheckIn);

module.exports = router;
