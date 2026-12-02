const test = require("node:test");
const assert = require("node:assert");
const fs = require("node:fs");
const path = require("node:path");
const { checkAvailability } = require("../src/checker");

const file = path.join(__dirname, "../data/bookings.json");
const load = () => JSON.parse(fs.readFileSync(file, "utf8"));
const NOW = new Date("2030-01-01T00:00:00Z");
const run = (room, start, dur) => checkAvailability(load(), room, start, dur, NOW);

test("AC1 past start rejected", () => {
  assert.strictEqual(run("R-101", "2029-12-31T10:00:00Z", 30).valid, false);
});
test("AC2 duration 0 rejected", () => {
  assert.strictEqual(run("R-103", "2030-01-15T09:00:00Z", 0).valid, false);
});
test("AC2 duration 120 accepted", () => {
  assert.strictEqual(run("R-103", "2030-01-15T09:00:00Z", 120).available, true);
});
test("AC2 duration 121 rejected", () => {
  assert.strictEqual(run("R-103", "2030-01-15T09:00:00Z", 121).valid, false);
});
test("AC3 overlap unavailable", () => {
  assert.strictEqual(run("R-101", "2030-01-15T10:30:00Z", 30).available, false);
});
test("AC3 adjacent before is available", () => {
  assert.strictEqual(run("R-101", "2030-01-15T09:00:00Z", 60).available, true);
});
test("AC3 adjacent after is available", () => {
  assert.strictEqual(run("R-101", "2030-01-15T11:00:00Z", 30).available, true);
});
test("AC4 blocked room unavailable", () => {
  assert.strictEqual(run("R-301", "2030-01-15T09:00:00Z", 30).available, false);
});
test("AC5 bookings unchanged after check", () => {
  const before = fs.readFileSync(file, "utf8");
  run("R-101", "2030-01-15T10:30:00Z", 30);
  assert.strictEqual(fs.readFileSync(file, "utf8"), before);
});
test("AC6 invalid input gives non-empty message", () => {
  assert.ok(run("R-101", "not-a-date", 30).message.length > 0);
});
test("Issue #2 regression: 121 minutes gives specific message", () => {
  const res = run("R-103", "2030-01-15T09:00:00Z", 121);
  assert.strictEqual(res.valid, false);
  assert.strictEqual(res.available, false);
  assert.strictEqual(res.message, "Duration must be 120 minutes or less. You entered 121 minutes.");
});
test("Issue #2 regression: 0 minutes gives whole-number range message", () => {
  const res = run("R-103", "2030-01-15T09:00:00Z", 0);
  assert.strictEqual(res.valid, false);
  assert.strictEqual(res.available, false);
  assert.strictEqual(res.message, "Duration must be a whole number of minutes between 1 and 120.");
});
test("Issue #2 regression: booking data file unchanged after 121 request", () => {
  const before = fs.readFileSync(file, "utf8");
  run("R-103", "2030-01-15T09:00:00Z", 121);
  assert.strictEqual(fs.readFileSync(file, "utf8"), before);
});
