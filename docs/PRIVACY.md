# FreeFORM Drill and your privacy

FreeFORM has no accounts, and the drill you write never leaves your browser unless you share it.

- Your shows are saved in your own browser, and in the files you save. They aren't sent anywhere.
- There are no ads, no trackers, and no analytics on this site.
- When you send feedback or publish a new show to phones, Cloudflare Turnstile checks that you're a person and not a program flooding FreeFORM's service. It's usually invisible, and Cloudflare says it doesn't use it to track you or for ads.
- The feedback form goes to a small FreeFORM service that emails it to me, through an email service called Resend. It isn't stored or used for anything else, and your email address (if you give one) is only for writing back: you get one short note saying your message arrived, and my answer if you asked something. To stop the form being used to flood someone's inbox, the service keeps a scrambled copy of your address (a hash, which can't be turned back into it) for one day. It also sees your internet address for a moment, to stop anyone sending floods of messages, and doesn't keep it.
- Students' names are left out of plain share links, since anyone with the link can open it.
- When you publish a show to phones, it's encrypted in your browser before it's uploaded, and the key is only in your link (the part after the #, which browsers never send to any server). FreeFORM's service stores only the encrypted file: no one can read it without your link, not even me. Shows nobody opens for six months are deleted.
- The site itself is served by GitHub Pages, which keeps the usual web server logs, like any website.

Questions? [Send feedback](../#feedback) and I'll answer.
