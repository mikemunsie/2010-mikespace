"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import type { ChatLine } from "@/lib/types";

function Line({ line, mine }: { line: ChatLine; mine: boolean }) {
  if (mine) {
    return (
      <div>
        <small>
          <font color="gray">
            [<u>{line.from}</u> {line.timeLabel}]
          </font>
        </small>{" "}
        - &quot;<font color="gray">{line.text}</font>&quot;
      </div>
    );
  }
  return (
    <div>
      <small>
        <font color="green">
          [<u>{line.from}</u> {line.timeLabel}]
        </font>
      </small>{" "}
      - &quot;<font color="black">{line.text}</font>&quot;
    </div>
  );
}

export function ChatRoom({ me, them }: { me: string; them: string }) {
  const [previous, setPrevious] = useState<ChatLine[]>([]);
  const [live, setLive] = useState<ChatLine[]>([]);
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const seen = useRef<Set<number>>(new Set());
  const box = useRef<HTMLDivElement>(null);
  const afterId = useRef(0);

  function remember(lines: ChatLine[]) {
    const fresh = lines.filter((line) => {
      if (seen.current.has(line.id)) return false;
      seen.current.add(line.id);
      return true;
    });
    if (fresh.length > 0) afterId.current = fresh[fresh.length - 1].id;
    return fresh;
  }

  useEffect(() => {
    const el = box.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [previous, live]);

  useEffect(() => {
    let stopped = false;
    let timer: ReturnType<typeof setInterval> | undefined;

    async function pull(action: "history" | "poll") {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action, withUser: them, afterId: afterId.current }),
      });
      if (stopped) return;
      if (response.status === 401) {
        setError("Your session expired. Head back to the home page and log in again.");
        return;
      }
      if (!response.ok) return;
      const data = (await response.json()) as { messages: ChatLine[] };
      const messages = data.messages || [];
      if (action === "history") {
        for (const line of messages) seen.current.add(line.id);
        if (messages.length > 0) afterId.current = messages[messages.length - 1].id;
        setPrevious(messages);
      } else {
        const fresh = remember(messages);
        if (fresh.length > 0) setLive((current) => [...current, ...fresh]);
      }
      setError("");
    }

    void pull("history")
      .then(() => {
        if (stopped) return;
        timer = setInterval(() => {
          void pull("poll").catch(() => setError("Could not reach the chat server."));
        }, 7000);
      })
      .catch(() => setError("Could not reach the chat server."));

    return () => {
      stopped = true;
      if (timer) clearInterval(timer);
    };
  }, [them]);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const chat = text.trim();
    if (!chat || busy) return;
    setBusy(true);
    setText("");
    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "send", withUser: them, text: chat }),
      });
      if (response.status === 401) {
        setError("Your session expired. Head back to the home page and log in again.");
        return;
      }
      const data = (await response.json()) as { messages: ChatLine[] };
      const fresh = remember(data.messages || []);
      if (fresh.length > 0) setLive((current) => [...current, ...fresh]);
    } catch {
      setError("Could not send that message.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <form name="f1" onSubmit={onSubmit}>
        <table
          style={{ fontSize: 12, border: "1px solid midnightblue" }}
          width={450}
          cellSpacing={0}
          cellPadding={8}
        >
          <tbody>
            <tr>
              <td colSpan={2}>
                <div ref={box} style={{ overflow: "auto", width: 450, height: 200, background: "white" }}>
                  Your chat with:{" "}
                  <b>
                    <a href={`/viewprofile?user=${encodeURIComponent(them)}`}>{them}</a>
                  </b>
                  <hr />
                  {previous.length > 0 ? (
                    <>
                      <i>-- Previous Messages --</i>
                      <br />
                      {previous.map((line) => (
                        <Line key={line.id} line={line} mine={line.from === me} />
                      ))}
                      <i>-- End of Previous Messages --</i>
                      <br />
                      <br />
                    </>
                  ) : null}
                  {live.map((line) => (
                    <Line key={line.id} line={line} mine={line.from === me} />
                  ))}
                </div>
              </td>
            </tr>
            <tr>
              <td align="left">Text:</td>
              <td>
                <input type="text" name="chat" size={30} value={text} onChange={(event) => setText(event.target.value)} />{" "}
                <input type="submit" name="submit_btn" value="Submit" disabled={busy} />
              </td>
            </tr>
          </tbody>
        </table>
      </form>
      {error ? (
        <>
          <br />
          <font color="red">{error}</font>
        </>
      ) : null}
    </>
  );
}
