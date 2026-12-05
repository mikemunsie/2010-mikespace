export type User = {
  id: number;
  firstname: string;
  lastname: string;
  username: string;
  password: string;
  verifystring: string;
  verified: number;
  membersince: string;
  avatar_url: string;
  zip: number;
  longitude: number;
  latitude: number;
  last_action: string;
  headline: string;
  aboutme: string;
  general: string;
  gender: string;
  dateofbirth: string;
  city: string;
  state: string;
  email: string;
  search_gender: string;
  search_maxmiles: string;
  search_agemin: string;
  search_agemax: string;
  search_sortby: string;
  search_results: string;
  lastpost: string;
};

export type ZipRow = {
  zip: number;
  city: string;
  state: string;
  longitude: number;
  latitude: number;
};

export type MailRow = {
  id: number;
  person: string;
  subject: string;
  body: string;
  status: string;
};

export type ChatLine = {
  id: number;
  from: string;
  text: string;
  time: string;
  timeLabel: string;
};

export type SignupState = {
  error: string;
  attempt: number;
  username: string;
  firstName: string;
  lastName: string;
  email: string;
  zip: string;
  gender: string;
  birthmonth: string;
  birthday: string;
  birthyear: string;
};

export const emptySignup: SignupState = {
  error: "",
  attempt: 0,
  username: "",
  firstName: "",
  lastName: "",
  email: "",
  zip: "",
  gender: "M",
  birthmonth: "1",
  birthday: "1",
  birthyear: "1990",
};

export type LostPasswordState = {
  error: string;
  email: string;
};
