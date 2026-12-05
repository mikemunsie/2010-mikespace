import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { getSessionUsername } from "@/lib/session";

export async function GET(request: Request) {
  const username = await getSessionUsername();
  if (!username) {
    const host = request.headers.get("x-forwarded-host") || request.headers.get("host") || "127.0.0.1:3000";
    const proto = request.headers.get("x-forwarded-proto") || "http";
    return NextResponse.redirect(`${proto}://${host}/`);
  }

  const jar = await cookies();
  jar.set("mikespace", "", { httpOnly: true, sameSite: "lax", path: "/", maxAge: 0 });

  const html = `<!DOCTYPE html>
<html>
<head>
<title>Signout of your Account</title>
<link rel="stylesheet" href="/style.css">
<meta http-equiv="refresh" content="3;url=/">
</head>
<body>
<img src="/images/title.png" alt="Mikespace">
<br><br>
<font size="2">
Successfully Signed Out... Redirecting to Index Page in 3 Seconds.
<br><br>
If Page does not load, <a href="/"><font size="2">Click Here</font></a> to return.
</font>
</body>
</html>`;

  return new Response(html, { headers: { "content-type": "text/html; charset=utf-8" } });
}
