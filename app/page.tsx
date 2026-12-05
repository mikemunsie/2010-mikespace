import { redirect } from "next/navigation";
import { login } from "@/lib/actions";
import { optionalUser } from "@/lib/auth";
import { FrontUsers, InfoBox, SiteFrame } from "@/components/SiteFrame";

export default async function HomePage({
  searchParams,
}: {
  searchParams: Promise<{ e?: string; username?: string }>;
}) {
  const user = await optionalUser();
  if (user) redirect("/whatsnew");
  const params = await searchParams;
  const username = params.username || "";
  const error =
    params.e === "verify"
      ? "This account is awaiting verification."
      : params.e === "bad"
        ? "Username / Password error! Please try again."
        : "";

  return (
    <SiteFrame user={null}>
      <table width="100%">
        <tbody>
          <tr>
            <td valign="top">
              <InfoBox title="Welcome to Mikespace!">
                This website is an example of a social network using PHP and MySQL to allow users to create a profile
                and browse users within their area.
                <br />
                <br />
                <a href="/signup">Click here to create your account!</a>
                <br />
              </InfoBox>
              <br />
              <form action={login} name="login_form">
                {error ? (
                  <p>
                    <b>
                      <font color="#ff0000">{error}</font>
                    </b>
                  </p>
                ) : null}
                <table border={0} cellSpacing={1}>
                  <tbody>
                    <tr>
                      <td valign="top" align="left">
                        <font size="2">Username:</font>
                      </td>
                      <td valign="top" align="left">
                        <input type="text" name="username" size={20} defaultValue={username} />
                      </td>
                    </tr>
                    <tr>
                      <td valign="top" align="left">
                        <font size="2">Password:</font>
                      </td>
                      <td valign="top" align="left">
                        <input type="password" name="password" autoComplete="off" size={20} />
                      </td>
                    </tr>
                  </tbody>
                </table>
                <a href="/lostpassword">
                  <font size="2">Lost Your Password?</font>
                </a>
                <br />
                <br />
                <input type="submit" value="Log In" />
                <br />
                <br />
                <font size="2">Local demo: munstrocity / mikespace</font>
              </form>
            </td>
            <td width={20} />
            <td align="right" valign="top">
              <FrontUsers />
            </td>
          </tr>
        </tbody>
      </table>
    </SiteFrame>
  );
}
