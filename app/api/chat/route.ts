import { apiUser } from "@/lib/auth";
import { chatHistory, chatSince, getUser, sendChat } from "@/lib/queries";

export async function POST(request: Request) {
  const me = await apiUser();
  if (!me) return Response.json({ error: "auth" }, { status: 401 });

  const body = (await request.json().catch(() => null)) as {
    action?: string;
    withUser?: string;
    afterId?: number;
    text?: string;
  } | null;
  if (!body || typeof body.withUser !== "string") return Response.json({ error: "bad" }, { status: 400 });

  const them = body.withUser.toLowerCase();
  if (them === me.username || !getUser(them)) return Response.json({ error: "bad" }, { status: 400 });

  if (body.action === "history") return Response.json({ messages: chatHistory(me.username, them) });
  if (body.action === "poll") return Response.json({ messages: chatSince(me.username, them, Number(body.afterId) || 0) });
  if (body.action === "send") {
    const text = String(body.text || "").trim().slice(0, 1000);
    if (!text) return Response.json({ messages: [] });
    const line = sendChat(me.username, them, text);
    return Response.json({ messages: line ? [line] : [] });
  }
  return Response.json({ error: "bad" }, { status: 400 });
}
