const BANNED_WORDS = [
  "bitch",
  "fuck",
  "pussy",
  "cunt",
  "sucks",
  "admin",
  "munsie",
  "administrator",
  "webmaster",
  "hate",
  "cock",
  "penis",
  "dick",
  "vagina",
  "nigg",
  "suck",
  "slut",
  "lesb",
  "gay",
  "strip",
  "anal",
  "dildo",
  "vibrator",
  "orgy",
  "threesome",
  "cum",
  "fuk",
  "fuc",
  "kcuf",
  "bullshit",
  "bull_shit",
  "porn",
  "weed",
  "cocaine",
  "marjuana",
  "killer",
  "murder",
  "rape",
  "suicide",
  "death",
  "suicidal",
  "rapist",
];

export function cleanText(value: string) {
  return value.trim().replace(/["']/g, "");
}

export function validEmail(str: string) {
  const at = str.indexOf("@");
  if (at <= 0 || at !== str.lastIndexOf("@") || at === str.length - 1) return false;
  if (str.includes(" ")) return false;
  const dot = str.indexOf(".", at + 2);
  if (dot === -1 || dot === str.length - 1) return false;
  if (str[at - 1] === "." || str[at + 1] === ".") return false;
  return true;
}

export function usernameProblem(username: string) {
  if (username.length < 4) return "Username must have at least 4 characters.";
  if (!/^[0-9a-z_]+$/.test(username)) return "Username must only contain letters, numbers or underscores.";
  for (const word of BANNED_WORDS) {
    if (username.includes(word)) return "Username Already Taken. Please try again.";
  }
  return "";
}

export function clampBirth(year: number, month: number, day: number, maxYear: number) {
  let birthyear = year;
  let birthmonth = month;
  let birthday = day;
  if (!Number.isFinite(birthyear) || birthyear < 1910 || birthyear > maxYear) birthyear = 1987;
  if (!Number.isFinite(birthday) || birthday < 1 || birthday > 31) birthday = 1;
  if (!Number.isFinite(birthmonth) || birthmonth < 1 || birthmonth > 12) birthmonth = 1;
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${birthyear}-${pad(birthmonth)}-${pad(birthday)}`;
}
