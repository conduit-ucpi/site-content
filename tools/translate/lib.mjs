// What the translation step decides without asking a model: which pages need Spanish, and
// whether what came back is the same page in other words. No file, network or git access here,
// so all of it is tested (test/lib.mjs).

const SPANISH = '.es.json';
const isEnglishPage = (file) => file.startsWith('pages/') && file.endsWith('.json') && !file.endsWith(SPANISH);
export const spanishOf = (file) => `${file.slice(0, -'.json'.length)}${SPANISH}`;

const LINK = /\]\(([^)\s]+)\)/g;
const linksIn = (text) => Array.from(String(text).matchAll(LINK), (m) => m[1]).join(' ');

/**
 * The English pages that need (new) Spanish.
 *
 * A page needs it when it has no Spanish file, or when it changed on this branch and its Spanish
 * has not been touched since: in the same commit or a later one. So Spanish that a person
 * corrected after the English changed is never overwritten.
 *
 * repo: { all: string[], changed(): string[], lastCommit(file): string, isAncestor(a, b): boolean }
 */
export function pagesToTranslate(repo) {
  const all = new Set(repo.all);
  const changed = new Set(repo.changed());
  return repo.all.filter(isEnglishPage).filter((file) => {
    const es = spanishOf(file);
    if (!all.has(es)) return true;
    if (!changed.has(file)) return false;
    return !repo.isAncestor(repo.lastCommit(file), repo.lastCommit(es));
  });
}

/** Spanish files whose English page is gone: the site ignores them, with a warning. */
export function orphans(files) {
  const all = new Set(files);
  return files.filter((file) => file.startsWith('pages/') && file.endsWith(SPANISH) && !all.has(`${file.slice(0, -SPANISH.length)}.json`));
}

/** What each page is called in Spanish: the last breadcrumb of every page already translated. */
export function spanishNames(spanishPages) {
  const names = {};
  for (const page of spanishPages) for (const crumb of page.breadcrumbs ?? []) names[crumb.href] ??= crumb.label;
  return names;
}

/**
 * Makes a model's translation into the Spanish file, and lists what is wrong with it.
 *
 * Everything a translation may not change (anchors, where a button or breadcrumb leads, related
 * pages, the date) is taken from the English page whatever the model wrote, and a page that
 * already has a Spanish name keeps it. What cannot be repaired is returned as a problem: a
 * missing section, question, row or field, empty text, a link in the text that leads elsewhere.
 */
export function settle(english, spanish, names) {
  const problems = [];
  const text = (value, at) => {
    if (value === undefined) problems.push(`${at}: is missing`);
    else if (typeof value !== 'string') problems.push(`${at}: is not text`);
    else if (value.trim() === '' ) problems.push(`${at}: is empty`);
    return value;
  };
  // English text may be empty (a table's corner cell): then so may the Spanish.
  const words = (en, es, at) => (en === '' ? (es ?? '') : text(es, at));
  const linked = (en, es, at) => {
    words(en, es, at);
    if (typeof es === 'string' && linksIn(es) !== linksIn(en)) problems.push(`${at}: links are ${JSON.stringify(linksIn(es))} where the English has ${JSON.stringify(linksIn(en))}`);
    return es;
  };
  const each = (en, es, at, item) => {
    const theirs = Array.isArray(es) ? es : [];
    if (theirs.length !== en.length) problems.push(`${at}: has ${theirs.length} where the English has ${en.length}`);
    return en.slice(0, theirs.length).map((value, i) => item(value, theirs[i] ?? {}, `${at}[${i}]`));
  };
  const es = spanish ?? {};
  const fields = {
    search: () => words(english.search, es.search, 'search'),
    seo: () => Object.fromEntries(Object.keys(english.seo).map((key) => [key, words(english.seo[key], es.seo?.[key], `seo.${key}`)])),
    breadcrumbs: () => each(english.breadcrumbs, es.breadcrumbs, 'breadcrumbs', (en, their, at) => ({
      label: names[en.href] ?? text(their.label, `${at}.label`),
      href: en.href,
    })),
    eyebrow: () => words(english.eyebrow, es.eyebrow, 'eyebrow'),
    heading: () => words(english.heading, es.heading, 'heading'),
    lead: () => linked(english.lead, es.lead, 'lead'),
    sections: () => each(english.sections, es.sections, 'sections', (en, their, at) => ({
      id: en.id,
      heading: words(en.heading, their.heading, `${at}.heading`),
      body: linked(en.body, their.body, `${at}.body`),
      ...(en.table ? {
        table: {
          head: each(en.table.head, their.table?.head, `${at}.table.head`, (cell, theirCell, cellAt) => words(cell, typeof theirCell === 'string' ? theirCell : undefined, cellAt)),
          rows: each(en.table.rows, their.table?.rows, `${at}.table.rows`, (row, theirRow, rowAt) => each(row, theirRow, rowAt, (cell, theirCell, cellAt) => linked(cell, typeof theirCell === 'string' ? theirCell : undefined, cellAt))),
        },
      } : {}),
    })),
    faq: () => each(english.faq, es.faq, 'faq', (en, their, at) => ({ id: en.id, q: words(en.q, their.q, `${at}.q`), a: linked(en.a, their.a, `${at}.a`) })),
    actions: () => each(english.actions, es.actions, 'actions', (en, their, at) => ({ label: words(en.label, their.label, `${at}.label`), href: en.href })),
    related: () => english.related,
    // The Spanish is never dated before the English it translates; a later date of its own stands.
    updated: () => (/^\d{4}-\d{2}-\d{2}$/.test(es.updated ?? '') && es.updated > english.updated ? es.updated : english.updated),
  };
  const page = {};
  for (const key of Object.keys(english)) {
    if (!fields[key]) throw new Error(`"${key}" is a field this script does not know how to translate: teach tools/translate/lib.mjs about it`);
    page[key] = fields[key]();
  }
  return { page, problems };
}
