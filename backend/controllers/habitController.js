const { DateTime } = require("luxon");
const prisma = require("../prisma/client");
const {
  calculateStreaks,
  getUserToday,
  utcToLocalDateStr,
} = require("../utils/timezone");
const { getCheckInPersistenceError } = require("../utils/checkinValidation");

function isValidLocalDate(date, timezone) {
  if (typeof date !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(date))
    return false;
  const localDate = DateTime.fromISO(date, { zone: timezone });
  return localDate.isValid && localDate.toISODate() === date;
}

function getHabitForUser(id, userId) {
  return prisma.habit.findFirst({ where: { id, userId } });
}

async function listHabits(req, res, next) {
  try {
    const habits = await prisma.habit.findMany({
      where: { userId: req.user.id },
      include: { checkIns: { orderBy: { localDateStr: "desc" } } },
      orderBy: { createdAt: "asc" },
    });
    const today = getUserToday(req.user.timezone);
    return res.json(
      habits.map((habit) => {
        const checkInDates = habit.checkIns.map(
          (checkIn) => checkIn.localDateStr,
        );
        return {
          ...habit,
          ...calculateStreaks(checkInDates, req.user.timezone),
          isCheckedInToday: checkInDates.includes(today),
        };
      }),
    );
  } catch (error) {
    console.error("Failed to list habits:", error);
    return next(error);
  }
}

async function createHabit(req, res, next) {
  const name = typeof req.body.name === "string" ? req.body.name.trim() : "";
  const description =
    typeof req.body.description === "string"
      ? req.body.description.trim()
      : null;
  if (!name)
    return res.status(400).json({ message: "Habit name is required." });
  try {
    const habit = await prisma.habit.create({
      data: { userId: req.user.id, name, description },
      include: { checkIns: true },
    });
    return res.status(201).json({
      ...habit,
      currentStreak: 0,
      longestStreak: 0,
      isCheckedInToday: false,
    });
  } catch (error) {
    console.error("Failed to create habit:", error);
    return next(error);
  }
}

async function deleteHabit(req, res, next) {
  try {
    const habit = await getHabitForUser(req.params.id, req.user.id);
    if (!habit) return res.status(404).json({ message: "Habit not found." });
    await prisma.habit.delete({ where: { id: habit.id } });
    return res.status(204).send();
  } catch (error) {
    console.error(`Failed to delete habit ${req.params.id}:`, error);
    return next(error);
  }
}

async function createCheckIn(req, res, next) {
  const timezone = req.user.timezone;
  const localDateStr =
    req.body.date === undefined ? getUserToday(timezone) : req.body.date;
  if (!isValidLocalDate(localDateStr, timezone))
    return res
      .status(400)
      .json({ message: "Date must be a valid YYYY-MM-DD local date." });
  try {
    const habit = await getHabitForUser(req.params.id, req.user.id);
    if (!habit) return res.status(404).json({ message: "Habit not found." });
    if (localDateStr > getUserToday(timezone)) {
      return res
        .status(400)
        .json({ message: "Cannot log a check-in for a future date." });
    }
    if (localDateStr < utcToLocalDateStr(habit.createdAt, timezone)) {
      return res
        .status(400)
        .json({ message: "Cannot log check-in before the habit was created." });
    }
    const checkIn = await prisma.checkIn.create({
      data: { habitId: habit.id, userId: req.user.id, localDateStr },
    });
    return res.status(201).json(checkIn);
  } catch (error) {
    const clientMessage = getCheckInPersistenceError(error);
    if (clientMessage) return res.status(400).json({ message: clientMessage });
    console.error(
      `Failed to create check-in for habit ${req.params.id}:`,
      error,
    );
    return next(error);
  }
}

module.exports = { createCheckIn, createHabit, deleteHabit, listHabits };
