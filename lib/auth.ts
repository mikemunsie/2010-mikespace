import { redirect } from "next/navigation";
import { isOnline } from "./format";
import { getUser, touch } from "./queries";
import { getSessionUsername, setSession } from "./session";
import type { User } from "./types";

async function loadActiveUser() {
  const username = await getSessionUsername();
  if (!username) return null;
  const user = getUser(username);
  if (!user || user.verified !== 1 || !isOnline(user.last_action)) return null;
  touch(user.username);
  return getUser(user.username) ?? null;
}

export async function optionalUser() {
  return loadActiveUser();
}

export async function requireUser(): Promise<User> {
  const user = await loadActiveUser();
  if (!user) redirect("/");
  return user;
}

export async function apiUser() {
  return loadActiveUser();
}

export async function loginUser(username: string) {
  touch(username);
  await setSession(username);
}
