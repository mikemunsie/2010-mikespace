"use server";

import fs from "fs/promises";
import path from "path";
import { redirect } from "next/navigation";
import { requireUser } from "./auth";
import { maxBirthYear } from "./format";
import { escapeHtml } from "./format";
import {
  createUser,
  findZip,
  getUser,
  getUserByEmail,
  insertMail,
  saveAvatar,
  saveProfile,
  saveSearch,
} from "./queries";
import { loginUser } from "./auth";
import type { LostPasswordState, SignupState } from "./types";
import { clampBirth, cleanText, usernameProblem, validEmail } from "./validate";

function verifyString() {
  const chars = "abcdefghij123456789";
  const len = 10 + Math.floor(Math.random() * 11);
  let out = "";
  for (let i = 0; i < len; i++) out += chars[Math.floor(Math.random() * chars.length)];
  return out;
}

export async function login(formData: FormData) {
  const username = cleanText(String(formData.get("username") || "")).toLowerCase();
  const password = String(formData.get("password") || "").trim();
  const back = `/?username=${encodeURIComponent(username)}`;
  if (username.length <= 2 || password.length <= 2) redirect(back);

  const user = getUser(username);
  if (!user) redirect(`${back}&e=bad`);
  if (user.verified === 0) redirect(`${back}&e=verify`);
  if (user.password !== password) redirect(`${back}&e=bad`);

  await loginUser(user.username);
  redirect("/whatsnew");
}

export async function signup(_prev: SignupState, formData: FormData): Promise<SignupState> {
  const next: SignupState = {
    error: "",
    attempt: _prev.attempt + 1,
    username: cleanText(String(formData.get("username") || "")).toLowerCase(),
    firstName: cleanText(String(formData.get("first_name") || "")).toLowerCase(),
    lastName: cleanText(String(formData.get("last_name") || "")).toLowerCase(),
    email: cleanText(String(formData.get("email") || "")).toLowerCase(),
    zip: String(formData.get("zip") || "").trim(),
    gender: String(formData.get("gender") || "M"),
    birthmonth: String(formData.get("birthmonth") || "1"),
    birthday: String(formData.get("birthday") || "1"),
    birthyear: String(formData.get("birthyear") || "1990"),
  };
  const password = String(formData.get("password") || "");
  const confirm = String(formData.get("confirmpassword") || "");

  const problem = usernameProblem(next.username);
  if (problem) return { ...next, error: problem };
  if (!/^[a-z]+$/.test(next.firstName) || !/^[a-z]+$/.test(next.lastName)) {
    return { ...next, error: "Please enter a real name." };
  }
  if (password !== confirm) return { ...next, error: "Password and Confirm password do not match." };
  if (!/^[0-9a-zA-Z_]+$/.test(password)) {
    return { ...next, error: "Password must only contain letters, numbers or underscores." };
  }
  if (!validEmail(next.email)) return { ...next, error: "Please enter a valid email address." };
  if (getUser(next.username) || getUserByEmail(next.email)) {
    return { ...next, error: "Username Already Taken. Please try again." };
  }
  if (!/^\d{5}$/.test(next.zip)) return { ...next, error: "Please enter a valid zip code." };
  const zip = findZip(Number(next.zip));
  if (!zip) return { ...next, error: "Please enter a valid zip code." };

  const gender = next.gender === "F" ? "F" : "M";
  const dateofbirth = clampBirth(Number(next.birthyear), Number(next.birthmonth), Number(next.birthday), maxBirthYear());
  const token = verifyString();
  createUser({
    firstname: next.firstName,
    lastname: next.lastName,
    username: next.username,
    password,
    verifystring: token,
    avatar_url: `images/cpu_users/${Math.floor(Math.random() * 10)}.jpg`,
    zip,
    gender,
    dateofbirth,
    email: next.email,
  });
  redirect(`/verifyemail?username=${encodeURIComponent(next.username)}&verify=${encodeURIComponent(token)}`);
}

export async function lostPassword(_prev: LostPasswordState, formData: FormData): Promise<LostPasswordState> {
  const email = cleanText(String(formData.get("email") || "")).toLowerCase();
  if (!validEmail(email)) return { email, error: "Please enter a valid email address." };
  const user = getUserByEmail(email);
  if (!user) return { email, error: "Email was not found.  Please try again." };
  redirect(`/passwordsent?email=${encodeURIComponent(email)}`);
}

