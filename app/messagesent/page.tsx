import { SiteFrame } from "@/components/SiteFrame";
import { requireUser } from "@/lib/auth";

export default async function MessageSentPage({
  searchParams,
}: {
  searchParams: Promise<{ user?: string }>;
}) {
  const user = await requireUser();
  const params = await searchParams;
  const to = params.user || "";
  return (
    <SiteFrame user={user}>
      <font size="6">Your message has been sent!</font>
      <br />
      <font size="3">
        Click here to return to their{" "}
        <a href={`/viewprofile?user=${encodeURIComponent(to)}`}>
          <font size="3">profile</font>
        </a>
        .
      </font>
    </SiteFrame>
  );
}
