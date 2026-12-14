# House rules for editing Stabledrop's content pages

For anyone editing this repository, and for an AI assistant doing it on their behalf. An assistant
must follow all of it. `README.md` explains the files and fields; this says what may go in them.

A change merged here is published to stabledrop.me within minutes, with no second look. Write
every change as if it is already live.

## What you may change

- Files under `pages/`. One file is one page; its place is its address.
- The words, links and list order in the five files under `site/` (the homepage, the FAQ, the
  menu and the footers). Never add, rename or remove a file or a field there: the app draws a
  fixed shape, and the check refuses anything else. These files are on every page of the site,
  so re-read the whole file before opening the pull request.
- Nothing else without the owner asking for it: not `.github/`, not this file, not `README.md`.
- One subject per pull request. Say in its description what a visitor will see differently.

## Facts

- **Never invent a fact about the product.** No fee, limit, feature, supported token, country,
  integration, timescale, statistic, customer or partner that is not already stated on a page in
  this repository. If the brief asks for a claim you cannot find here, stop and ask the person
  where it comes from, and say so in the pull request.
- **Prices and fees come from `pages/pricing.json`.** Security and custody claims come from
  `pages/security.json`. How disputes work comes from `pages/how-it-works/`. Quote them; do not
  restate them from memory, and when one changes, change every page that repeats it.
- No promises about the future ("coming soon", "we will support").
- No legal, tax, regulatory or investment claims or advice, and no "guaranteed", "risk-free",
  "100% safe" or "can't lose". Say what the product does and let the reader judge.
- No claims about a competitor that the page does not back up with a link to the competitor's own
  published terms. Compare what each does; do not call anyone a scam or unsafe.
- A statistic or quotation needs an `https://` link to where it came from.

## How Stabledrop is described

- The product is **Stabledrop**, at stabledrop.me. One word, capital S only.
- Stabledrop is **never called "escrow"**: not "our escrow", "Stabledrop's escrow" or "we offer
  escrow". It is a payment with a dispute window, held by a public contract. Comparing it with
  escrow services, and using "escrow" for what other people search for, is fine.
- It is **non-custodial**: the money sits in a contract that can only pay the buyer or the seller.
  Never say or imply that Stabledrop holds, keeps, controls or can move a customer's money.
- **Nobody decides a dispute alone.** A disputed payment moves when two of the buyer, the seller
  and the Third Voter agree. The role is always "**Third Voter**", capitalised. Never "arbiter",
  "arbitrator", "judge", "tiebreaker", "mediator" or "3rd voter", and never "we decide".
- It works with **stablecoins on Base**; the pages name USDC and USDT. Do not describe it as
  USDC-only, and do not name another token or network unless a page here already does.
- **No promise of anonymity or of skipping checks**: not "no KYC", "anonymous", "untraceable"
  or "trustless", and not "private" in the sense of hidden. Payments are screened.
- Do not address or encourage anything illegal where the reader is. Pages for regulated or
  restricted trades talk about getting paid for lawful sales, and say that the seller's own
  licences and local law remain the seller's job.

## Writing

- Plain British English. Short sentences. Say the thing; no build-up and no summary of what was
  just said.
- Write for the reader the page is for. A merchant page is about their chargebacks and their
  payout, not about our technology.
- No exclamation marks, emoji, hype ("revolutionary", "seamless", "game-changing",
  "cutting-edge") or rhetorical questions as headings other than in the FAQ.
- Explain a technical term the first time, or link it to its entry under `/guides/glossary/`.
- Numbers with their unit and currency: "$0.30", "1%", "3 days".
- A page must be worth reading on its own. **Never make a page by copying another and swapping a
  word**: search engines treat that as spam and it can sink the whole site. A new page needs at
  least 250 words of its own, and its own angle, examples and questions.
- **English and Spanish change together.** A change to `site/faq.en.json`, `site/menu.json`,
  `site/home.json` or `site/footer.json` is made in the Spanish too (`faq.es.json`,
  `menu.es.json`, `home.es.json`, `app.es` and `footer.landing.es.json`), in the same pull
  request. A Spanish file has the links of its English one, in the same order.
- **Every landing page has its Spanish beside it**: `pages/pricing.es.json` beside
  `pages/pricing.json`. Nothing writes it automatically (owner's decision, 14 Dec 2026: no API key
  in this repository). `node tools/translate/translate.mjs`, run by a person, writes it from the
  English; it leaves alone Spanish that was committed after the English last changed.
  The vocabulary is `tools/translate/glossary.md`: change a term there, not page by page. The
  script has tests (`node --test tools/translate`); write the test first when changing it. The Spanish file has the same
  sections, questions and tables under the same `id`s, and every link and button leads where the
  English one does: only the words differ. Its breadcrumb labels are the Spanish names of the
  pages (the menu's, in `site/menu.es.json`). "Third Voter" is "Tercer Votante"; "escrow" stays
  in English and is only ever what we are compared with. Spanish never fails the check or a build
  (owner's decision, 14 Dec 2026): a page with no Spanish, Spanish older than its English, or
  Spanish that is not the same page is shown in English, with a warning naming the file; a
  wording rule broken or a sentence left in English is shown, with a warning.
  American and informal ("tú"), with "billetera" for wallet and "pago protegido" for a protected
  payment; never "escrow" or "depósito en garantía" for our own service.
- An `id` in the FAQ is an address other pages and other sites link to. Do not change one.
- A draft written by an AI is a draft. The person opening the pull request reads every sentence
  and is answerable for it.

## Search

- Each page answers **one search**, named in its `search` field, and no two pages share one.
  Before adding a page, check no existing page already answers it; improve that page instead.
- `seo.title` 65 characters at most, `seo.description` 165 at most, both unique across the site
  and both true of the page.
- When a page's meaning changes, set `updated` to today's date. Not for a typo.

## Links and names

- A new page must be reachable: add it to the `related` list or the text of at least one existing
  page, usually its parent. The site menu (`site/menu.json`) lists sections, not every page:
  add a link there only when the owner asks for one.
- A page has one name. Use the label its own breadcrumb ends with wherever another page's
  breadcrumb or link text names it.
- Link to our own pages by path (`/pricing`), never with the full domain.
- Moving or deleting a page breaks every link to it, here and on other sites. Do not, unless the
  owner has asked; say so plainly in the pull request if you do.

## Before opening a pull request

1. Re-read the whole changed page, not just the changed lines.
2. Search the repository for anything the change contradicts or leaves out of date.
3. Run the checks if you can. With the app checked out beside this repository:

   ```
   git clone --depth 1 https://github.com/conduit-ucpi/webapp ../webapp
   cd ../webapp && npm ci --ignore-scripts
   CONTENT_DIR=../site-content npm run check-content
   ```

   (`CONTENT_DIR` is the path to this repository.) The same checks run on the pull request, and
   a failure names the file and the field. Fix the content; never work round a check.
4. In the pull request, list anything you were unsure of, so the reviewer looks there first.

## For the reviewer

The checks cover structure, links and a few banned phrases. They do not know whether a sentence
is true. Read for: facts that are not on the pricing, security or how-it-works pages; anything
that reads as a promise; and whether the page says something a sibling page does not.
