"use client";

import { useActionState, type FormEvent } from "react";
import { lostPassword } from "@/lib/actions";

function validEmail(str: string) {
  const at = str.indexOf("@");
  if (at <= 0 || at === str.length - 1) return false;
  if (str.indexOf("@", at + 1) !== -1) return false;
  if (str.includes(" ")) return false;
  const dot = str.indexOf(".", at + 2);
  if (dot === -1 || dot === str.length - 1) return false;
  if (str[at - 1] === "." || str[at + 1] === ".") return false;
  return true;
}

export function LostPasswordForm({ email }: { email: string }) {
  const [state, action] = useActionState(lostPassword, { error: "", email });

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    const form = event.currentTarget;
    const input = form.elements.namedItem("email") as HTMLInputElement;
    if (!validEmail(input.value)) {
      event.preventDefault();
      input.style.background = "#ddeeff";
      alert("Please enter a valid email address.\n");
    }
  }

  return (
    <form method="POST" action={action} name="newaccount_form" onSubmit={onSubmit} noValidate>
      <input type="hidden" name="cmd" value="lostpassword" />
      {state.error ? (
        <>
          <font color="red">
            <b>{state.error}</b>
          </font>
          <br />
        </>
      ) : null}
      <br />
      Don&apos;t worry, just give mike your email and he will send you your information.
      <br />
      <br />
      <table border={0} cellSpacing={1}>
        <tbody>
          <tr>
            <td align="left" width={50}>
              <font size="2">
                <b>Email:</b>
              </font>
            </td>
            <td align="left">
              <font size="2">
                <input type="text" name="email" size={20} maxLength={50} defaultValue={state.email} />
                &nbsp;&nbsp;
                <input type="submit" value="Get Account Information" name="B1" />
              </font>
            </td>
          </tr>
        </tbody>
      </table>
    </form>
  );
}
