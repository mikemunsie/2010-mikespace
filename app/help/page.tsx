import { FrontUsers, InfoBox, SiteFrame } from "@/components/SiteFrame";
import { optionalUser } from "@/lib/auth";

export default async function HelpPage() {
  const user = await optionalUser();
  return (
    <SiteFrame user={user}>
      <table width="100%">
        <tbody>
          <tr>
            <td valign="top">
              <InfoBox title="What is this MikeSpace?">
                MikeSpace is my first attempt at creating a social networking site that allows users to manage their
                own profile, search users within so many miles of their location, and send and recieve messages. The
                idea is simple but yet paves the way of many more projects to come!
                <br />
                <br />
                <a href="/signup">
                  <font size="2">Click here to create your account!</font>
                </a>
                <br />
                <br />
                <i>
                  <u>Home</u>
                </i>{" "}
                - Users get to see the latest news and users.
                <br />
                <br />
                <i>
                  <u>Profile</u>
                </i>{" "}
                - View and edit your public profile.
                <br />
                <br />
                <i>
                  <u>Mail</u>
                </i>{" "}
                - View your messages sent from other users.
                <br />
                <br />
                <i>
                  <u>Search</u>
                </i>{" "}
                - Find users located near you.
                <br />
                <br />
                All you need is an email address and you can get started today! Keep things simple right?
              </InfoBox>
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
