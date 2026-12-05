import { redirect } from "next/navigation";
import { SignupForm } from "@/components/SignupForm";
import { FrontUsers, InfoBox, SiteFrame } from "@/components/SiteFrame";
import { optionalUser } from "@/lib/auth";

export default async function SignupPage() {
  const user = await optionalUser();
  if (user) redirect("/whatsnew");
  return (
    <SiteFrame user={null} updated="January 6, 2010">
      <table width="100%">
        <tbody>
          <tr>
            <td valign="top">
              <InfoBox title="Become A Registered User Of MikeSpace">
                When you become a registered user of MikeSpace you get access to all of the site&apos;s features.
                Including:
                <br />
                <br />
                <ul>
                  <li>Create and manage your own profile</li>
                  <li>Search various profiles within your area</li>
                  <li>Send and receive personal messages</li>
                </ul>
              </InfoBox>
              <br />
              <SignupForm />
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
