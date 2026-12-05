import { NextResponse } from "next/server";
import { loginUser } from "@/lib/auth";
import { getUser, insertMail, verifyUser } from "@/lib/queries";

function redirectTo(request: Request, pathname: string) {
  const host = request.headers.get("x-forwarded-host") || request.headers.get("host") || "127.0.0.1:3000";
  const proto = request.headers.get("x-forwarded-proto") || "http";
  return NextResponse.redirect(`${proto}://${host}${pathname}`);
}

export async function GET(request: Request) {
  const url = new URL(request.url);
  const username = (url.searchParams.get("username") || "").toLowerCase();
  const verify = url.searchParams.get("verify") || "";
  const user = getUser(username);
  if (!user || user.verified === 1 || user.verifystring !== verify) {
    return redirectTo(request, "/");
  }

  verifyUser(username);
  insertMail(
    "munstrocity",
    username,
    "Welcome to MikeSpace!",
    "Hope you enjoy your experience and have fun browsing! WOOT!"
  );
  await loginUser(username);
  return redirectTo(request, "/whatsnew");
}
