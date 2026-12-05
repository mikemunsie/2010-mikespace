import { redirect } from "next/navigation";
import { MailBox } from "@/components/MailBox";
import { InfoBox, SiteFrame } from "@/components/SiteFrame";
import { requireUser } from "@/lib/auth";
import { deleteMail, listMail } from "@/lib/queries";

export default async function MailPage({
  searchParams,
}: {
  searchParams: Promise<{ check?: string; action?: string; id?: string }>;
}) {
  const user = await requireUser();
  const params = await searchParams;
  const sent = params.check === "sent";
  if (params.action === "delete") {
    const id = Number(params.id);
    if (Number.isFinite(id)) deleteMail(user.username, id, sent);
    redirect(sent ? "/mail?check=sent" : "/mail");
  }
  const messages = listMail(user.username, sent);

  return (
    <SiteFrame user={user}>
      <InfoBox title="Mail:">
        Here you can check all the messages you have received and sent. Just choose the category and view your mail!s
        <br />
      </InfoBox>
      <br />
      <font size="6">
        {sent ? (
          <>
            <a href="/mail">
              <font size="6">Received</font>
            </a>{" "}
            | <font size="6">Sent</font>
          </>
        ) : (
          <>
            <font size="6">Received</font> |{" "}
            <a href="/mail?check=sent">
              <font size="6">Sent</font>
            </a>
          </>
        )}
      </font>
      <br />
      <br />
      <MailBox messages={messages} sent={sent} />
    </SiteFrame>
  );
}
