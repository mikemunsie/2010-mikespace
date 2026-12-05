import { redirect } from "next/navigation";
import { SiteFrame } from "@/components/SiteFrame";
import { optionalUser } from "@/lib/auth";

export default async function VerifyEmailPage({
  searchParams,
}: {
  searchParams: Promise<{ username?: string; verify?: string }>;
}) {
  const user = await optionalUser();
  if (user) redirect("/whatsnew");
  const params = await searchParams;
  const username = params.username || "";
  const verify = params.verify || "";
  const link =
    username && verify
      ? `/verifyaccount?username=${encodeURIComponent(username)}&verify=${encodeURIComponent(verify)}`
      : "";

  return (
    <SiteFrame user={null}>
      <center>
        <img src="/images/verifyemail.jpg" alt="Verify email" />
      </center>
      <br />
      <font size="3">
        Thank you for taking the time and registering with MikeSpace.com! For security reasons, a verification code
        has been sent to your email address. You will need to follow the instructions in order to finish registration
        with this site.
        <br />
        <br />
        {link ? (
          <>
            Local showcase, so nothing is emailed.{" "}
            <a href={link}>Click here to verify your account.</a>
          </>
        ) : null}
      </font>
    </SiteFrame>
  );
}
