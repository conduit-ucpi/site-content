# Stabledrop site content

The words on [stabledrop.me](https://stabledrop.me): the homepage, the FAQ, the menu and footers
on every page, and the content pages (pricing, security, the comparisons, the guides and the pages
for each kind of customer).

This repository holds **text only**. The layout and everything a signed-in user does live in the
app ([conduit-ucpi/webapp](https://github.com/conduit-ucpi/webapp)), which draws each file here
with its own templates.

| Folder | What is in it |
|---|---|
| `pages/` | The content pages. One file is one page. |
| `site/` | The homepage, the FAQ, the menu and the footers. A fixed set of five files. |

## One file is one page

A page's address is where its file sits:

| File | Address |
|---|---|
| `pages/pricing.json` | `stabledrop.me/pricing` |
| `pages/for/merchants.json` | `stabledrop.me/for/merchants` |
| `pages/for/merchants/stop-chargebacks.json` | `stabledrop.me/for/merchants/stop-chargebacks` |

To add a page, add a file. To move a page, move its file (and fix the links to it). File and
folder names are lower-case letters, digits and hyphens.

## What a page file holds

Copy an existing page to start. Every field is required except a section's `table`.

| Field | What it is |
|---|---|
| `search` | The search this page is written to answer. No two pages share one. |
| `seo.title` | The title in a search result. 65 characters at most. |
| `seo.description` | The summary in a search result. 165 characters at most. |
| `seo.keywords` | Comma-separated search terms. |
| `breadcrumbs` | The trail above the heading. Starts at Home (`/`) and ends on this page. |
| `eyebrow` | The small label above the heading. |
| `heading` | The page's main heading. |
| `lead` | The opening paragraph. |
| `sections` | The body. Each has an `id` (its anchor), a `heading`, a `body` and optionally a `table` with `head` and `rows`. |
| `faq` | Questions and answers. Each has an `id`, a `q` and an `a`. |
| `actions` | The buttons at the foot of the page: a `label` and an `href`. At least one. |
| `related` | Addresses of other pages in this repository to suggest, such as `/pricing`. |
| `updated` | The date the page last changed, written `2026-12-02`. |

### Formatting

`lead`, section bodies, table cells and FAQ answers take a small Markdown: paragraphs (a blank
line between them), lists, `**bold**`, `` `code` `` and `[links](/pricing)`.

Nothing else is possible, on purpose. There is no HTML, no script, no styling and no embedding.

### Links

A link is one of:

- a page of the site, by its address: `/pricing`, `/faq#fees`
- a full web address starting `https://`
- an email address: `mailto:info@stabledrop.me`

## The site-wide files (`site/`)

Eight files, each drawn by its own part of the app. Their names and fields are fixed: change the
words, the links and the order of a list, but a new file or a new field needs a change to the app
first. No field takes Markdown except an FAQ answer and the FAQ's closing `more.body`.

| File | What it is |
|---|---|
| `site/home.json` | The homepage: its search-result title and description, the headline, the "Why it's different" cards, the pricing box and the "Who it's for" cards. |
| `site/faq.en.json` | The `/faq` page in English: sections, each with questions (`q`) and answers (`a`). |
| `site/faq.es.json` | The same page in Spanish. |
| `site/menu.json` | The menu in the header of every page: groups, their columns and the links in each, plus the Pricing link. |
| `site/footer.json` | The footer of the app's pages (`app`, in English and Spanish) and the homepage's (`landing`). |
| `site/home.es.json` | The homepage in Spanish. |
| `site/menu.es.json` | The menu in Spanish. |
| `site/footer.landing.es.json` | The homepage's footer in Spanish: what `landing` is in `footer.json`. |

Things to know before editing them:

- **They are on every page**, including the ones a signed-in user pays on. A mistake in the menu
  is a mistake everywhere.
- **English and Spanish change together.** `faq.es.json` has the same sections and questions as
  `faq.en.json`, with the same `id`s, in the same order and with the same links. `footer.json`
  has the same entries under `app.en` and `app.es`. `menu.es.json`, `home.es.json` and
  `footer.landing.es.json` are `menu.json`, `home.json` and the `landing` part of `footer.json`
  in other words: the same links, in the same order, opening the same way. The check refuses a
  Spanish file whose links differ from its English one. A visitor sees Spanish when their
  browser asks for it. Spanish is Latin American, informal ("tú"),
  "billetera" for wallet and "pago protegido" for a protected payment.
- **An `id` is an address.** Other pages and other sites link to `/faq#that-id`. Do not change one.
- **Blanks are filled in by the app.** `{year}`, `{company}` and `{chain}` in the app footer's
  `copyright`, and `{brand}` in the homepage footer's `line`, must stay as written.
- **Menu links.** A link in the menu carries the name of the page it leads to: the last step of
  that page's breadcrumb. `"external": true` opens a new tab. `"static": true` is for a page
  that is a plain `.html` file. A link may start with `{api}` to lead to the API's own address;
  nothing else may.
- **A box picks these up at its next release.** stabledrop.me shows a change within minutes. The
  test site and the API's own host carry the files as they were when that server was last built.

## House rules

What may be said on a page, and how, is in [CLAUDE.md](CLAUDE.md): facts, how Stabledrop is
described, writing, search and links. It is written for people and for an AI assistant editing on
their behalf, which reads it automatically.

## Checks

Every pull request is checked automatically, and the site refuses to build from a file that
fails. The check names the file and the field. It fails when:

- a file is not valid JSON, lacks a field, or has a field a page does not have;
- a file in `site/` is missing, or one is there that the app does not draw;
- the menu, the homepage or a footer links to a page that does not exist;
- the Spanish FAQ or footer does not match the English one, entry for entry;
- a link is not one of the three kinds above, or leads to a page that does not exist;
- a file sits at an address the app already uses (`/create`, `/dashboard`, …);
- two pages share an address, a search, a title or a description;
- a title or description is too long, or a page has fewer than 250 words of its own;
- two pages say the same thing in the same words (a copy with one noun swapped);
- a page names a page differently from that page's own breadcrumb or the site menu;
- the wording breaks a house rule:
  - Stabledrop is never called "escrow" (comparing with escrow is fine);
  - it is "Third Voter", never "arbiter", "arbitrator" or "tiebreaker";
  - no promise of anonymity: not "no KYC", "anonymous" or "trustless".

## Publishing

1. Open a pull request with your change. The check runs on it.
2. Once it is approved and merged, the site notices within about ten minutes and prepares a
   new version from it.
3. It is published to stabledrop.me a few minutes later. Nobody approves that step: the review
   on the pull request is the approval, so a merged change is a live change.

Nothing else is released with it: a content change never ships app changes.

A new page is listed in the sitemap automatically. It is not added to the site menu by itself:
link to it from a related page, and add it to `site/menu.json` if it is a section of the site
rather than one more page under a hub.

How the lane works, and how to roll a change back, is in
[the plan](https://github.com/conduit-ucpi/webapp/blob/main/CONTENT_REPO_PLAN.md) (step 3).

## Running the checks yourself

Developers, with a checkout of the app beside this one:

```
cd webapp
CONTENT_DIR=../site-content npm run check-content
```

## Spanish

Every landing page has its Spanish beside it: `pages/pricing.es.json` beside `pages/pricing.json`.
It is the same page in other words, and the site gives it an address of its own under `/es`:
`pages/pricing.es.json` is `stabledrop.me/es/pricing`. Search engines read both, and each page
links to the other. You never make an `es/` folder here: the Spanish is always the `.es.json`
file beside the English one.

- You can release an English change without its Spanish: see the last point below. Bring the
  Spanish up afterwards, in the same pull request or a later one, and move its `updated` date.
- `node tools/translate/translate.mjs` writes the Spanish of every page whose English changed
  (machine translation by Claude, briefed by `tools/translate/glossary.md`; it needs an Anthropic
  API key or `ant auth login` on your machine, and `npm ci` in `tools/translate` first). Nothing
  runs it automatically. Read what it writes before you commit it.
- To change how a term is translated everywhere, change the glossary.
- The site-wide files (`site/menu.es.json`, `site/home.es.json`, `site/footer.landing.es.json`,
  `site/faq.es.json`) are translated by hand.
- Keep every `id`, every link and button target, `related`, and the size of every table as they
  are in the English file. Translate the link's words, never where it leads.
- Use the Spanish page names from `site/menu.es.json` for breadcrumb labels.
- Latin American Spanish, informal ("tú"), "billetera", "pago protegido", "Tercer Votante",
  "contracargo", "fecha de cobro". Never "depósito en garantía"; "escrow" stays in English and is
  only what we are compared with.
- Spanish never blocks a release. If a page's Spanish is missing, older than its English (its
  `updated` date is earlier), or not the same page (other anchors, tables or links), the page is
  shown in English to Spanish readers until that is put right, and the check and every site build
  print a warning naming the file. Spanish that breaks a wording rule, has a sentence still in
  English or is much shorter than the English is shown, with a warning. Nothing can tell whether
  the Spanish reads well: a person has to.
