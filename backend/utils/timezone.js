const { DateTime } = require("luxon");

function assertValidTimezone(timezone) {
  const now = DateTime.now().setZone(timezone);

  if (!now.isValid) {
    throw new RangeError(`Invalid IANA timezone: ${timezone}`);
  }
}

function getUserToday(timezone) {
  assertValidTimezone(timezone);
  return DateTime.now().setZone(timezone).toISODate();
}

function getUserYesterday(timezone) {
  assertValidTimezone(timezone);
  return DateTime.now().setZone(timezone).minus({ days: 1 }).toISODate();
}

function utcToLocalDateStr(date, timezone) {
  assertValidTimezone(timezone);

  const utcDate = DateTime.fromJSDate(new Date(date), { zone: "utc" });
  if (!utcDate.isValid) {
    throw new TypeError(
      "date must be a valid Date, timestamp, or ISO date string.",
    );
  }

  return utcDate.setZone(timezone).toISODate();
}

function isValidLocalDate(dateString, timezone) {
  if (
    typeof dateString !== "string" ||
    !/^\d{4}-\d{2}-\d{2}$/.test(dateString)
  ) {
    return false;
  }

  const date = DateTime.fromISO(dateString, { zone: timezone });
  return date.isValid && date.toISODate() === dateString;
}

function calculateStreaks(checkInDateStrings, timezone) {
  assertValidTimezone(timezone);

  if (!Array.isArray(checkInDateStrings)) {
    throw new TypeError(
      "checkInDateStrings must be an array of YYYY-MM-DD strings.",
    );
  }

  const today = getUserToday(timezone);
  const dates = [...new Set(checkInDateStrings)]
    .filter((date) => isValidLocalDate(date, timezone) && date <= today)
    .sort();

  if (dates.length === 0) {
    return { currentStreak: 0, longestStreak: 0 };
  }

  const dateSet = new Set(dates);
  const yesterday = getUserYesterday(timezone);
  const currentAnchor = dateSet.has(today)
    ? today
    : dateSet.has(yesterday)
      ? yesterday
      : null;

  let currentStreak = 0;
  if (currentAnchor) {
    let cursor = DateTime.fromISO(currentAnchor, { zone: timezone });
    while (dateSet.has(cursor.toISODate())) {
      currentStreak += 1;
      cursor = cursor.minus({ days: 1 });
    }
  }

  let longestStreak = 0;
  let runLength = 0;
  let previousDate = null;

  for (const dateString of dates) {
    const date = DateTime.fromISO(dateString, { zone: timezone });
    // Compare calendar days via Luxon's calendar arithmetic, which remains
    // correct across daylight-saving transitions (not elapsed 24-hour time).
    runLength =
      previousDate && previousDate.plus({ days: 1 }).toISODate() === dateString
        ? runLength + 1
        : 1;
    longestStreak = Math.max(longestStreak, runLength);
    previousDate = date;
  }

  return { currentStreak, longestStreak };
}

module.exports = {
  getUserToday,
  getUserYesterday,
  utcToLocalDateStr,
  calculateStreaks,
};
