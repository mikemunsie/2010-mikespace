import { redirect } from "next/navigation";
import { sendMail } from "@/lib/actions";
import { SiteFrame } from "@/components/SiteFrame";
import { requireUser } from "@/lib/auth";
import { ageFromDob, avatarSrc, formatMemberSince, isOnline, lastOnlineText } from "@/lib/format";
import { getUser } from "@/lib/queries";

export default async function SendMessagePage({
  searchParams,
}: {
  searchParams: Promise<{ user?: string }>;
}) {
  const me = await requireUser();
  const params = await searchParams;
  const toName = (params.user || "").toLowerCase();
  const to = getUser(toName);
  if (!to) redirect("/whatsnew");
  const online = isOnline(to.last_action);

  return (
    <SiteFrame user={me}>
      <form action={sendMail}>
        <input type="hidden" name="user" value={to.username} />
        <font size="5">{to.username}</font>
        <br />
        <table border={0} cellPadding={2} width="100%">
          <tbody>
            <tr>
              <td valign="top" align="left">
                <table cellSpacing={0} border={1} cellPadding={3} style={{ borderColor: "#aabbcc" }}>
                  <tbody>
                    <tr>
                      <td>
                        <img width={90} src={avatarSrc(to.avatar_url)} alt="" style={{ border: 0 }} />
                      </td>
                    </tr>
                  </tbody>
                </table>
              </td>
              <td valign="top" width="100%">
                <font size="3">
                  <font color="#555555">
                    {online ? <img src="/images/onlinenow.gif" alt="Online now" /> : `Last Online: ${lastOnlineText(to.last_action)}`}
                    <br />
                    {ageFromDob(to.dateofbirth)} / {to.gender}
                    <br />
                    {to.city}, {to.state}
                    <br />
                    <font color="#555555">Member Since:</font> {formatMemberSince(to.membersince)}
                  </font>
                </font>
              </td>
            </tr>
            <tr>
              <td colSpan={2}>
                <hr style={{ border: "none", height: 1, background: "#aabbcc" }} />
                <table width="100%">
                  <tbody>
                    <tr>
                      <td width={60}>
                        <b>Subject:</b>
                      </td>
                      <td>
                        <input type="text" name="subject" size={20} defaultValue="Hi!" />
                      </td>
                    </tr>
                    <tr>
                      <td colSpan={2}>
                        <textarea name="body" rows={10} style={{ width: "100%", fontFamily: "arial", fontSize: "9pt" }} />
                      </td>
                    </tr>
                  </tbody>
                </table>
                <br />
                <input type="submit" value="Send Message" />
              </td>
            </tr>
          </tbody>
        </table>
      </form>
    </SiteFrame>
  );
}
