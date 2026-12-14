#!/usr/bin/env node
// Writes the Spanish of every landing page whose English is new or has changed.
//
//   node tools/translate/translate.mjs                    pages changed since origin/main
//   node tools/translate/translate.mjs --base <ref>       pages changed since <ref>
//   node tools/translate/translate.mjs pages/pricing.json these pages, whatever git says
//   ... --dry-run                                         say which pages, and stop
//
// It asks Claude for the translation (glossary.md is the brief), then holds the answer to the
// English page (lib.mjs): anchors, link targets and table sizes. A page whose translation cannot
// be made to fit is left as it was and the run fails, naming it. Spanish never stops the site
// being published: a page whose Spanish is missing or behind is shown in English, with a warning.
//
// Credentials: ANTHROPIC_API_KEY, or an `ant auth login` profile on your own machine.

import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import Anthropic from '@anthropic-ai/sdk';
import { orphans, pagesToTranslate, settle, spanishNames, spanishOf } from './lib.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, '../..');
const MODEL = 'claude-opus-5-5';
const AT_ONCE = 4;

const args = process.argv.slice(2);
const dryRun = args.includes('--dry-run');
const baseAt = args.indexOf('--base');
const base = baseAt >= 0 ? args[baseAt + 1] : 'origin/main';
const named = args.filter((arg, i) => !arg.startsWith('--') && !(baseAt >= 0 && i === baseAt + 1));

const git = (...argv) => execFileSync('git', argv, { cwd: root, encoding: 'utf8' }).trim();
const lines = (out) => (out ? out.split('\n') : []);
const tried = (fn) => { try { return fn(); } catch { return undefined; } };
const read = (file) => JSON.parse(fs.readFileSync(path.join(root, file), 'utf8'));

const all = lines(git('ls-files', '--cached', '--others', '--exclude-standard', '--', 'pages')).filter((file) => fs.existsSync(path.join(root, file)));
const repo = {
  all,
  changed: () => lines(git('diff', '--name-only', `${base}...HEAD`, '--', 'pages')),
  lastCommit: (file) => git('log', '-1', '--format=%H', '--', file),
  isAncestor: (a, b) => tried(() => { git('merge-base', '--is-ancestor', a, b); return true; }) ?? false,
};

const pages = named.length ? named.map((file) => path.relative(root, path.resolve(file))) : pagesToTranslate(repo);
const gone = orphans(all);
console.log(pages.length ? `To translate:\n${pages.map((p) => `  ${p}`).join('\n')}` : 'No page needs Spanish.');
if (gone.length) console.log(`Spanish whose English page is gone:\n${gone.map((p) => `  ${p}`).join('\n')}`);
if (dryRun) process.exit(0);

for (const file of gone) fs.rmSync(path.join(root, file));
if (!pages.length) process.exit(0);

const client = new Anthropic();
const brief = fs.readFileSync(path.join(here, 'glossary.md'), 'utf8');
const names = spanishNames(all.filter((file) => file.endsWith('.es.json') && !gone.includes(file)).map(read));
const today = new Date().toISOString().slice(0, 10);

/** One request. Throws if the model declined, ran out of room, or did not answer with JSON. */
async function ask(messages) {
  const message = await client.beta.messages
    .stream({
      model: MODEL,
      max_tokens: 64000,
      thinking: { type: 'adaptive' },
      output_config: { effort: 'high' },
      // If the model declines a page, the API retries it on the model Anthropic names for that case.
      betas: ['server-side-fallback-2026-07-01'],
      fallbacks: 'default',
      system: [{ type: 'text', text: brief, cache_control: { type: 'ephemeral' } }],
      messages,
    })
    .finalMessage();
  if (message.stop_reason === 'refusal') throw new Error(`the model declined (${message.stop_details?.category ?? 'no category'})`);
  if (message.stop_reason === 'max_tokens') throw new Error('the answer was cut off: the page is too long for one request');
  const answer = message.content.filter((block) => block.type === 'text').map((block) => block.text).join('');
  const json = answer.slice(answer.indexOf('{'), answer.lastIndexOf('}') + 1);
  const page = tried(() => JSON.parse(json));
  if (!page) throw new Error('the answer was not a JSON file');
  return { message, page };
}

function request(file, english) {
  const es = spanishOf(file);
  const known = Object.fromEntries(english.breadcrumbs.filter((crumb) => names[crumb.href]).map((crumb) => [crumb.href, names[crumb.href]]));
  const parts = [`Spanish names of pages, by address:\n${JSON.stringify(known, null, 2)}`];
  const before = tried(() => git('show', `${base}:${file}`));
  if (fs.existsSync(path.join(root, es))) {
    if (before) parts.push(`The English page as it was:\n${before}`);
    parts.push(`The Spanish page as it is now:\n${fs.readFileSync(path.join(root, es), 'utf8')}`);
  }
  parts.push(`The English page to translate (${file}):\n${JSON.stringify(english, null, 2)}`);
  return parts.join('\n\n');
}

async function translate(file) {
  const english = read(file);
  const messages = [{ role: 'user', content: request(file, english) }];
  let problems = [];
  for (let attempt = 0; attempt < 2; attempt += 1) {
    const { message, page } = await ask(messages);
    const settled = settle(english, { ...page, updated: today }, names);
    problems = settled.problems;
    if (!problems.length) {
      fs.writeFileSync(path.join(root, spanishOf(file)), `${JSON.stringify(settled.page, null, 2)}\n`);
      return;
    }
    // Say what is wrong and ask once more, with the model's own answer (thinking included) kept.
    messages.push({ role: 'assistant', content: message.content });
    messages.push({ role: 'user', content: `That is not yet the same page in Spanish:\n${problems.map((p) => `- ${p}`).join('\n')}\n\nAnswer again with the complete corrected JSON file.` });
  }
  throw new Error(`the translation does not fit the English page:\n${problems.map((p) => `    ${p}`).join('\n')}`);
}

const failed = [];
const queue = [...pages];
await Promise.all(Array.from({ length: AT_ONCE }, async () => {
  for (let file = queue.shift(); file; file = queue.shift()) {
    try {
      await translate(file);
      console.log(`ok    ${spanishOf(file)}`);
    } catch (error) {
      // Most specific first; the SDK has already retried what retrying can fix.
      const why = error instanceof Anthropic.AuthenticationError ? 'the API key was refused'
        : error instanceof Anthropic.RateLimitError ? 'rate limited'
        : error instanceof Anthropic.APIError ? `API error ${error.status}: ${error.message}`
        : error.message;
      failed.push(file);
      console.log(`FAIL  ${file}: ${why}`);
    }
  }
}));

if (failed.length) {
  console.log(`\n${failed.length} of ${pages.length} not translated. Their Spanish is unchanged; translate them by hand or run this again.`);
  process.exit(1);
}
