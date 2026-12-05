import type { ReactNode } from "react";
import { avatarSrc } from "@/lib/format";
import { randomUsers, unreadCount } from "@/lib/queries";
import type { User } from "@/lib/types";

export function InfoBox({ title, children }: { title: string; children: ReactNode }) {
  return (
    <table bgcolor="#eeeeee" cellPadding={6} cellSpacing={0} border={1} style={{ borderColor: "#aaaaaa" }}>
      <tbody>
        <tr>
          <td>
            <b>{title}</b>
            <br />
            <br />
            {children}
          </td>
        </tr>
      </tbody>
    </table>
  );
}

export function PlainText({ text }: { text: string }) {
  const lines = (text || "").split(/\r?\n/);
  return (
    <font size="2">
      {lines.map((line, index) => (
        <span key={index}>
          {index > 0 ? <br /> : null}
          {line}
        </span>
      ))}
    </font>
  );
}

export function SectionBar({ children }: { children: ReactNode }) {
  return (
    <table
      width="100%"
      cellPadding={0}
      cellSpacing={0}
      border={0}
      style={{ backgroundImage: "url(/images/bg.png)", backgroundRepeat: "repeat" }}
    >
      <tbody>
        <tr>
          <td height={30}>
            &nbsp;&nbsp;
            <font size="2">
              <b>{children}</b>
            </font>
          </td>
        </tr>
      </tbody>
    </table>
  );
}

function Copyright({ updated }: { updated: string }) {
  return (
    <>
      <hr style={{ border: "none", height: 1, background: "#aabbcc", color: "#aabbcc" }} />
      <font className="copyright">
        Last Updated {updated}
        <br />
        Site Maintained By Mike Munsie
        <br />
        &copy; 2010-2011 mikemunsie.com
      </font>
    </>
  );
}

function Nav({ user, unread }: { user: User | null; unread: number }) {
  return (
    <table>
      <tbody>
        <tr>
          <td width={80} align="center">
            <a href="/">Home</a>
          </td>
          <td width={user ? 60 : 80} align="center">
            <a href="/mail">Mail</a>
            {user && unread > 0 ? <font color="green"> ({unread})</font> : null}
          </td>
          <td width={80} align="center">
            <a href="/profile">Profile</a>
          </td>
          <td width={80} align="center">
            <a href="/search">Search</a>
          </td>
          <td width={80} align="center">
            <a href="/help">Help</a>
          </td>
          {user ? (
            <td width={80} align="center">
              <a href="/signout">
                <img src="/images/logout.gif" alt="Log out" style={{ border: 0 }} />
              </a>
            </td>
          ) : null}
        </tr>
      </tbody>
    </table>
  );
}

export function SiteFrame({
  user,
  updated = "May 1, 2010",
  children,
}: {
  user: User | null;
  updated?: string;
  children: ReactNode;
}) {
  const unread = user ? unreadCount(user.username) : 0;
  return (
    <table width="100%" style={{ height: "100%" }}>
      <tbody>
        <tr>
          <td align="center" valign="top">
            <table width={600} border={0} cellPadding={0} cellSpacing={0}>
              <tbody>
                <tr>
                  <td height={130} valign="top" align="center">
                    <img src="/images/title.png" alt="Mikespace" />
                  </td>
                </tr>
                <tr>
                  <td align="center" height={50} valign="top">
                    <Nav user={user} unread={unread} />
                  </td>
                </tr>
                <tr>
                  <td>{children}</td>
                </tr>
                <tr>
                  <td>
                    <Copyright updated={updated} />
                  </td>
                </tr>
              </tbody>
            </table>
          </td>
        </tr>
      </tbody>
    </table>
  );
}

export function FrontUsers() {
  const people = randomUsers(4, true);
  const cell = (index: number) => {
    const person = people[index];
    if (!person) return <td />;
    return (
      <td align="center">
        <a href={`/viewprofile?user=${encodeURIComponent(person.username)}`}>
          <img src={avatarSrc(person.avatar_url)} width={90} style={{ border: 0 }} alt="" />
        </a>
      </td>
    );
  };
  const name = (index: number) => {
    const person = people[index];
    if (!person) return <td />;
    return (
      <td align="center">
        <small>
          <a href={`/viewprofile?user=${encodeURIComponent(person.username)}`}>{person.username}</a>
        </small>
      </td>
    );
  };
  return (
    <table cellPadding={4}>
      <tbody>
        <tr>
          {cell(0)}
          {cell(1)}
        </tr>
        <tr>
          {name(0)}
          {name(1)}
        </tr>
        <tr>
          {cell(2)}
          {cell(3)}
        </tr>
        <tr>
          {name(2)}
          {name(3)}
        </tr>
      </tbody>
    </table>
  );
}
