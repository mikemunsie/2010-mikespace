import { createHmac, timingSafeEqual } from "crypto";
import { cookies } from "next/headers";

const SECRET = "mikespace-local-showcase";

function sign(payload: string) {
  return createHmac("sha256", SECRET).update(payload).digest("base64url");
}

function safeEqual(a: string, b: string) {
  const left = Buffer.from(a);
  const right = Buffer.from(b);
  if (left.length !== right.length) return false;
  return timingSafeEqual(left, right);
}

export async function getSessionUsername() {
  const jar = await cookies();
  const raw = jar.get("mikespace")?.value;
  if (!raw) return null;
  const dot = raw.lastIndexOf(".");
  if (dot <= 0) return null;
  const payload = raw.slice(0, dot);
  const sig = raw.slice(dot + 1);
  if (!safeEqual(sign(payload), sig)) return null;
  try {
    const data = JSON.parse(Buffer.from(payload, "base64url").toString("utf8")) as { u?: string };
    return data.u || null;
  } catch {
    return null;
  }
}

export async function setSession(username: string) {
  const payload = Buffer.from(JSON.stringify({ u: username })).toString("base64url");
  const jar = await cookies();
  jar.set("mikespace", `${payload}.${sign(payload)}`, {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
  });
}

export async function clearSession() {
  const jar = await cookies();
  jar.set("mikespace", "", { httpOnly: true, sameSite: "lax", path: "/", maxAge: 0 });
}
