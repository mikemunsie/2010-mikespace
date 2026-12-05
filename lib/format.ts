export const SESSION_MS = 300_000;

export const MONTHS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

export const MIN_BIRTH_YEAR = 1910;

export function maxBirthYear(now = new Date()) {
  return now.getFullYear() - 18;
}

export function formatSql(d = new Date()) {
  const p = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}:${p(d.getSeconds())}`;
}

export function parseSql(value: string) {
  if (!value) return new Date(NaN);
  const normalized = value.includes("T") ? value : value.replace(" ", "T");
  return new Date(normalized);
}

export function ageFromDob(dob: string, now = Date.now()) {
  const birth = parseSql(dob.length === 10 ? `${dob} 00:00:00` : dob);
  const days = Math.floor((now - birth.getTime()) / 86_400_000);
  if (!Number.isFinite(days) || days < 0) return 0;
  return Math.floor(days / 365);
}

export function isOnline(lastAction: string, now = Date.now()) {
  const then = parseSql(lastAction).getTime();
  if (!Number.isFinite(then)) return false;
  return now - then < SESSION_MS;
}

export function minutesSince(lastAction: string, now = Date.now()) {
  const then = parseSql(lastAction).getTime();
  if (!Number.isFinite(then)) return 0;
  return Math.max(0, (now - then) / 60_000);
}

export function lastOnlineText(lastAction: string, now = Date.now()) {
  const mins = minutesSince(lastAction, now);
  const hours = Math.floor(mins / 60);
  if (hours > 24) {
    const days = Math.floor(hours / 24);
    const remain = Math.floor(hours - 24 * days);
    return `${days} days and ${remain} hours`;
  }
  const minutes = hours === 0 ? Math.floor(mins) : Math.floor(mins - hours * 60);
  return `${hours} hours and ${minutes} minutes`;
}

export function formatMemberSince(value: string) {
  const d = parseSql(value);
  if (!Number.isFinite(d.getTime())) return "";
  return `${String(d.getMonth() + 1).padStart(2, "0")}/${d.getDate()}/${d.getFullYear()}`;
}

export function formatChatTime(value: string) {
  const d = parseSql(value);
  if (!Number.isFinite(d.getTime())) return "";
  let h = d.getHours();
  const ampm = h >= 12 ? "pm" : "am";
  h = h % 12;
  if (h === 0) h = 12;
  return `${h}:${String(d.getMinutes()).padStart(2, "0")} ${ampm}`;
}

export function distanceMiles(lat1: number, lon1: number, lat2: number, lon2: number) {
  const d = Math.sqrt(
    (69.1 * (lat2 - lat1)) ** 2 + (69.1 * (lon2 - lon1) * Math.cos(lat2 / 57.3)) ** 2
  );
  if (!Number.isFinite(d)) return 9999;
  return Math.floor(d);
}

export function avatarSrc(url: string | null | undefined) {
  if (!url) return "/images/no_user.gif";
  if (url.startsWith("/")) return url;
  return `/${url}`;
}

export function escapeHtml(value: string) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

export function splitDob(dob: string) {
  const [year, month, day] = dob.split("-").map((part) => Number(part));
  return {
    year: Number.isFinite(year) ? year : 1987,
    month: Number.isFinite(month) ? month : 1,
    day: Number.isFinite(day) ? day : 1,
  };
}
