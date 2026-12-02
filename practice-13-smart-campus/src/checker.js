function validate(startIso, durationMin, now) {
  const start = new Date(startIso);
  if (isNaN(start.getTime())) return "Invalid start time.";
  if (start.getTime() <= now.getTime()) return "Start time must be in the future.";
  if (!Number.isInteger(durationMin) || durationMin <= 0) {
    return "Duration must be a whole number of minutes between 1 and 120.";
  }
  if (durationMin > 120) {
    return "Duration must be 120 minutes or less. You entered " + durationMin + " minutes.";
  }
  return null;
}

function checkAvailability(data, room, startIso, durationMin, now = new Date()) {
  const error = validate(startIso, durationMin, now);
  if (error) return { available: false, valid: false, message: error };
  if (data.blockedRooms.includes(room)) {
    return { available: false, valid: true, message: "Room is blocked." };
  }
  const s = new Date(startIso).getTime();
  const e = s + durationMin * 60000;
  for (const b of data.bookings) {
    if (b.room !== room) continue;
    const bs = new Date(b.start).getTime();
    const be = bs + b.durationMin * 60000;
    if (s < be && bs < e) {
      return { available: false, valid: true, message: "Room is already booked for this time." };
    }
  }
  return { available: true, valid: true, message: "Room is available." };
}

module.exports = { checkAvailability, validate };
