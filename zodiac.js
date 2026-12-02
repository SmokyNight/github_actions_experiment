const ZODIAC_SIGNS = Object.freeze([
  {
    name: "Capricorn",
    symbol: "♑",
    dateRange: "December 22 – January 19",
    matches: (monthDay) => monthDay >= 1222 || monthDay <= 119,
  },
  {
    name: "Aquarius",
    symbol: "♒",
    dateRange: "January 20 – February 18",
    matches: (monthDay) => monthDay >= 120 && monthDay <= 218,
  },
  {
    name: "Pisces",
    symbol: "♓",
    dateRange: "February 19 – March 20",
    matches: (monthDay) => monthDay >= 219 && monthDay <= 320,
  },
  {
    name: "Aries",
    symbol: "♈",
    dateRange: "March 21 – April 19",
    matches: (monthDay) => monthDay >= 321 && monthDay <= 419,
  },
  {
    name: "Taurus",
    symbol: "♉",
    dateRange: "April 20 – May 20",
    matches: (monthDay) => monthDay >= 420 && monthDay <= 520,
  },
  {
    name: "Gemini",
    symbol: "♊",
    dateRange: "May 21 – June 20",
    matches: (monthDay) => monthDay >= 521 && monthDay <= 620,
  },
  {
    name: "Cancer",
    symbol: "♋",
    dateRange: "June 21 – July 22",
    matches: (monthDay) => monthDay >= 621 && monthDay <= 722,
  },
  {
    name: "Leo",
    symbol: "♌",
    dateRange: "July 23 – August 22",
    matches: (monthDay) => monthDay >= 723 && monthDay <= 822,
  },
  {
    name: "Virgo",
    symbol: "♍",
    dateRange: "August 23 – September 22",
    matches: (monthDay) => monthDay >= 823 && monthDay <= 922,
  },
  {
    name: "Libra",
    symbol: "♎",
    dateRange: "September 23 – October 22",
    matches: (monthDay) => monthDay >= 923 && monthDay <= 1022,
  },
  {
    name: "Scorpio",
    symbol: "♏",
    dateRange: "October 23 – November 21",
    matches: (monthDay) => monthDay >= 1023 && monthDay <= 1121,
  },
  {
    name: "Sagittarius",
    symbol: "♐",
    dateRange: "November 22 – December 21",
    matches: (monthDay) => monthDay >= 1122 && monthDay <= 1221,
  },
]);

function isValidMonthDay(month, day) {
  const date = new Date(Date.UTC(2000, month - 1, day));
  return date.getUTCMonth() === month - 1 && date.getUTCDate() === day;
}

function getZodiacSign(month, day) {
  if (
    !Number.isInteger(month) ||
    !Number.isInteger(day) ||
    !isValidMonthDay(month, day)
  ) {
    return null;
  }

  const monthDay = month * 100 + day;
  return ZODIAC_SIGNS.find((sign) => sign.matches(monthDay)) || null;
}

function parseBirthdate(value) {
  const match = /^(\d{4,})-(\d{2})-(\d{2})$/.exec(value);
  if (!match) return null;

  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const date = new Date(Date.UTC(2000, month - 1, day));
  date.setUTCFullYear(year);

  if (
    date.getUTCFullYear() !== year ||
    date.getUTCMonth() !== month - 1 ||
    date.getUTCDate() !== day
  ) {
    return null;
  }

  return { year, month, day };
}

function getTodayInputValue() {
  const today = new Date();
  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, "0");
  const day = String(today.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function initZodiacTest() {
  const form = document.getElementById("zodiac-form");
  const birthdateInput = document.getElementById("zodiac-birthdate");
  const result = document.getElementById("zodiac-result");

  if (!form || !birthdateInput || !result) return;

  const today = getTodayInputValue();
  birthdateInput.max = today;

  birthdateInput.addEventListener("input", () => {
    birthdateInput.setCustomValidity("");
    result.hidden = true;
    result.replaceChildren();
  });

  form.addEventListener("submit", (event) => {
    event.preventDefault();

    const birthdate = parseBirthdate(birthdateInput.value);
    if (!birthdate || birthdateInput.value > today) {
      birthdateInput.setCustomValidity("Please select a valid birthdate.");
      birthdateInput.reportValidity();
      return;
    }

    const sign = getZodiacSign(birthdate.month, birthdate.day);
    if (!sign) return;

    const symbol = document.createElement("span");
    symbol.className = "zodiac-symbol";
    symbol.setAttribute("aria-hidden", "true");
    symbol.textContent = sign.symbol;

    const name = document.createElement("strong");
    name.className = "zodiac-name";
    name.textContent = `Your zodiac sign is ${sign.name}`;

    const dates = document.createElement("span");
    dates.className = "zodiac-date-range";
    dates.textContent = sign.dateRange;

    result.replaceChildren(symbol, name, dates);
    result.hidden = false;
  });
}

if (typeof module !== "undefined" && module.exports) {
  module.exports = { getZodiacSign, parseBirthdate };
}
