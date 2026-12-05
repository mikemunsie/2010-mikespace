import { redirect } from "next/navigation";
import { ChatRoom } from "@/components/ChatRoom";
import { InfoBox, SiteFrame } from "@/components/SiteFrame";
import { requireUser } from "@/lib/auth";
import { isOnline } from "@/lib/format";
import { getUser } from "@/lib/queries";

export default async function ChatPage({
  searchParams,
}: {
  searchParams: Promise<{ user?: string }>;
}) {
  const me = await requireUser();
  const params = await searchParams;
  const themName = (params.user || "").toLowerCase();
  if (!themName || themName === me.username) redirect("/search");
  const them = getUser(themName);
  if (!them || !isOnline(them.last_action)) redirect("/search");

  return (
    <SiteFrame user={me}>
      <center>
        <InfoBox title="You are in a chat session:">
          This is the room where you and the user you selected will hold a conversation. A notification will be sent
          to the user for a chat invitation after you sent your first message. Be patient! It might be 30 seconds
          before they respond :)
        </InfoBox>
        <br />
        <ChatRoom me={me.username} them={them.username} />
      </center>
    </SiteFrame>
  );
}
