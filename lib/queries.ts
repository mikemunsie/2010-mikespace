import type { SQLInputValue } from "node:sqlite";
import { getDb } from "./db";
import {
  ageFromDob,
  distanceMiles,
  formatChatTime,
  formatSql,
  minutesSince,
} from "./format";
import type { ChatLine, MailRow, User, ZipRow } from "./types";

function one<T>(sql: string, ...params: SQLInputValue[]) {
  return getDb().prepare(sql).get(...params) as T | undefined;
}

export function getUser(username: string) {
  return one<User>("SELECT * FROM users WHERE username = ?", username.toLowerCase());
}

export function getUserByEmail(email: string) {
  return one<User>("SELECT * FROM users WHERE email = ?", email.toLowerCase());
}

export function findZip(zip: number) {
  return one<ZipRow>(
    "SELECT zip, city, state, longitude, latitude FROM zipcodes WHERE zip = ? LIMIT 1",
    zip
  );
}

export function touch(username: string) {
  getDb().prepare("UPDATE users SET last_action = ? WHERE username = ?").run(formatSql(), username);
}

export function randomUsers(limit: number, verifiedOnly: boolean) {
  const sql = verifiedOnly
    ? "SELECT username, avatar_url FROM users WHERE verified = 1 ORDER BY RANDOM() LIMIT ?"
    : "SELECT username, avatar_url FROM users ORDER BY RANDOM() LIMIT ?";
  return getDb().prepare(sql).all(limit) as { username: string; avatar_url: string }[];
}

export function createUser(input: {
  firstname: string;
  lastname: string;
  username: string;
  password: string;
  verifystring: string;
  avatar_url: string;
  zip: ZipRow;
  gender: string;
  dateofbirth: string;
  email: string;
}) {
  const now = formatSql();
  getDb()
    .prepare(
      `INSERT INTO users (
        firstname, lastname, username, password, verifystring, verified, membersince,
        avatar_url, zip, longitude, latitude, last_action, headline, aboutme, general,
        gender, dateofbirth, city, state, email, lastpost,
        search_gender, search_maxmiles, search_agemin, search_agemax, search_sortby, search_results
      ) VALUES (?, ?, ?, ?, ?, 0, ?, ?, ?, ?, ?, ?, 'New to MikeSpace!', 'This user has not filled out their profile.', '', ?, ?, ?, ?, ?, ?, ?, '35', '18', '35', 'distance', '')`
    )
    .run(
      input.firstname,
      input.lastname,
      input.username,
      input.password,
      input.verifystring,
      now,
      input.avatar_url,
      input.zip.zip,
      input.zip.longitude,
      input.zip.latitude,
      now,
      input.gender,
      input.dateofbirth,
      input.zip.city,
      input.zip.state,
      input.email,
      now,
      input.gender === "M" ? "F" : "M"
    );
}

export function verifyUser(username: string) {
  getDb().prepare("UPDATE users SET verified = 1, last_action = ? WHERE username = ?").run(formatSql(), username);
}

export function saveProfile(
  username: string,
  fields: {
    firstname: string;
    lastname: string;
    latitude: number;
    longitude: number;
    city: string;
    state: string;
    zip: number;
    aboutme: string;
    headline: string;
    dateofbirth: string;
  }
) {
  getDb()
    .prepare(
      `UPDATE users
       SET firstname = ?, lastname = ?, latitude = ?, longitude = ?, city = ?, state = ?, zip = ?, aboutme = ?, headline = ?, dateofbirth = ?
       WHERE username = ?`
    )
    .run(
      fields.firstname,
      fields.lastname,
      fields.latitude,
      fields.longitude,
      fields.city,
      fields.state,
      fields.zip,
      fields.aboutme,
      fields.headline,
      fields.dateofbirth,
      username
    );
}

export function saveAvatar(username: string, avatarUrl: string) {
  getDb().prepare("UPDATE users SET avatar_url = ? WHERE username = ?").run(avatarUrl, username);
}

export function saveSearch(
  username: string,
  fields: {
    search_gender: string;
    search_agemin: string;
    search_agemax: string;
    search_maxmiles: string;
    search_sortby: string;
  }
) {
  getDb()
    .prepare(
      `UPDATE users
       SET search_gender = ?, search_agemin = ?, search_agemax = ?, search_maxmiles = ?, search_sortby = ?
       WHERE username = ?`
    )
    .run(
      fields.search_gender,
      fields.search_agemin,
      fields.search_agemax,
      fields.search_maxmiles,
      fields.search_sortby,
      username
    );
}

export type SearchHit = User & { age: number; distance: number; mins: number };

export function searchUsers(me: User, page: number) {
  const perPage = 10;
  const gender = me.search_gender === "F" ? "F" : "M";
  const ageMin = clamp(Number(me.search_agemin), 18, 99, 18);
  const ageMax = clamp(Number(me.search_agemax), 18, 99, 35);
  let miles = Number(me.search_maxmiles);
  if (!Number.isFinite(miles)) miles = 35;
  if (miles > 9000) miles = 9000;
  if (miles < 0) miles = 35;
  const sort = me.search_sortby === "age" || me.search_sortby === "last_action" ? me.search_sortby : "distance";
  const now = Date.now();
  const rows = getDb().prepare("SELECT * FROM users").all() as User[];
  let results: SearchHit[] = rows
    .map((user) => ({
      ...user,
      age: ageFromDob(user.dateofbirth, now),
      distance: distanceMiles(me.latitude, me.longitude, user.latitude, user.longitude),
      mins: minutesSince(user.last_action, now),
    }))
    .filter((user) => user.gender === gender && user.distance <= miles && user.age >= ageMin && user.age <= ageMax);

  results.sort((a, b) => {
    if (sort === "age") return a.age - b.age || a.distance - b.distance;
    if (sort === "last_action") return a.mins - b.mins;
    return a.distance - b.distance || a.username.localeCompare(b.username);
  });
  if (results.length > 3000) results = results.slice(0, 3000);
  const total = results.length;
  const totalPages = total === 0 ? 0 : Math.ceil(total / perPage);
  const start = (page - 1) * perPage;
  return { total, totalPages, page, rows: results.slice(start, start + perPage) };
}

