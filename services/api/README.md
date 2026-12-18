# FreeFORM's web service (api.freeformdrill.org)

A Cloudflare Worker with two jobs:

- **Feedback** (`POST /feedback`): the form in the editor's **Help** menu and on the front page posts here. The message goes through Resend, from form@freeformdrill.org to feedback@freeformdrill.org (which Email Routing forwards to Jason), with Reply-To set to the sender, so Gmail answers from feedback@ on its own. The sender's address is only in Reply-To, not in the body, so a reply that quotes the message can't look like impersonation to the sender's own mail system. If the sender gave an address, they get one short fixed note back ("we got your message", in English or Spanish), at most once a day per address. If Resend can't take the message, it goes the old way, Email Routing's own sending to `FEEDBACK_TO`. The message isn't stored; the service keeps a hash of the sender's address for a day, for the once-a-day rule.
- **Published shows** (`/shows`): **Publish to phones** in the Share dialog. The director's browser uploads a show file it has already encrypted (the key is only in the link it gives performers, after the #), and phones download it with `GET /shows/<id>`. The service can't read the files. `POST /shows` publishes and returns an id and an edit token (only its hash is kept); `PUT` and `DELETE /shows/<id>` with that token update or remove it. The show's recording, encrypted the same way, is stored beside it with `PUT /shows/<id>/audio` (with the token) and downloaded with `GET /shows/<id>/audio`, so the director's browser sends it only when it changes and phones download it only when they don't have it. A drill update without audio leaves any previous encrypted recording in storage. Removing a show or running cleanup on an expired show removes its recording too. Files live in Workers KV (free: 1 GB in all, 25 MB a file); metadata includes file size and update time. A separate key records the day of an online check at most once a week. A daily job deletes shows more than 183 days past the latest update or recorded check.

Guardrails: only freeformdrill.org may post (CORS and the Origin header, which only stops other websites: any program can fake it); a new show and a feedback message need a Cloudflare Turnstile token showing a person sent them, once `TURNSTILE_SECRET` is set (updates need the show's edit token instead); feedback has a hidden field that catches bots, a 5,000-character cap, and 3 messages a minute per visitor, and the email is plain text, so nothing a sender types is ever treated as HTML; publishing takes only locked show files (checked by shape), up to 24 MB, 6 publishes a minute per visitor, and changes only with the show's edit token.

Three Cloudflare secrets: `RESEND_API_KEY`, a Resend key with **Sending access** for freeformdrill.org only; `FEEDBACK_TO`, Jason's own address for the fallback; and `TURNSTILE_SECRET`, the secret key of the Turnstile widget for freeformdrill.org. None is in this code or on the site. Without `RESEND_API_KEY`, feedback goes the old way and nobody gets a note back. Without `TURNSTILE_SECRET`, there's no person check. Set it only after the site with the widget's site key (`TURNSTILE_SITE_KEY` in `src/ui/turnstile.ts`) is live, or new publishes and feedback are turned away.

## Setting it up (once, in the Cloudflare dashboard)

1. **Email Routing:** open freeformdrill.org → **Email** → **Email Routing** (or **Compute** → **Email Service** → **Email Routing**), and enable it (Cloudflare adds the records it needs). Under **Destination addresses**, add the address feedback should go to, then click the link Cloudflare emails there to verify it.

2. **Email Routing rule:** under **Routing rules**, `feedback@freeformdrill.org` sends to that verified address.
3. **Resend:** freeformdrill.org is verified there for sending (DNS records on `send.`, `rsend.`, and `resend._domainkey`). Make an API key with **Sending access**, limited to freeformdrill.org.

(Email Routing's own sending, the fallback, is free for verified addresses in your own account. **Email Sending**, Cloudflare's newer product, needs the Workers Paid plan; it isn't used.)

## Deploying (from this folder, on a computer logged in with `npx wrangler login`)

```sh
cd services/api
npx wrangler@4.153.0 secret put FEEDBACK_TO      # paste the verified address when it asks
npx wrangler@4.153.0 secret put RESEND_API_KEY   # paste the Resend key (starts with re_)
npx wrangler@4.153.0 secret put TURNSTILE_SECRET # the Turnstile widget's secret key, once the site has its site key
npx wrangler@4.153.0 deploy                   # also creates api.freeformdrill.org and, the first time, the KV storage for shows
```

Then send a test from the front page's form. `npx wrangler@4.153.0 tail` shows the service's log live.

## Testing without sending

`npx wrangler@4.153.0 dev --var FEEDBACK_TO:test@example.org` runs it locally: messages are written to files instead of sent (with no `RESEND_API_KEY`, nothing goes to Resend). The checks are unit-tested in `feedback.test.ts` (`npm test` at the top of the repo).
