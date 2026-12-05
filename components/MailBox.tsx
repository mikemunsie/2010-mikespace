"use client";

import { Fragment, useState } from "react";
import type { MailRow } from "@/lib/types";

export function MailBox({ messages, sent }: { messages: MailRow[]; sent: boolean }) {
  const [open, setOpen] = useState<Record<number, boolean>>({});
  const [status, setStatus] = useState<Record<number, string>>({});

  async function toggle(message: MailRow) {
    const next = !open[message.id];
    setOpen((current) => ({ ...current, [message.id]: next }));
    const currentStatus = status[message.id] || message.status;
    if (next && !sent && currentStatus === "Unread") {
      await fetch(`/api/readmail?id=${message.id}`, { method: "POST" });
      setStatus((current) => ({ ...current, [message.id]: "Read" }));
    }
  }

  return (
    <table width="100%" cellPadding={5} cellSpacing={0} border={0}>
      <tbody>
        <tr style={{ backgroundColor: "#ddeeff" }}>
          <td width={30} />
          <td width={100}>
            <b>{sent ? "To" : "From"}</b>
          </td>
          <td align="center">
            <b>Subject</b>
          </td>
          <td width={100} align="right">
            <b>Status</b>
          </td>
        </tr>
        <tr>
          <td colSpan={4} height={5} />
        </tr>
        {messages.map((message) => {
          const label = status[message.id] || message.status;
          const href = sent
            ? `/mail?check=sent&action=delete&id=${message.id}`
            : `/mail?action=delete&id=${message.id}`;
          return (
            <Fragment key={message.id}>
              <tr>
                <td width={30}>
                  <a href={href}>
                    <img src="/images/delete.gif" alt="Delete" style={{ border: 0 }} />
                  </a>
                </td>
                <td width={100}>
                  <a href={`/viewprofile?user=${encodeURIComponent(message.person)}`}>
                    <small>{message.person}</small>
                  </a>
                </td>
                <td align="center">
                  <a
                    href={`#mail-${message.id}`}
                    onClick={(event) => {
                      event.preventDefault();
                      void toggle(message);
                    }}
                  >
                    <small>
                      <b>
                        <font color="black">{message.subject}</font>
                      </b>
                    </small>
                  </a>
                </td>
                <td align="right">
                  <small>
                    <font color="green">{label}</font>
                  </small>
                </td>
              </tr>
              <tr>
                <td colSpan={4}>
                  {open[message.id] ? (
                    <table cellPadding={4} cellSpacing={0} width="100%">
                      <tbody>
                        <tr>
                          <td>
                            <small dangerouslySetInnerHTML={{ __html: message.body }} />
                          </td>
                        </tr>
                      </tbody>
                    </table>
                  ) : null}
                </td>
              </tr>
            </Fragment>
          );
        })}
        <tr>
          <td colSpan={4} height={5} />
        </tr>
        <tr style={{ backgroundColor: "#ddeeff" }}>
          <td width={30} />
          <td width={100}>
            <b>{sent ? "To" : "From"}</b>
          </td>
          <td align="center">
            <b>Subject</b>
          </td>
          <td width={100} align="right">
            <b>Status</b>
          </td>
        </tr>
      </tbody>
    </table>
  );
}
