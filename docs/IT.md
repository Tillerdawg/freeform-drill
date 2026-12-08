# FreeFORM Drill for school technology departments

FreeFORM Drill is a free, open-source web app for writing marching band drill. A director writes the show in a browser, and students see their own spots on their phones. This page is for the people who manage school networks and devices. It covers what FreeFORM needs from your network, how it works offline, and where data goes.

## Web addresses to allow

| Address | What it's for | Needed? |
|---|---|---|
| `freeformdrill.org` | The site and the app itself (served by GitHub Pages) | Yes |
| `api.freeformdrill.org` | Publishing shows to phones, and the feedback form (a small FreeFORM service on Cloudflare) | To publish to phones or send feedback |
| `challenges.cloudflare.com` | Cloudflare Turnstile, the check that a person (not a program) is publishing or sending feedback | To publish to phones or send feedback |

That's all FreeFORM itself connects to. There are no ads, trackers, analytics, or outside fonts. Links to GitHub (the source code) and Ko-fi (donations) only open if someone clicks them.

One more case: a director can host a show file somewhere else (for example on GitHub or their own web space) and give students that link instead. Then students' phones also reach that address, which the director chooses.

## Browsers and devices

- **Writing drill:** a computer or an iPad, with a current version of Chrome, Edge, Firefox, or Safari, or iPadOS 16.4 or later. Chromebooks work.
- **Students:** any recent phone browser. Phones only get the performer view. There's nothing to install, though students can add it to their home screen.
- Nothing is installed on the device, and FreeFORM never asks for an account, a sign-in, or administrator rights.

## Offline use

After one visit, FreeFORM keeps a copy of itself in the browser, so the app and a student's saved shows keep working with no connection (for example on a practice field with no signal). It checks for a new version when it's back online. Publishing and the feedback form need a connection.

## Where data goes

- **Shows** are saved in the browser on the device (local storage and IndexedDB), and in files the director saves. They aren't sent anywhere unless the director shares them.
- **Publishing to phones:** the show is encrypted in the browser before it's uploaded. The key is only in the link (the part after the #, which browsers never send to a server), so FreeFORM's service stores a file nobody can read without the link. Shows nobody opens for six months are deleted. Plain share links leave students' names out.
- **The feedback form** goes to FreeFORM's service, which emails it to the developer through Resend. It isn't stored.
- **Chromebooks set to clear browser data at sign-out** will clear saved shows too. Directors should save to a file (Google Drive works) at the end of each session.

The full privacy details are at [freeformdrill.org/privacy/](https://freeformdrill.org/privacy/). The source code is public on [GitHub](https://github.com/Tillerdawg/freeform-drill).

Questions? Use the [feedback form](https://freeformdrill.org/#feedback).
