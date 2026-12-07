# Yesod Trust Initiative website

A small, static educational website that helps older adults recognize modern scams and AI-enabled fraud.

## What's here

| File | What it is |
|---|---|
| `index.html` | Home page |
| `about.html` | About Us |
| `game.html` | The "Scam or Safe?" practice game |
| `resources.html` | Get help: helplines, where to report, identity protection, and learning links (all real, official sources; re-check numbers and links every few months) |
| `contact.html` | Contact details and privacy note |
| `js/scenarios.js` | **All game scenarios.** Edit this file to change, add, or remove scenarios. |
| `js/game.js` | Game logic (you shouldn't need to edit this) |
| `js/demo.js` | Home page "Try one yourself" example |
| `js/hero.js` | Home page photo that turns gently toward the mouse |
| `js/reveal.js` | Quick scroll-in animations on every page (skipped for visitors who turn motion off) |
| `css/styles.css` | Colors, fonts, and layout. Brand colors are at the top. |
| `images/` | Logo (`logo.png`), browser-tab icon (`favicon.png`), the link-preview picture shown when the site is shared (`share.jpg`, 1200×630), and the home page photo (`hero-hand.webp`, made with AI and labelled as such on the page; swap in a real photo any time, cut out on a transparent background) |
| `images/team/` | Founder photos for the About page (square, 480×480 JPG) |
| `fonts/` | Self-hosted Inter Tight (SIL Open Font License) |

There is no build step, framework, or database. Visits are counted anonymously with GoatCounter (no cookies, nothing personal); the stats are at https://yesodtrust.goatcounter.com. The counter is one `<script data-goatcounter=…>` line at the bottom of each page. The site is plain HTML, CSS, and JavaScript. To preview it, open `index.html` in a browser.

## Editing content

- **Page text:** open the `.html` file and change the words between the tags.
- **Game scenarios:** open `js/scenarios.js`. Each scenario is one `{ ... }` block. Instructions are at the top of the file. The game automatically adjusts to however many scenarios there are.
- **Header and footer** are repeated in each of the five pages. If you change one, change all five.

## Content rules (from the project brief)

- Use only fictional names, organizations, phone numbers (555-0100 to 555-0199), and web addresses (ending in `.example`). Never use working links in scenarios.
- Don't add statistics, partners, testimonials, team names, or impact claims unless they are confirmed and verifiable. (Founders Amitai Iluz and Noam Tamir are confirmed.)
- Describe the project as a student-led educational initiative.
- Never ask visitors for passwords, financial details, ID numbers, or verification codes.

## Publishing

The site is designed for GitHub Pages: in the repository's **Settings → Pages**, set the source to **Deploy from a branch**, branch `main`, folder `/ (root)`.

## Decisions and assumptions

- Logo rebuilt at 640×640 from the small (182×141) original: the ring and lettering were redrawn sharp (lettering set in Playfair Display and Montserrat, the site's fonts at the time), and the hands-and-family picture was enlarged and sharpened. If a larger original of the picture turns up, replace `images/logo.png` with it.
- 12 scenarios (7 scams, 5 safe), fixed order, no difficulty levels, nothing saved between visits.
- English only.
- The fraud-reporting reference (ReportFraud.ftc.gov) assumes a U.S. audience.

## Team photos

Noam Tamir's photo is a blank placeholder circle for now. To add it, save a square photo as `images/team/noam-tamir.jpg` and follow the comment in `about.html` next to his name.

## Join the team form

The "Apply to join" button on the About page links to a Google Form owned by Amitai (responses land in his Google Forms account). To change the form, edit it in Google Forms; to point the button elsewhere, change the link in `about.html`.