function clamp(value: number, min: number, max: number, fallback: number) {
  if (!Number.isFinite(value) || value < min || value > max) return fallback;
  return value;
}

export function unreadCount(username: string) {
  const row = one<{ c: number }>("SELECT COUNT(*) AS c FROM mail WHERE to_user = ? AND to_status = 0", username);
  return row?.c ?? 0;
}

export function listMail(username: string, sent: boolean): MailRow[] {
  if (sent) {
    const rows = getDb()
      .prepare(
        "SELECT id, to_user, subject, body, to_status FROM mail WHERE from_user = ? AND from_status = 0 ORDER BY datet DESC"
      )
      .all(username) as { id: number; to_user: string; subject: string; body: string; to_status: number }[];
    return rows.map((row) => ({
      id: row.id,
      person: row.to_user,
      subject: row.subject,
      body: row.body,
      status: row.to_status === 0 ? "Unread" : row.to_status === 1 ? "Read" : "Deleted",
    }));
  }
  const rows = getDb()
    .prepare(
      "SELECT id, from_user, subject, body, to_status FROM mail WHERE to_user = ? AND to_status != 2 ORDER BY datet DESC"
    )
    .all(username) as { id: number; from_user: string; subject: string; body: string; to_status: number }[];
  return rows.map((row) => ({
    id: row.id,
    person: row.from_user,
    subject: row.subject,
    body: row.body,
    status: row.to_status === 0 ? "Unread" : "Read",
  }));
}

export function insertMail(from: string, to: string, subject: string, body: string) {
  getDb()
    .prepare(
      "INSERT INTO mail (from_user, to_user, subject, body, from_status, to_status, datet) VALUES (?, ?, ?, ?, 0, 0, ?)"
    )
    .run(from, to, subject, body, formatSql());
}

export function markRead(username: string, id: number) {
  const row = one<{ from_user: string; to_user: string }>("SELECT from_user, to_user FROM mail WHERE id = ?", id);
  if (!row || row.to_user !== username || row.from_user === username) return;
  getDb().prepare("UPDATE mail SET to_status = 1 WHERE id = ?").run(id);
}

export function deleteMail(username: string, id: number, sent: boolean) {
  const row = one<{ from_user: string; to_user: string }>("SELECT from_user, to_user FROM mail WHERE id = ?", id);
  if (!row) return;
  if (sent) {
    if (row.from_user !== username) return;
    getDb().prepare("UPDATE mail SET from_status = 1 WHERE id = ?").run(id);
    return;
  }
  if (row.to_user !== username) return;
  getDb().prepare("UPDATE mail SET to_status = 2 WHERE id = ?").run(id);
}

export function chatHistory(me: string, them: string): ChatLine[] {
  const rows = getDb()
    .prepare(
      `SELECT id, from_username, text, time FROM chat
       WHERE (from_username = ? AND to_username = ?) OR (from_username = ? AND to_username = ?)
       ORDER BY id DESC LIMIT 12`
    )
    .all(me, them, them, me) as { id: number; from_username: string; text: string; time: string }[];
  return rows.reverse().map(toLine);
}

export function chatSince(me: string, them: string, afterId: number): ChatLine[] {
  const rows = getDb()
    .prepare(
      `SELECT id, from_username, text, time FROM chat
       WHERE id > ? AND ((from_username = ? AND to_username = ?) OR (from_username = ? AND to_username = ?))
       ORDER BY id ASC`
    )
    .all(afterId, me, them, them, me) as { id: number; from_username: string; text: string; time: string }[];
  return rows.map(toLine);
}

function toLine(row: { id: number; from_username: string; text: string; time: string }): ChatLine {
  return {
    id: row.id,
    from: row.from_username,
    text: row.text,
    time: row.time,
    timeLabel: formatChatTime(row.time),
  };
}

export function sendChat(from: string, to: string, text: string) {
  const previous = one<{ time: string }>(
    "SELECT time FROM chat WHERE from_username = ? AND to_username = ? ORDER BY id DESC LIMIT 1",
    from,
    to
  );
  const stale =
    !previous || Date.now() - new Date(previous.time.replace(" ", "T")).getTime() > 15 * 60_000;
  if (stale) {
    insertMail(
      from,
      to,
      `Chat invitation from ${from}`,
      `Click <a href="/chat?user=${encodeURIComponent(from)}"><small>here</small></a> to chat!`
    );
  }
  const info = getDb()
    .prepare("INSERT INTO chat (from_username, to_username, text, time) VALUES (?, ?, ?, ?)")
    .run(from, to, text, formatSql());
  const id = Number(info.lastInsertRowid);
  const row = one<{ id: number; from_username: string; text: string; time: string }>(
    "SELECT id, from_username, text, time FROM chat WHERE id = ?",
    id
  );
  return row ? toLine(row) : null;
}
