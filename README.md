# Stabledrop site content

The words on the content pages of [stabledrop.me](https://stabledrop.me): pricing, security, the
comparisons, the guides and the pages for each kind of customer.

This repository holds **text only**. The layout, header, footer and everything a signed-in user
does live in the app ([conduit-ucpi/webapp](https://github.com/conduit-ucpi/webapp)), which draws
each file here with one shared template.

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

## House rules

What may be said on a page, and how, is in [CLAUDE.md](CLAUDE.md): facts, how Stabledrop is
described, writing, search and links. It is written for people and for an AI assistant editing on
their behalf, which reads it automatically.

## Checks

Every pull request is checked automatically, and the site refuses to build from a file that
fails. The check names the file and the field. It fails when:

- a file is not valid JSON, lacks a field, or has a field a page does not have;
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

A new page is listed in the sitemap automatically. It is not added to the site menu, which is
part of the app: link to it from a related page, and ask for a menu entry if it needs one.

How the lane works, and how to roll a change back, is in
[the plan](https://github.com/conduit-ucpi/webapp/blob/main/CONTENT_REPO_PLAN.md) (step 3).

## Running the checks yourself

Developers, with a checkout of the app beside this one:

```
cd webapp
CONTENT_DIR=../site-content npm run check-content
```
