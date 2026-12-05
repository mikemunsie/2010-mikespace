import { apiUser } from "@/lib/auth";
import { markRead } from "@/lib/queries";

export async function POST(request: Request) {
  const me = await apiUser();
  if (!me) return new Response("no", { status: 401 });
  const id = Number(new URL(request.url).searchParams.get("id"));
  if (Number.isFinite(id)) markRead(me.username, id);
  return new Response("ok");
}
