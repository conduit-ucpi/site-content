// Run: node --test tools/translate/  (named test/lib.mjs, not lib.test.mjs, so the app's Jest does not pick it up)
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { settle, pagesToTranslate, spanishNames, orphans } from '../lib.mjs';

const english = () => ({
  search: 'low fee gateway',
  seo: { title: 'Pricing | Stabledrop', description: 'What it costs.', keywords: 'fees' },
  breadcrumbs: [{ label: 'Home', href: '/' }, { label: 'Pricing', href: '/pricing' }],
  eyebrow: 'Pricing',
  heading: 'What it costs',
  lead: 'One price. See the [calculator](/merchant-savings-calculator).',
  sections: [
    { id: 'what-you-pay', heading: 'What you pay', body: 'The fee.', table: { head: ['Payment', 'Fee'], rows: [['$20', '$0.30']] } },
    { id: 'more', heading: 'More', body: 'Read [the FAQ](/faq).' },
  ],
  faq: [{ id: 'is-it-free', q: 'Is it free?', a: 'No.' }],
  actions: [{ label: 'Start', href: '/create' }],
  related: ['/for/merchants'],
  updated: '2026-12-14',
});

const spanish = () => ({
  search: 'pasarela de bajo costo',
  seo: { title: 'Precios | Stabledrop', description: 'Lo que cuesta.', keywords: 'comisiones' },
  breadcrumbs: [{ label: 'Inicio', href: '/' }, { label: 'Precios', href: '/pricing' }],
  eyebrow: 'Precios',
  heading: 'Lo que cuesta',
  lead: 'Un solo precio. Mira la [calculadora](/merchant-savings-calculator).',
  sections: [
    { id: 'what-you-pay', heading: 'Lo que pagas', body: 'La comisión.', table: { head: ['Pago', 'Comisión'], rows: [['$20', '$0.30']] } },
    { id: 'more', heading: 'Más', body: 'Lee [las preguntas](/faq).' },
  ],
  faq: [{ id: 'is-it-free', q: '¿Es gratis?', a: 'No.' }],
  actions: [{ label: 'Empezar', href: '/create' }],
  related: ['/for/merchants'],
  updated: '2026-12-14',
});

const NAMES = { '/': 'Inicio', '/pricing': 'Precios' };

test('a faithful translation is accepted as it is', () => {
  assert.deepEqual(settle(english(), spanish(), NAMES), { page: spanish(), problems: [] });
});

test('what a translation may not change is taken from the English, whatever the model wrote', () => {
  const es = spanish();
  es.sections[0].id = 'lo-que-pagas';
  es.faq[0].id = 'es-gratis';
  es.actions[0].href = '/crear';
  es.breadcrumbs[1].href = '/precios';
  es.related = ['/para/comercios'];
  es.updated = '2020-01-01';
  assert.deepEqual(settle(english(), es, NAMES), { page: spanish(), problems: [] });
});

test('a page that is linked from others is called by its agreed Spanish name', () => {
  const es = spanish();
  es.breadcrumbs[0].label = 'Portada';
  assert.equal(settle(english(), es, NAMES).page.breadcrumbs[0].label, 'Inicio');
  // A page nobody has named yet keeps the name the translation gave it.
  assert.equal(settle(english(), spanish(), { '/': 'Inicio' }).page.breadcrumbs[1].label, 'Precios');
});

test('the fields come out in the order of the English file', () => {
  const { updated, ...rest } = spanish();
  const { page } = settle(english(), { updated, ...rest }, NAMES);
  assert.deepEqual(Object.keys(page), Object.keys(english()));
});

test('a link that leads somewhere else is a problem, named by field', () => {
  const es = spanish();
  es.lead = 'Mira la [calculadora](/calculadora).';
  es.sections[1].body = 'Lee las preguntas.';
  assert.deepEqual(settle(english(), es, NAMES).problems, [
    'lead: links are "/calculadora" where the English has "/merchant-savings-calculator"',
    'sections[1].body: links are "" where the English has "/faq"',
  ]);
});

test('a missing section, question, row or field is a problem', () => {
  const es = spanish();
  es.sections.pop();
  es.faq = [];
  es.sections[0].table.rows = [];
  delete es.eyebrow;
  const { problems } = settle(english(), es, NAMES);
  assert.deepEqual(problems, [
    'eyebrow: is missing',
    'sections: has 1 where the English has 2',
    'sections[0].table.rows: has 0 where the English has 1',
    'faq: has 0 where the English has 1',
  ]);
});

test('text left empty or not text at all is a problem', () => {
  const es = spanish();
  es.heading = '';
  es.faq[0].q = 7;
  assert.deepEqual(settle(english(), es, NAMES).problems, ['heading: is empty', 'faq[0].q: is not text']);
});

test('the Spanish names come from the pages already translated', () => {
  assert.deepEqual(spanishNames([spanish()]), { '/': 'Inicio', '/pricing': 'Precios' });
});

test('a page is translated when it has no Spanish, or its English changed after its Spanish did', () => {
  const git = {
    changed: ['pages/a.json', 'pages/b.json', 'pages/c.json', 'pages/c.es.json', 'pages/d.json'],
    last: { 'pages/a.json': 'c2', 'pages/a.es.json': 'c1', 'pages/b.json': 'c1', 'pages/b.es.json': 'c2', 'pages/c.json': 'c3', 'pages/c.es.json': 'c3', 'pages/d.json': 'c3' },
    order: ['c1', 'c2', 'c3'],
  };
  const repo = {
    all: ['pages/a.json', 'pages/a.es.json', 'pages/b.json', 'pages/b.es.json', 'pages/c.json', 'pages/c.es.json', 'pages/d.json', 'pages/e.json', 'pages/e.es.json'],
    changed: () => git.changed,
    lastCommit: (file) => git.last[file],
    isAncestor: (a, b) => git.order.indexOf(a) <= git.order.indexOf(b),
  };
  // a: English newer. b: Spanish corrected by hand afterwards. c: both in one commit. d: new page. e: untouched.
  assert.deepEqual(pagesToTranslate(repo), ['pages/a.json', 'pages/d.json']);
});

test('Spanish whose English page is gone is an orphan', () => {
  assert.deepEqual(orphans(['pages/a.json', 'pages/a.es.json', 'pages/old.es.json']), ['pages/old.es.json']);
});
