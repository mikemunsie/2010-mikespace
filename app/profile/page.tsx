import { InfoBox, PlainText, SectionBar, SiteFrame } from "@/components/SiteFrame";
import { requireUser } from "@/lib/auth";
import { ageFromDob, avatarSrc, formatMemberSince } from "@/lib/format";
import { absoluteUrl } from "@/lib/url";

export default async function ProfilePage() {
  const user = await requireUser();
  const url = await absoluteUrl(`/viewprofile?user=${encodeURIComponent(user.username)}`);
  return (
    <SiteFrame user={user}>
      <InfoBox title="You are viewing your profile:">
        This is what your profile looks like to the public. If you would like to edit your profile, click{" "}
        <a href="/editprofile">
          <font size="2">here</font>
        </a>
        .
      </InfoBox>
      <br />
      <font size="5">{user.username}</font>
      <br />
      <table border={0} cellPadding={2} width="100%">
        <tbody>
          <tr>
            <td valign="top" align="left">
              <table cellSpacing={0} border={1} cellPadding={3} style={{ borderColor: "#aabbcc" }}>
                <tbody>
                  <tr>
                    <td>
                      <img width={90} src={avatarSrc(user.avatar_url)} alt="" style={{ border: 0 }} />
                    </td>
                  </tr>
                </tbody>
              </table>
            </td>
            <td valign="top" width="100%">
              <font size="2" color="#0286CA">
                &quot;<b>{user.headline}</b>&quot;
              </font>
              <br />
              <img src="/images/onlinenow.gif" alt="Online now" />
              <font size="2">
                <font color="#555555">
                  {ageFromDob(user.dateofbirth)} / {user.gender}
                  <br />
                  {user.city}, {user.state}
                  <br />
                  <font color="#555555">Member Since:</font> {formatMemberSince(user.membersince)}
                </font>
              </font>
              <br />
              <br />
              <img src="/images/send_message.gif" alt="Send message" />
            </td>
          </tr>
          <tr>
            <td colSpan={2}>
              <br />
              <SectionBar>MikeSpace URL:</SectionBar>
              <br />
              <a href={url}>
                <font size="2">{url}</font>
              </a>
              <br />
              <br />
              <SectionBar>About Me:</SectionBar>
              <br />
              <PlainText text={user.aboutme} />
            </td>
          </tr>
        </tbody>
      </table>
    </SiteFrame>
  );
}
