import { redirect } from "next/navigation";
import { SiteFrame } from "@/components/SiteFrame";
import { optionalUser } from "@/lib/auth";
import { getUserByEmail } from "@/lib/queries";

export default async function PasswordSentPage({
  searchParams,
}: {
  searchParams: Promise<{ email?: string }>;
}) {
  const user = await optionalUser();
  if (user) redirect("/whatsnew");
  const params = await searchParams;
  const account = params.email ? getUserByEmail(params.email) : undefined;
  return (
    <SiteFrame user={null}>
      <center>
        <img src="/images/passwordsent.jpg" alt="Password sent" />
      </center>
      <br />
      <font size="3">
        Your password has been sent to the email address provided. Thank you for using MikeSpace!
        <br />
        <br />
        {account ? (
          <>
            Local showcase, so nothing is emailed. Username: <b>{account.username}</b> Password: <b>{account.password}</b>
          </>
        ) : null}
      </font>
    </SiteFrame>
  );
}
