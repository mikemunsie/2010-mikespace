import fs from "fs";
import path from "path";
import type { DatabaseSync } from "node:sqlite";
import { formatSql } from "./format";

type ZipHit = {
  zip: number;
  city: string;
  state: string;
  longitude: number;
  latitude: number;
};

const ANCHORS = [76058, 75201, 78701, 10001, 90001, 60601, 94102, 98101];
const NAMES = [
  "Alfred",
  "Ben",
  "Chris",
  "Don",
  "Dawn",
  "Electra",
  "Fisher",
  "Gerad",
  "Josie",
  "Kwik",
  "Lucy",
  "Mars",
  "Nero",
  "Optimus",
  "Pancake",
  "Susie",
  "Tessa",
  "Tasha",
  "Unicorn",
  "Utopia",
  "Yippee",
  "Zebra",
  "Zondalin",
  "Hamburger",
  "Innovative",
  "Quarter",
];
const HEADLINES = [
  "New to MikeSpace!",
  "I am a headline and I make the news.",
  "Looking for people nearby.",
  "Just browsing around.",
  "This is my profile.",
];
const ABOUTS = [
  "This user has not filled out their profile.",
  "Ima computer based user. What else must you know?",
  "I live around here and wanted to try MikeSpace.",
  "Say hello if you are nearby.",
];
const CPU_IDS = [10595, 17044, 21402, 21637, 45590, 65753, 67539, 67655];

function parseCsvLine(line: string) {
  const out: string[] = [];
  let cur = "";
  let inQuotes = false;
  for (let i = 0; i < line.length; i++) {
    const c = line[i];
    if (inQuotes) {
      if (c === '"') {
        if (line[i + 1] === '"') {
          cur += '"';
          i++;
        } else {
          inQuotes = false;
        }
      } else {
        cur += c;
      }
    } else if (c === '"') {
      inQuotes = true;
    } else if (c === ",") {
      out.push(cur);
      cur = "";
    } else {
      cur += c;
    }
  }
  out.push(cur);
  return out;
}

function importZips(db: DatabaseSync) {
  const zipPath = path.join(process.cwd(), "admin", "zips.txt");
  if (!fs.existsSync(zipPath)) {
    throw new Error("Missing admin/zips.txt, so MikeSpace cannot look up zip codes.");
  }
  const insert = db.prepare(
    "INSERT INTO zipcodes (state_id, zip, state, city, longitude, latitude, density) VALUES (?, ?, ?, ?, ?, ?, ?)"
  );
  const lines = fs.readFileSync(zipPath, "utf8").split(/\r?\n/);
  db.exec("BEGIN");
  let count = 0;
  try {
    for (const raw of lines) {
      const line = raw.trim();
      if (!line) continue;
      const fields = parseCsvLine(line);
      if (fields.length < 6) continue;
      const zip = Number(fields[1]);
      const longitude = Number(fields[4]);
      const latitude = Number(fields[5]);
      if (!Number.isFinite(zip) || !Number.isFinite(longitude) || !Number.isFinite(latitude)) continue;
      insert.run(fields[0], zip, fields[2], fields[3], longitude, latitude, Number(fields[7] ?? 0) || 0);
      count++;
    }
    db.exec("COMMIT");
  } catch (error) {
    db.exec("ROLLBACK");
    throw error;
  }
  return count;
}

function daysAgo(days: number) {
  return formatSql(new Date(Date.now() - days * 86_400_000));
}

function minutesAgo(minutes: number) {
  return formatSql(new Date(Date.now() - minutes * 60_000));
}

function dobForAge(age: number) {
  return `${new Date().getFullYear() - age}-06-15`;
}

