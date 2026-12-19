# FreeFORM Drill and your privacy

FreeFORM has no accounts, and the drill you write never leaves your browser unless you share it.

- Your shows are saved in your own browser, and in the files you save. They aren't sent anywhere unless you share them. Keep full backups and recovery codes private: either one can update a show you published.
- There are no ads, no trackers, and no analytics on this site.
- When you send feedback or publish a new show to phones, Cloudflare Turnstile checks that you're a person and not a program flooding FreeFORM's service. It's usually invisible, and Cloudflare says it doesn't use it to track you or for ads.
- The feedback form goes to a small FreeFORM service that emails it to me, through an email service called Resend. It isn't stored or used for anything else, and your email address (if you give one) is only for writing back: you get one short note saying your message arrived, and my answer if you asked something. To stop the form being used to flood someone's inbox, the service keeps a scrambled copy of your address (a hash, which can't be turned back into it) for one day. It also sees your internet address for a moment, to stop anyone sending floods of messages, and doesn't keep it.
- **Send this version** links leave students' names out, since anyone with the link can open them. Notes, titles, and text on the field go as you typed them, names and all.
- **Keep phones up to date** links include students' names, the notes, and the music if you add it. Anyone with the link can see them, so share it only with your band. To keep names off phones, check **Leave names out** before you publish: phones then show drill numbers only.
- When you publish a show to phones, it's encrypted in your browser before it's uploaded, and the key is only in your link (the part after the #, which browsers never send to any server). FreeFORM's service stores the encrypted file, its size, when it was last updated, and about when a phone last checked it (noted at most once a week). No one can read the show without your link, not even me. A show nobody opens or updates for six months is deleted. **Stop sharing** deletes it and its music right away, but phones keep the copy they already have. If you publish an update without the music, the earlier music stays stored until you replace it or stop sharing.
- The site itself is served by GitHub Pages, which keeps the usual web server logs, like any website.

Questions? [Send feedback](../#feedback) and I'll answer.
