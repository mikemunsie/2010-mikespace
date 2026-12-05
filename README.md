# MikeSpace

It's 2010 and I decided to create a social networking site. Oh boi.

![MikeSpace home page](images/Screenshot%202026-12-04%20at%209.07.33%E2%80%AFPM.png)

## Run it

You need Node.js 24 or newer. The app uses Node's built-in SQLite, so there is no database server to install.

```bash
nvm use
npm install
npm run dev
```

Then open http://localhost:3000.

## Demo login

| Username | Password |
| --- | --- |
| `munstrocity` | `mikespace` |

Every seeded profile uses that same password, including `lucy`, `dawn`, `parishable`, and the `ima_cpu` accounts. Lucy, Dawn, and the computer users stay online so chat and the green online icon work without a second browser.

Mike's account is in Joshua, Texas. Search starts at women ages 18–35 within 50 miles, so the first results are people nearby.

## What happens locally

- The first page load creates `data/mikespace.sqlite`, imports `admin/zips.txt`, and seeds the sample profiles. Later visits reuse that file.
- Sign-up does not send email. The next page shows the verification link.
- Lost password does not send email. The next page shows the username and password.
- Five minutes without a page load logs you out. Moving around the site keeps the session alive.
- Uploaded avatars must be JPG or GIF and 500 KB or smaller. They are saved under `images/user_images/thumbs/`.

## Layout

| Path | What it is |
| --- | --- |
| `app/` | Pages and the chat and mail endpoints |
| `components/` | The shared page frame, mail, chat, and forms |
| `lib/` | SQLite, sessions, and the seed data |
| `public/` | Stylesheet and the image symlink |
| `images/` | Avatars and the original graphics |
| `admin/zips.txt` | US zip codes used for city lookup and distance |
| `data/` | The local database, created on first run and not committed |
