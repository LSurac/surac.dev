// Guards the rules of docs/design.md that a review overlooks. Fails on
//   1. a raw colour outside src/styles/_colors.scss,
//   2. a raw width in a media query outside src/styles/_breakpoints.scss,
//   3. a custom property that nothing defines, and a global one that nothing uses,
//   4. a pair of text and ground below its WCAG 2.2 AA contrast, in either theme.
// Runs with `npm run lint`.
import { readdirSync, readFileSync } from 'node:fs';
import { join, relative, resolve, sep } from 'node:path';

const projectRoot = resolve(import.meta.dirname, '..');
const COLORS_FILE = 'src/styles/_colors.scss';
const BREAKPOINTS_FILE = 'src/styles/_breakpoints.scss';

/** What has to be readable on what: 4.5 for text, 3 for the outline of a control and the focus ring. */
const TEXT = 4.5;
const OUTLINE = 3;
const PAIRS = [
  ...['text', 'text-soft', 'text-muted', 'accent', 'danger', 'success', 'warning'].flatMap((text) => [
    [text, 'bg', TEXT],
    [text, 'surface', TEXT],
  ]),
  ['on-primary', 'primary', TEXT],
  ['on-accent', 'accent', TEXT],
  ['text', 'danger-soft', TEXT],
  ['danger', 'danger-soft', TEXT],
  ['text', 'success-soft', TEXT],
  ['accent', 'success-soft', TEXT],
  ['border-control', 'bg', OUTLINE],
  ['border-control', 'surface', OUTLINE],
  ['focus', 'bg', OUTLINE],
  ['focus', 'surface', OUTLINE],
];

const RAW_COLOR = /#(?:[0-9a-f]{8}|[0-9a-f]{6}|[0-9a-f]{3,4})\b|\b(?:rgb|hsl|oklch)a?\(/i;
const RAW_WIDTH = /@(?:media|container)[^{]*\d(?:px|r?em)\b/;
const DEFINITION = /(--[a-z][a-z0-9-]*)\s*:/g;
const USE = /var\((--[a-z][a-z0-9-]*)/g;

const files = readdirSync(join(projectRoot, 'src'), { recursive: true })
  .filter((name) => name.endsWith('.scss'))
  .map((name) => {
    const path = join(projectRoot, 'src', name);
    return {
      name: relative(projectRoot, path).split(sep).join('/'),
      // Comments may name a colour or a width; line breaks stay, so line numbers stay right.
      text: readFileSync(path, 'utf8').replace(/\/\/.*$/gm, ''),
    };
  });

function matches(text, pattern) {
  return [...text.matchAll(pattern)].map((match) => match[1]);
}

function rawValues() {
  return files.flatMap(({ name, text }) =>
    text.split('\n').flatMap((line, index) => {
      const at = `${name}:${index + 1}`;
      return [
        ...(name !== COLORS_FILE && RAW_COLOR.test(line) ? [`${at} has a raw colour: ${line.trim()}`] : []),
        ...(name !== BREAKPOINTS_FILE && RAW_WIDTH.test(line)
          ? [`${at} has a raw width: ${line.trim()}`]
          : []),
      ];
    }),
  );
}

function tokenProblems() {
  const isGlobal = ({ name }) => name.startsWith('src/styles/');
  const defined = new Set(files.flatMap(({ text }) => matches(text, DEFINITION)));
  const used = new Set(files.flatMap(({ text }) => matches(text, USE)));
  const globals = new Set(files.filter(isGlobal).flatMap(({ text }) => matches(text, DEFINITION)));
  // A use with a fallback (`var(--button-padding, …)`) is an offer to the parent, not a missing token.
  const required = files.flatMap(({ name, text }) =>
    matches(text, /var\((--[a-z][a-z0-9-]*)\)/g).map((token) => ({ name, token })),
  );
  return [
    ...required
      .filter(({ token }) => !defined.has(token))
      .map(({ name, token }) => `${name} uses ${token}, which nothing defines`),
    ...[...globals].filter((token) => !used.has(token)).map((token) => `${token} is defined but never used`),
  ];
}

function luminance(hex) {
  const [red, green, blue] = [1, 3, 5]
    .map((start) => parseInt(hex.slice(start, start + 2), 16) / 255)
    .map((value) => (value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4));
  return 0.2126 * red + 0.7152 * green + 0.0722 * blue;
}

function contrast(one, other) {
  const [light, dark] = [luminance(one), luminance(other)].sort((a, b) => b - a);
  return (light + 0.05) / (dark + 0.05);
}

/** The colour tokens of one theme, with the Sass palette resolved to its hex values. */
function readTheme(block, palette) {
  const tokens = [...block.matchAll(/--color-([a-z-]+):\s*(?:#\{\$([a-z-]+)\}|(#[0-9a-f]{6}));/g)];
  return new Map(tokens.map(([, token, variable, hex]) => [token, hex ?? palette.get(variable)]));
}

function contrastProblems() {
  const text = files.find(({ name }) => name === COLORS_FILE).text;
  const palette = new Map(
    [...text.matchAll(/^\$([a-z-]+):\s*(#[0-9a-f]{6});/gm)].map(([, key, hex]) => [key, hex]),
  );
  const [lightBlock, darkBlock = ''] = text.split('prefers-color-scheme: dark');
  const themes = { light: readTheme(lightBlock, palette), dark: readTheme(darkBlock, palette) };

  return Object.entries(themes).flatMap(([theme, colors]) =>
    PAIRS.flatMap(([front, back, needed]) => {
      if (!colors.get(front) || !colors.get(back)) {
        return [`${theme}: ${front} or ${back} has no colour`];
      }
      const ratio = contrast(colors.get(front), colors.get(back));
      return ratio < needed
        ? [`${theme}: ${front} on ${back} has a contrast of ${ratio.toFixed(2)}, needs ${needed}`]
        : [];
    }),
  );
}

const problems = [...rawValues(), ...tokenProblems(), ...contrastProblems()];
if (problems.length > 0) {
  console.error(problems.join('\n'));
  console.error(`\n${problems.length} style problem(s). The rules are in docs/design.md.`);
  process.exit(1);
}
console.log(`Styles: ${files.length} files checked, ${PAIRS.length} colour pairs readable in both themes.`);
