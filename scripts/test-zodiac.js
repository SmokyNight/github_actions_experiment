const assert = require("node:assert/strict");
const { getZodiacSign, parseBirthdate } = require("../zodiac.js");

const boundaryCases = [
  [1, 19, "Capricorn"],
  [1, 20, "Aquarius"],
  [2, 18, "Aquarius"],
  [2, 19, "Pisces"],
  [3, 20, "Pisces"],
  [3, 21, "Aries"],
  [4, 19, "Aries"],
  [4, 20, "Taurus"],
  [5, 20, "Taurus"],
  [5, 21, "Gemini"],
  [6, 20, "Gemini"],
  [6, 21, "Cancer"],
  [7, 22, "Cancer"],
  [7, 23, "Leo"],
  [8, 22, "Leo"],
  [8, 23, "Virgo"],
  [9, 22, "Virgo"],
  [9, 23, "Libra"],
  [10, 22, "Libra"],
  [10, 23, "Scorpio"],
  [11, 21, "Scorpio"],
  [11, 22, "Sagittarius"],
  [12, 21, "Sagittarius"],
  [12, 22, "Capricorn"],
];

for (const [month, day, expected] of boundaryCases) {
  assert.equal(getZodiacSign(month, day)?.name, expected);
}

for (
  let date = new Date(Date.UTC(2000, 0, 1));
  date.getUTCFullYear() === 2000;
  date.setUTCDate(date.getUTCDate() + 1)
) {
  assert.ok(getZodiacSign(date.getUTCMonth() + 1, date.getUTCDate()));
}

assert.deepEqual(parseBirthdate("2000-02-29"), {
  year: 2000,
  month: 2,
  day: 29,
});
assert.equal(parseBirthdate("2001-02-29"), null);
assert.equal(parseBirthdate("not-a-date"), null);
assert.equal(getZodiacSign(2, 30), null);
assert.equal(getZodiacSign(13, 1), null);

console.log("validated zodiac boundaries and birthdate parsing");
