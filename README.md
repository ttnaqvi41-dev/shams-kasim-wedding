# Wedding Invitation — Mohamad Shams & Kasim Kausar

## Before sending to guests
1. **Wedding date** → `script.js`, top of file: `weddingDate` must be written as `"YYYY-MM-DD"` (e.g. `"2027-01-17"`). In any other format the site keeps showing "Date to be announced".
   Countdown, hero date and Add-to-Calendar all update automatically.
2. **Couple photo** → done (`images/couple.jpg`).
3. **More photos (optional)** → save as `images/photo-2.jpg` … `photo-6.jpg`, then in `script.js` change that slot's `src: null` to `src: "images/photo-2.jpg"` (etc.). Empty slots show a "Your photo here" frame.
4. **Music (optional)** → put an MP3 at `assets/wedding-music.mp3`, then in `script.js` change `musicFile: null` to `musicFile: "assets/wedding-music.mp3"`. While null, no music button shows.
5. **RSVP** → in `script.js` set `rsvpEndpoint` to a Formspree URL (free: formspree.io → New Form → copy `https://formspree.io/f/xxxx`). Until then, RSVPs only stay on the guest's own device.
6. **WhatsApp preview** → in `index.html`, replace both `YOUR-SITE-ADDRESS` values (og:image, og:url) with your real https address, after publishing.

## Preview the countdown before the date is set
Open `index.html?testdate=2031-03-05` (test only; changes nothing in the files).

## Run locally
Double-click `index.html`, or run `npx serve` in this folder.

## Publish (free)
Netlify Drop (app.netlify.com/drop): drag the whole `wedding-invitation` folder in. Or GitHub Pages / Cloudflare Pages.

## Other edits
Names, parents, venue, map link and the events list are all in the `weddingData` block at the top of `script.js`.
