import { headers } from "next/headers";

export async function absoluteUrl(pathname: string) {
  const headerList = await headers();
  const host = headerList.get("x-forwarded-host") || headerList.get("host") || "localhost:3000";
  const proto = headerList.get("x-forwarded-proto") || "http";
  return `${proto}://${host}${pathname}`;
}
