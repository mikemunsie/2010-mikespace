import { runSearch } from "@/lib/actions";
import { FrontUsers, InfoBox, SiteFrame } from "@/components/SiteFrame";
import { requireUser } from "@/lib/auth";
import { avatarSrc, isOnline, lastOnlineText } from "@/lib/format";
import { searchUsers } from "@/lib/queries";

export default async function SearchPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string }>;
}) {
  const user = await requireUser();
  const params = await searchParams;
  let page = Number(params.page || 1);
  if (!Number.isFinite(page) || page < 1 || page > 100) page = 1;
  const result = searchUsers(user, page);

  return (
    <SiteFrame user={user}>
      <table width="100%">
        <tbody>
          <tr>
            <td valign="top">
              <InfoBox title="Search Users:">
                This website is an example of a social network using PHP and MySQL to allow users to create a profile
                and browse users within their area.
                <br />
              </InfoBox>
              <br />
              <form action={runSearch}>
                <input type="hidden" name="search_flag" value="true" />
                <table>
                  <tbody>
                    <tr>
                      <td>Gender:</td>
                      <td>
                        <select name="gender" defaultValue={user.search_gender === "F" ? "F" : "M"}>
                          <option value="M">Male</option>
                          <option value="F">Female</option>
                        </select>
                      </td>
                    </tr>
                    <tr>
                      <td>Age:</td>
                      <td>
                        <input type="text" name="age_min" defaultValue={user.search_agemin} size={2} /> -{" "}
                        <input type="text" size={2} name="age_max" defaultValue={user.search_agemax} />
                      </td>
                    </tr>
                    <tr>
                      <td>Within:</td>
                      <td>
                        <input type="text" size={2} name="miles" defaultValue={user.search_maxmiles} /> Miles
                      </td>
                    </tr>
                    <tr>
                      <td>Sort By:</td>
                      <td>
                        <select name="sortby" defaultValue={user.search_sortby || "distance"}>
                          <option value="distance">Distance</option>
                          <option value="age">Age</option>
                          <option value="last_action">Last Online</option>
                        </select>
                      </td>
                    </tr>
                    <tr>
                      <td colSpan={2}>
                        <br />
                        <input type="submit" value="Search" style={{ width: 200 }} />
                      </td>
                    </tr>
                  </tbody>
                </table>
              </form>
            </td>
            <td width={20} />
            <td align="right" valign="top">
              <FrontUsers />
            </td>
          </tr>
          <tr>
            <td colSpan={3}>
              <br />
              Found a total of <b>{result.total}</b> results
              <br />
              <br />
              {result.rows.map((person) => {
                const online = isOnline(person.last_action);
                return (
                  <div key={person.id}>
                    <table
                      width="100%"
                      bgcolor={person.username === user.username ? "#aaffff" : "lightblue"}
                      border={0}
                      cellSpacing={0}
                      cellPadding={5}
                    >
                      <tbody>
                        <tr>
                          <td width={170}>
                            <table>
                              <tbody>
                                <tr>
                                  <td>
                                    <small>
                                      <a href={`/viewprofile?user=${encodeURIComponent(person.username)}`}>
                                        {person.username}
                                      </a>
                                    </small>
                                  </td>
                                  <td>
                                    {online ? (
                                      <a href={`/chat?user=${encodeURIComponent(person.username)}`}>
                                        <img src="/images/chat.gif" alt="Chat" style={{ border: 0 }} />
                                      </a>
                                    ) : null}
                                  </td>
                                </tr>
                              </tbody>
                            </table>
                            Age: <font color="#555555">{person.age}</font>
                            <br />
                            City:{" "}
                            <font color="#555555">
                              {person.city}, {person.state}
                            </font>
                            <br />
                            Last Online:{" "}
                            <font color="#555555">
                              {online ? <img src="/images/onlinenow.gif" alt="Online now" /> : lastOnlineText(person.last_action)}
                            </font>
                            <br />
                            Distance = <font color="#555555">{person.distance}</font>
                          </td>
                          <td align="center">
                            <b>{person.headline}</b>
                          </td>
                          <td align="right" width={100}>
                            <a href={`/viewprofile?user=${encodeURIComponent(person.username)}`}>
                              <img src={avatarSrc(person.avatar_url)} alt="" style={{ border: 0 }} />
                            </a>
                          </td>
                        </tr>
                      </tbody>
                    </table>
                    <br />
                  </div>
                );
              })}
              {Array.from({ length: result.totalPages }, (_, index) => {
                const n = index + 1;
                if (n === page) {
                  return (
                    <font key={n} size="2">
                      [&nbsp;<u>{n}</u>&nbsp;]
                    </font>
                  );
                }
                return (
                  <a key={n} style={{ textDecoration: "none" }} href={`/search?page=${n}`}>
                    <font size="2">
                      [&nbsp;<u>{n}</u>&nbsp;]
                    </font>
                  </a>
                );
              })}
            </td>
          </tr>
        </tbody>
      </table>
    </SiteFrame>
  );
}
