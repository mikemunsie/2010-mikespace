import { updateProfile, uploadAvatar } from "@/lib/actions";
import { InfoBox, SiteFrame } from "@/components/SiteFrame";
import { requireUser } from "@/lib/auth";
import { MONTHS, MIN_BIRTH_YEAR, avatarSrc, maxBirthYear, splitDob } from "@/lib/format";

export default async function EditProfilePage({
  searchParams,
}: {
  searchParams: Promise<{ notice?: string; error?: string; upload?: string }>;
}) {
  const user = await requireUser();
  const params = await searchParams;
  const dob = splitDob(user.dateofbirth);
  const lastYear = Math.max(maxBirthYear(), dob.year);
  const years = [];
  for (let year = MIN_BIRTH_YEAR; year <= lastYear; year++) years.push(year);

  return (
    <SiteFrame user={user}>
      <form encType="multipart/form-data">
        <InfoBox title="You are editing your profile:">
          If you would like to view your profile, click{" "}
          <a href="/profile">
            <font size="2">here</font>
          </a>
          .
        </InfoBox>
        <br />
        <font size="5">{user.username}</font>
        <br />
        {params.notice ? <font color="blue">{params.notice}</font> : null}
        {params.notice ? (
          <>
            <br />
            <br />
          </>
        ) : null}
        <table border={0} cellPadding={2} width="100%">
          <tbody>
            <tr>
              <td valign="top" align="left">
                <table cellSpacing={0} border={1} cellPadding={3} style={{ borderColor: "#aabbcc" }}>
                  <tbody>
                    <tr>
                      <td>
                        <img width={90} src={avatarSrc(user.avatar_url)} alt="" style={{ border: 0 }} />
                      </td>
                    </tr>
                  </tbody>
                </table>
              </td>
              <td width="100%">
                <table border={0}>
                  <tbody>
                    <tr>
                      <td>Headline:</td>
                      <td>
                        <input type="text" name="headline" size={30} defaultValue={user.headline} />
                      </td>
                    </tr>
                    <tr>
                      <td valign="top">About Me:</td>
                      <td>
                        <textarea name="aboutme" rows={7} cols={50} style={{ fontFamily: "arial", fontSize: "10pt" }} defaultValue={user.aboutme} />
                      </td>
                    </tr>
                    <tr>
                      <td height={20} />
                    </tr>
                    <tr>
                      <td>Birthdate:</td>
                      <td>
                        <select name="birthmonth" defaultValue={String(dob.month)}>
                          {MONTHS.map((month, index) => (
                            <option key={month} value={index + 1}>
                              {month}
                            </option>
                          ))}
                        </select>
                        <select name="birthday" defaultValue={String(dob.day)}>
                          {Array.from({ length: 31 }, (_, index) => (
                            <option key={index + 1} value={index + 1}>
                              {index + 1}
                            </option>
                          ))}
                        </select>
                        <select name="birthyear" defaultValue={String(dob.year)}>
                          {years.map((year) => (
                            <option key={year} value={year}>
                              {year}
                            </option>
                          ))}
                        </select>
                      </td>
                    </tr>
                    <tr>
                      <td>First Name:</td>
                      <td>
                        <input type="text" name="firstname" defaultValue={user.firstname} />
                      </td>
                    </tr>
                    <tr>
                      <td>Last Name:</td>
                      <td>
                        <input type="text" name="lastname" defaultValue={user.lastname} />
                      </td>
                    </tr>
                    <tr>
                      <td>Zip:</td>
                      <td>
                        <input type="text" name="zip" size={5} defaultValue={String(user.zip)} />
                        &nbsp;
                        <font color="red">
                          <small>{params.error || ""}</small>
                        </font>
                      </td>
                    </tr>
                    <tr>
                      <td>Avatar:</td>
                      <td>
                        {params.upload ? (
                          <small>
                            <font color="red">{params.upload}</font>
                          </small>
                        ) : null}
                        <input name="file_up" type="file" />
                        <button type="submit" formAction={uploadAvatar}>
                          Upload Image
                        </button>
                        <br />
                        <small>** The file type must be of .jpg or .gif, and no larger than 500k.</small>
                      </td>
                    </tr>
                    <tr>
                      <td height={30} valign="bottom" colSpan={2}>
                        <button type="submit" formAction={updateProfile}>
                          Update Profile
                        </button>
                      </td>
                    </tr>
                  </tbody>
                </table>
              </td>
            </tr>
          </tbody>
        </table>
      </form>
    </SiteFrame>
  );
}