export async function updateProfile(formData: FormData) {
  const me = await requireUser();
  const headline = String(formData.get("headline") || "").slice(0, 100);
  const aboutme = String(formData.get("aboutme") || "").slice(0, 5000);
  const firstname = cleanText(String(formData.get("firstname") || ""));
  const lastname = cleanText(String(formData.get("lastname") || ""));
  const zipText = String(formData.get("zip") || "").trim();
  const dateofbirth = clampBirth(
    Number(formData.get("birthyear")),
    Number(formData.get("birthmonth")),
    Number(formData.get("birthday")),
    maxBirthYear()
  );

  if (!/^\d{5}$/.test(zipText)) {
    redirect("/editprofile?error=" + encodeURIComponent("Please enter a valid zip code."));
  }
  const zip = findZip(Number(zipText));
  if (!zip) redirect("/editprofile?error=" + encodeURIComponent("Please enter a valid zip code."));

  saveProfile(me.username, {
    firstname,
    lastname,
    latitude: zip.latitude,
    longitude: zip.longitude,
    city: zip.city,
    state: zip.state,
    zip: zip.zip,
    aboutme,
    headline,
    dateofbirth,
  });
  redirect("/editprofile?notice=" + encodeURIComponent("Your Profile has been updated!"));
}

export async function uploadAvatar(formData: FormData) {
  const me = await requireUser();
  const file = formData.get("file_up");
  if (!(file instanceof File) || file.size === 0) {
    redirect("/editprofile?upload=" + encodeURIComponent("Your uploaded file must be of JPG or GIF. Other file types are not allowed."));
  }
  const problems: string[] = [];
  if (file.size > 500_000) problems.push("Your uploaded file size is more than 500k! Please reduce the file size.");
  const type = file.type;
  const jpeg = type === "image/jpeg" || type === "image/pjpeg" || type === "image/jpg";
  const gif = type === "image/gif";
  if (!jpeg && !gif) problems.push("Your uploaded file must be of JPG or GIF. Other file types are not allowed.");
  if (problems.length > 0) {
    redirect("/editprofile?upload=" + encodeURIComponent(problems.join(" ")));
  }

  const ext = gif ? "gif" : "jpg";
  const filename = `${me.username}_avatar.${ext}`;
  const dir = path.join(process.cwd(), "public", "images", "user_images", "thumbs");
  await fs.mkdir(dir, { recursive: true });
  await fs.writeFile(path.join(dir, filename), Buffer.from(await file.arrayBuffer()));
  saveAvatar(me.username, `images/user_images/thumbs/${filename}`);
  redirect("/editprofile?upload=" + encodeURIComponent("File uploaded ok!"));
}

export async function sendMail(formData: FormData) {
  const me = await requireUser();
  const to = cleanText(String(formData.get("user") || "")).toLowerCase();
  const subject = String(formData.get("subject") || "").trim();
  const body = String(formData.get("body") || "").trim();
  if (!getUser(to)) redirect("/whatsnew");
  if (to.length <= 2 || subject.length <= 2 || body.length <= 2) {
    redirect(`/sendmessage?user=${encodeURIComponent(to)}`);
  }
  insertMail(me.username, to, subject.slice(0, 100), escapeHtml(body).replace(/\r?\n/g, "<br>"));
  redirect(`/messagesent?user=${encodeURIComponent(to)}`);
}

export async function runSearch(formData: FormData) {
  const me = await requireUser();
  let gender = String(formData.get("gender") || "M");
  if (gender !== "M" && gender !== "F") gender = "M";
  let ageMin = Number(formData.get("age_min"));
  let ageMax = Number(formData.get("age_max"));
  if (!Number.isFinite(ageMin) || ageMin < 18 || ageMin > 99) ageMin = 18;
  if (!Number.isFinite(ageMax) || ageMax < 18 || ageMax > 99) ageMax = 35;
  let miles = Number(formData.get("miles"));
  if (!Number.isFinite(miles)) miles = 35;
  if (miles > 9000) miles = 9000;
  if (miles < 0) miles = 35;
  let sortby = String(formData.get("sortby") || "distance");
  if (sortby !== "distance" && sortby !== "last_action" && sortby !== "age") sortby = "distance";
  saveSearch(me.username, {
    search_gender: gender,
    search_agemin: String(ageMin),
    search_agemax: String(ageMax),
    search_maxmiles: String(miles),
    search_sortby: sortby,
  });
  redirect("/search");
}
