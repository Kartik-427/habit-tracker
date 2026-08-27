function getCheckInPersistenceError(error) {
  if (error?.code === "P2002") {
    return "A check-in is already logged for this local day.";
  }
  return null;
}

module.exports = { getCheckInPersistenceError };
