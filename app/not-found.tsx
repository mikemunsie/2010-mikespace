import { SiteFrame } from "@/components/SiteFrame";
import { optionalUser } from "@/lib/auth";

export default async function NotFound() {
  const user = await optionalUser();
  return (
    <SiteFrame user={user}>
      <b>That page is not on MikeSpace.</b>
    </SiteFrame>
  );
}
