# Design, as built

**Accounting Made Easy / المحاسبة ببساطة.** Name and visual direction, Midnight Aurora, approved by the owner. No trademark search has been done, so nothing here says the name is free to register.

## The idea

A blog, not a website with a blog in it. A dark bar at the top, a short opening on the homepage, and then one stream of posts on a single ivory surface; the gradient returns once at the foot. No coloured block per section, no cards.

## The bar and the sidebar

They have different jobs, and `npm run verify` checks that they keep them.

| | Bar (`Navbar.astro`) | Sidebar (`Sidebar.astro`) |
|---|---|---|
| Job | Moving around the site | Finding something to read |
| Holds | الرئيسية، المقالات، المحاسبة، الرياضيات، الأدلة التعليمية، من نحن، تواصل معنا; search | الأقسام first, in three groups with counts. Then, on an accounting article, the next three in the learning order; on another article, its neighbours; elsewhere, essential and newest articles |
| Look | Midnight Aurora, stays on top | Ivory with a hairline; the open section carries the gradient |
| Current page | Copper line, brighter text. An article marks the main link it belongs to | Filled row |
| Pointed at | Line drawn from the right, brighter text | Violet wash, copper edge, small step |
| Phones | A menu button opens a panel under the bar | A drawer, opened from "الأقسام" in the bar at the foot of the window |

Only one panel is open at a time. Escape, a tap outside, or the button closes it, and focus returns to the button. While it is open the page behind takes no focus.

Two sections, الرياضيات and الأدلة, are reachable from both. The bar's list was set by the owner, and a list of sections that left them out would be wrong.

## WhatsApp

Real WhatsApp green, `#25D366`, and only for WhatsApp. One number, set once.

| Place | Form |
|---|---|
| Bar | "تواصل معنا": outlined, green logo |
| Homepage opening | Small text link beside the main button |
| Homepage, end | "هل لديك استفسار؟" with a green button |
| Article, after the conclusion | "سؤال عن «الموضوع»؟" with a green button; the message names the topic |
| Section and contact pages | The same block |
| Footer | Logo, words and number |
| Floating button | Fixed, always visible. On wide screens it has a margin of its own; on phones it sits in the bar at the foot, so it never covers text |

## Rules

- The eight approved colours live in `src/styles/global.css` under `:root`. Change them there and nowhere else.
- Copper marks small things only: a line under a link, a number, an English name. Lighter copper (`--copper-text`) is for small text on the gradient, because the approved tone falls under 4.5:1 there.
- The approved muted grey is 3.8:1 on ivory. Small text uses the darker `--muted`.
- Headings: Alexandria. Text: IBM Plex Sans Arabic.
- Photographs are real, show the subject rather than a metaphor for it, carry a caption and a credit, and have a licence that allows reuse. An article without a natural picture has none.
- A post in a list has one of four looks (lead, wide, beside, text), chosen by its importance and picture.
- Hover, focus and press change more than colour: a warm wash, a copper edge and a small step, and an outline for the keyboard.
- No reading time anywhere.
- Diagrams inside an article explain something. They are not decoration.

## Kept from earlier versions

| Version | Kept | Left behind |
|---|---|---|
| First blog design | One continuous warm surface, a single stream of posts, light headlines, contents list in the margin, white space, "الرئيسية" in the menu | Squared-paper hero, identical thumbnails |
| Second design (rejected) | Article parts: journal entries, T accounts, worked examples, search, accessible menu | Its name, navy and gold, flat covers, sectioned blocks |
| Third design | Closing sentence for every article | Working name, lighter sky, drawings plotted from equations |
| Fourth design | Colours, type, WhatsApp messages by article | Large masthead and sections, which felt like a website; reading time; a button that hid |
| Fifth design | One stream of posts with four looks, picture policy | The menu inside the side column, which mixed moving around with finding content |
| Reference blog | Name and atmosphere first, then straight to the reading; one voice | Its layout, pictures and text |
