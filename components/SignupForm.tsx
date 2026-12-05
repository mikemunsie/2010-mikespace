"use client";

import { useActionState, type FormEvent } from "react";
import { signup } from "@/lib/actions";
import { MONTHS, MIN_BIRTH_YEAR, maxBirthYear } from "@/lib/format";
import { emptySignup } from "@/lib/types";

function validEmail(str: string) {
  const at = str.indexOf("@");
  const dot = str.indexOf(".");
  if (at <= 0 || at === str.length - 1) return false;
  if (dot <= 0 || dot === str.length - 1) return false;
  if (str.indexOf("@", at + 1) !== -1) return false;
  if (str[at - 1] === "." || str[at + 1] === ".") return false;
  if (str.indexOf(".", at + 2) === -1) return false;
  if (str.includes(" ")) return false;
  return true;
}

export function SignupForm() {
  const [state, action] = useActionState(signup, emptySignup);
  const years = [];
  for (let year = MIN_BIRTH_YEAR; year <= maxBirthYear(); year++) years.push(year);

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    const form = event.currentTarget;
    const field = (name: string) => form.elements.namedItem(name) as HTMLInputElement;
    const username = field("username");
    const password = field("password");
    const confirm = field("confirmpassword");
    const email = field("email");
    const first = field("first_name");
    const last = field("last_name");
    const zip = field("zip");
    let error = "";
    const mark = (input: HTMLInputElement) => {
      input.style.background = "#ddeeff";
    };

    if (username.value.length < 4) {
      mark(username);
      error += "Username must have 4 or more characters.\n";
    }
    if (!/^[0-9a-zA-Z_]+$/.test(username.value)) {
      mark(username);
      error += "Username must only contain letters, numbers or underscores.\n";
    }
    if (error === "" && password.value !== confirm.value) {
      mark(password);
      mark(confirm);
      error += "Password and Confirm password do not match.\n";
    }
    if (error === "" && !/^[0-9a-zA-Z_]+$/.test(password.value)) {
      mark(password);
      error += "Password must only contain letters, numbers or underscores.\n";
    }
    if (!validEmail(email.value)) {
      mark(email);
      error += "Please enter a valid email address.\n";
    }
    if (!/^[a-zA-Z]+$/.test(first.value)) {
      mark(first);
      error += "First Name must only contain letters.\n";
    }
    if (!/^[a-zA-Z]+$/.test(last.value)) {
      mark(last);
      error += "Last Name must only contain letters.\n";
    }
    if (!/^[0-9]+$/.test(zip.value) || zip.value.length < 5) {
      mark(zip);
      error += "Zip code must contain only numbers and have at least 5 digits.\n";
    }
    if (error) {
      event.preventDefault();
      alert(error);
    }
  }

  return (
    <form action={action} name="newaccount_form" onSubmit={onSubmit} key={state.attempt} noValidate>
      <input type="hidden" name="cmd" value="newaccount" />
      <table border={0} cellSpacing={1}>
        <tbody>
          {state.error ? (
            <tr>
              <td colSpan={2}>
                <font color="red">
                  <b>{state.error}</b>
                </font>
                <br />
                <br />
              </td>
            </tr>
          ) : null}
          <tr>
            <td valign="top" align="left">
              <font size="2">Username:</font>
            </td>
            <td valign="top" align="left">
              <font size="2">
                <input type="text" name="username" size={20} maxLength={50} defaultValue={state.username} />
                <br />
                <small>* Must be 4 or more characters</small>
              </font>
            </td>
          </tr>
          <tr>
            <td height={30}>Birthdate:</td>
            <td>
              <select name="birthmonth" defaultValue={state.birthmonth}>
                {MONTHS.map((month, index) => (
                  <option key={month} value={index + 1}>
                    {month}
                  </option>
                ))}
              </select>
              <select name="birthday" defaultValue={state.birthday}>
                {Array.from({ length: 31 }, (_, index) => (
                  <option key={index + 1} value={index + 1}>
                    {index + 1}
                  </option>
                ))}
              </select>
              <select name="birthyear" defaultValue={state.birthyear}>
                {years.map((year) => (
                  <option key={year} value={year}>
                    {year}
                  </option>
                ))}
              </select>
            </td>
          </tr>
          <tr>
            <td height={30}>
              <font size="2">First Name:</font>
            </td>
            <td>
              <input type="text" name="first_name" defaultValue={state.firstName} />
            </td>
          </tr>
          <tr>
            <td height={30}>
              <font size="2">Last Name:</font>
            </td>
            <td>
              <input type="text" name="last_name" defaultValue={state.lastName} />
            </td>
          </tr>
          <tr>
            <td height={30}>
              <font size="2">Gender:</font>
            </td>
            <td>
              <select name="gender" defaultValue={state.gender}>
                <option value="M">Male</option>
                <option value="F">Female</option>
              </select>
            </td>
          </tr>
          <tr>
            <td height={30}>Zip:</td>
            <td>
              <input type="text" size={6} name="zip" defaultValue={state.zip} />
            </td>
          </tr>
          <tr>
            <td height={30} valign="top" align="left">
              <font size="2">Email:</font>
            </td>
            <td valign="top" align="left">
              <font size="2">
                <input type="text" name="email" size={20} maxLength={50} defaultValue={state.email} />
              </font>
            </td>
          </tr>
          <tr>
            <td height={30} valign="top" align="left">
              <font size="2">Password:</font>
            </td>
            <td valign="top" align="left">
              <font size="2">
                <input type="password" name="password" size={20} maxLength={20} />
              </font>
            </td>
          </tr>
          <tr>
            <td height={30} valign="top" align="left">
              <font size="2">Confirm Password:</font>
            </td>
            <td valign="top" align="left">
              <font size="2">
                <input type="password" name="confirmpassword" size={20} maxLength={20} />
              </font>
            </td>
          </tr>
        </tbody>
      </table>
      <br />
      <input type="submit" value="Create New Account" name="B1" />
    </form>
  );
}