export function seedIfEmpty(db: DatabaseSync) {
  const zips = db.prepare("SELECT COUNT(*) AS c FROM zipcodes").get() as { c: number };
  let zipCount = zips.c;
  if (zipCount === 0) zipCount = importZips(db);

  const users = db.prepare("SELECT COUNT(*) AS c FROM users").get() as { c: number };
  if (users.c > 0) return;

  const insert = db.prepare(`
    INSERT INTO users (
      firstname, lastname, username, password, verifystring, verified, membersince,
      avatar_url, zip, longitude, latitude, last_action, headline, aboutme, general,
      gender, dateofbirth, city, state, email, lastpost,
      search_gender, search_maxmiles, search_agemin, search_agemax, search_sortby, search_results
    ) VALUES (?, ?, ?, ?, 'verified', 1, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, '18', '35', 'distance', '')
  `);

  const used = new Set<string>();
  let nameCursor = 0;
  let avatarCursor = 0;

  function claim(base: string) {
    let username = base.toLowerCase();
    if (!used.has(username)) {
      used.add(username);
      return username;
    }
    let n = 2;
    while (used.has(`${username}${n}`)) n++;
    username = `${username}${n}`;
    used.add(username);
    return username;
  }

  function nextName() {
    const name = NAMES[nameCursor % NAMES.length];
    nameCursor++;
    return name;
  }

  function add(options: {
    username: string;
    first: string;
    last: string;
    gender: "M" | "F";
    age: number;
    zip: ZipHit;
    avatar: string;
    headline: string;
    about: string;
    online: boolean;
    idleDays?: number;
    miles?: string;
    since?: string;
  }) {
    const since = options.since ?? "2010-05-01 12:00:00";
    const last = options.online ? formatSql() : daysAgo(options.idleDays ?? 4);
    insert.run(
      options.first.toLowerCase(),
      options.last.toLowerCase(),
      options.username,
      "mikespace",
      since,
      options.avatar,
      options.zip.zip,
      options.zip.longitude,
      options.zip.latitude,
      last,
      options.headline,
      options.about,
      options.online ? "demo-online" : "",
      options.gender,
      dobForAge(options.age),
      options.zip.city,
      options.zip.state,
      `${options.username}@mikespace.local`,
      since,
      options.gender === "M" ? "F" : "M",
      options.miles ?? "50"
    );
  }

  function zipOf(zip: number) {
    const row = db
      .prepare("SELECT zip, city, state, longitude, latitude FROM zipcodes WHERE zip = ? LIMIT 1")
      .get(zip) as ZipHit | undefined;
    if (!row) throw new Error(`Zip ${zip} is not in admin/zips.txt`);
    return row;
  }

  function nearby(zip: ZipHit) {
    return db
      .prepare(
        `SELECT zip, city, state, longitude, latitude FROM zipcodes
         WHERE ABS(latitude - ?) < 0.3 AND ABS(longitude - ?) < 0.35
         ORDER BY (latitude - ?) * (latitude - ?) + (longitude - ?) * (longitude - ?)
         LIMIT 12`
      )
      .all(zip.latitude, zip.longitude, zip.latitude, zip.latitude, zip.longitude, zip.longitude) as ZipHit[];
  }

  const home = zipOf(76058);
  const anchors = ANCHORS.map(zipOf);

  add({
    username: claim("munstrocity"),
    first: "Mike",
    last: "Munsie",
    gender: "M",
    age: 39,
    zip: home,
    avatar: "images/user_images/thumbs/munstrocity_avatar.jpg",
    headline: "Welcome to MikeSpace",
    about: "This is the local MikeSpace showcase. Browse people nearby, send a message, or hop into chat.",
    online: false,
    idleDays: 1,
    miles: "50",
    since: "2010-01-06 18:00:00",
  });

  add({
    username: claim("parishable"),
    first: "Parish",
    last: "Able",
    gender: "F",
    age: 27,
    zip: home,
    avatar: "images/user_images/thumbs/parishable_avatar.jpg",
    headline: "Just passing through Joshua.",
    about: "Sample profile so there is someone next door.",
    online: false,
    idleDays: 3,
    since: "2010-03-14 15:00:00",
  });

  const featured = [
    { username: "lucy", first: "Lucy", gender: "F" as const, age: 24 },
    { username: "dawn", first: "Dawn", gender: "F" as const, age: 29 },
    { username: "ben", first: "Ben", gender: "M" as const, age: 31 },
    { username: "chris", first: "Chris", gender: "M" as const, age: 22 },
  ];
  for (const person of featured) {
    nameCursor++;
    add({
      username: claim(person.username),
      first: person.first,
      last: nextName(),
      gender: person.gender,
      age: person.age,
      zip: home,
      avatar: `images/cpu_users/${avatarCursor++ % 10}.jpg`,
      headline: HEADLINES[avatarCursor % HEADLINES.length],
      about: ABOUTS[avatarCursor % ABOUTS.length],
      online: true,
    });
  }

  CPU_IDS.forEach((id, index) => {
    add({
      username: claim(`ima_cpu${id}`),
      first: NAMES[index % NAMES.length],
      last: NAMES[(index + 7) % NAMES.length],
      gender: index % 2 === 0 ? "F" : "M",
      age: 20 + index,
      zip: home,
      avatar: `images/user_images/thumbs/ima_cpu${id}_avatar.jpg`,
      headline: "I am a headline and I make the news.",
      about: "Ima computer based user. What else must you know?",
      online: true,
    });
  });

  anchors.forEach((zip, anchorIndex) => {
    const around = nearby(zip);
    const picks = around.length > 0 ? around : [zip];
    for (let i = 0; i < 3; i++) {
      const first = nextName();
      const spot = picks[(i + 1) % picks.length];
      add({
        username: claim(first),
        first,
        last: nextName(),
        gender: (anchorIndex + i) % 2 === 0 ? "F" : "M",
        age: 19 + ((anchorIndex * 3 + i) % 16),
        zip: spot,
        avatar: `images/cpu_users/${avatarCursor++ % 10}.jpg`,
        headline: HEADLINES[(anchorIndex + i) % HEADLINES.length],
        about: ABOUTS[(anchorIndex + i) % ABOUTS.length],
        online: false,
        idleDays: 2 + ((anchorIndex + i) % 10),
      });
    }
    if (zip.zip !== 76058) {
      const first = nextName();
      add({
        username: claim(first),
        first,
        last: nextName(),
        gender: anchorIndex % 2 === 0 ? "M" : "F",
        age: 23 + (anchorIndex % 8),
        zip,
        avatar: `images/cpu_users/${avatarCursor++ % 10}.jpg`,
        headline: HEADLINES[anchorIndex % HEADLINES.length],
        about: ABOUTS[anchorIndex % ABOUTS.length],
        online: true,
      });
    }
  });

  const now = formatSql();
  db.prepare(
    `INSERT INTO mail (from_user, to_user, subject, body, from_status, to_status, datet)
     VALUES (?, ?, ?, ?, 0, 0, ?)`
  ).run(
    "parishable",
    "munstrocity",
    "Hey neighbor",
    "Welcome back to MikeSpace.<br><br>Search still looks for people within a few miles of Joshua.",
    daysAgo(1)
  );
  db.prepare(
    `INSERT INTO mail (from_user, to_user, subject, body, from_status, to_status, datet)
     VALUES (?, ?, ?, ?, 0, 0, ?)`
  ).run(
    "lucy",
    "munstrocity",
    "Chat invitation from lucy",
    'Click <a href="/chat?user=lucy"><small>here</small></a> to chat!',
    minutesAgo(20)
  );
  db.prepare(
    `INSERT INTO mail (from_user, to_user, subject, body, from_status, to_status, datet)
     VALUES (?, ?, ?, ?, 0, 1, ?)`
  ).run("munstrocity", "parishable", "Re: Hey neighbor", "Good to see a familiar name on here.", daysAgo(1));

  const chat = db.prepare(
    "INSERT INTO chat (from_username, to_username, text, time) VALUES (?, ?, ?, ?)"
  );
  chat.run("lucy", "munstrocity", "hey, are you on?", minutesAgo(20));
  chat.run("munstrocity", "lucy", "yeah just looking at profiles", minutesAgo(18));
  chat.run("lucy", "munstrocity", "cool, the search page actually works", minutesAgo(16));

  const seeded = db.prepare("SELECT COUNT(*) AS c FROM users").get() as { c: number };
  console.log(`MikeSpace: ${zipCount} zip codes and ${seeded.c} profiles in data/mikespace.sqlite (${now})`);
}
