import { PlainText, SectionBar, SiteFrame } from "@/components/SiteFrame";
import { optionalUser } from "@/lib/auth";
import { ageFromDob, avatarSrc, formatMemberSince, isOnline, lastOnlineText } from "@/lib/format";
import { getUser } from "@/lib/queries";
import { absoluteUrl } from "@/lib/url";

export default async function ViewProfilePage({
  searchParams,
}: {
  searchParams: Promise<{ user?: string }>;
}) {
  const viewer = await optionalUser();
  const params = await searchParams;
  const requested = (params.user || "").toLowerCase();
  const found = requested ? getUser(requested) : undefined;
  const profile = found
    ? found
    : {
        username: "Error!",
        avatar_url: "images/no_user.gif",
        gender: "M",
        aboutme: "There is no user by this profile name.",
        headline: "User does not exist.",
        dateofbirth: "1910-01-01",
        state: "TX",
        city: "Uknown",
        membersince: "2010-01-01 00:00:00",
        last_action: "2010-01-01 00:00:00",
      };
  const online = found ? isOnline(found.last_action) : false;
  const url = await absoluteUrl(`/viewprofile?user=${encodeURIComponent(profile.username)}`);

  return (
    <SiteFrame user={viewer} updated="January 6, 2010">
      <table>
        <tbody>
          <tr>
            <td>
              <font size="5">{profile.username}</font>
            </td>
            <td>
              {online ? (
                <a href={`/chat?user=${encodeURIComponent(profile.username)}`}>
                  <img src="/images/chat.gif" alt="Chat" style={{ border: 0 }} />
                </a>
              ) : null}
            </td>
          </tr>
        </tbody>
      </table>
      <table border={0} cellPadding={2} width="100%">
        <tbody>
          <tr>
            <td valign="top" align="left">
              <table cellSpacing={0} border={1} cellPadding={3} style={{ borderColor: "#aabbcc" }}>
                <tbody>
                  <tr>
                    <td>
                      <img width={90} src={avatarSrc(profile.avatar_url)} alt="" style={{ border: 0 }} />
                    </td>
                  </tr>
                </tbody>
              </table>
            </td>
            <td valign="top" width="100%">
              <font size="2" color="#0286CA">
                &quot;<b>{profile.headline}</b>&quot;
              </font>
              <br />
              <font size="2">
                <font color="#555555">
                  {online ? <img src="/images/onlinenow.gif" alt="Online now" /> : `Last Online: ${lastOnlineText(profile.last_action)}`}
                  <br />
                  {found ? ageFromDob(found.dateofbirth) : 1000} / {profile.gender}
                  <br />
                  {profile.city}, {profile.state}
                  <br />
                  <font color="#555555">Member Since:</font> {formatMemberSince(profile.membersince)}
                </font>
              </font>
              <br />
              <br />
              <a href={`/sendmessage?user=${encodeURIComponent(profile.username)}`}>
                <img src="/images/send_message.gif" alt="Send message" style={{ border: 0 }} />
              </a>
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
              <PlainText text={profile.aboutme} />
            </td>
          </tr>
        </tbody>
      </table>
    </SiteFrame>
  );
}
