import { InfoBox, SiteFrame } from "@/components/SiteFrame";
import { requireUser } from "@/lib/auth";
import { avatarSrc } from "@/lib/format";
import { randomUsers } from "@/lib/queries";

export default async function WhatsNewPage() {
  const user = await requireUser();
  const people = randomUsers(12, false);
  const rows: (typeof people)[] = [];
  for (let i = 0; i < people.length; i += 6) rows.push(people.slice(i, i + 6));

  return (
    <SiteFrame user={user}>
      <InfoBox title="Who is using MikeSpace?:">
        Welcome to MikeSpace! This is my beta social networking site that allows you to maintain a profile and view
        other profiles based on your search criteria. This page shows some users selected at random. Feel free to
        browse for users in your area{" "}
        <a href="/search">
          <font size="2">here</font>
        </a>
        .
      </InfoBox>
      <br />
      <center>
        <table>
          <tbody>
            {rows.map((row, index) => (
              <tr key={index}>
                {row.map((person) => (
                  <td key={person.username} width={90} height={90} align="center">
                    <a href={`/viewprofile?user=${encodeURIComponent(person.username)}`}>
                      <img src={avatarSrc(person.avatar_url)} alt="" style={{ border: 0 }} />
                    </a>
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </center>
    </SiteFrame>
  );
}
