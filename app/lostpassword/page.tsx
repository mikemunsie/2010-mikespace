import { redirect } from "next/navigation";
import { LostPasswordForm } from "@/components/LostPasswordForm";
import { SiteFrame } from "@/components/SiteFrame";
import { optionalUser } from "@/lib/auth";

export default async function LostPasswordPage() {
  const user = await optionalUser();
  if (user) redirect("/whatsnew");
  return (
    <SiteFrame user={null}>
      <center>
        <img src="/images/lostpassword.jpg" alt="Lost password" />
      </center>
      <br />
      <LostPasswordForm email="" />
    </SiteFrame>
  );
}
