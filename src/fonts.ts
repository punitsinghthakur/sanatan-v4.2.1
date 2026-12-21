import {continueRender, delayRender, staticFile} from 'remotion';

// public/fonts के फ़ॉन्ट लोड करता है ताकि मात्राएँ सही जुड़ें।
// रेंडर तब तक रुका रहता है जब तक फ़ॉन्ट तैयार न हों।
const DEVA = 'U+0900-097F, U+1CD0-1CF9, U+200C-200D, U+20A8, U+20B9, U+25CC, U+A830-A839, U+A8E0-A8FF';
const LATIN = 'U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+2000-206F, U+2074, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD';

const faces: {family: string; file: string; weight: string; range: string}[] = [
  ...['700', '900'].flatMap((w) => [
    {family: 'Noto Sans Devanagari', file: `noto-sans-devanagari-devanagari-${w}-normal.woff2`, weight: w, range: DEVA},
    {family: 'Noto Sans Devanagari', file: `noto-sans-devanagari-latin-${w}-normal.woff2`, weight: w, range: LATIN},
  ]),
  {family: 'Rozha One', file: 'rozha-one-devanagari-400-normal.woff2', weight: '400', range: DEVA},
  {family: 'Rozha One', file: 'rozha-one-latin-400-normal.woff2', weight: '400', range: LATIN},
];

if (typeof document !== 'undefined' && !(window as unknown as {__fontsLoading?: boolean}).__fontsLoading) {
  (window as unknown as {__fontsLoading?: boolean}).__fontsLoading = true;
  const handle = delayRender('Loading fonts');
  Promise.all(
    faces.map((f) =>
      new FontFace(f.family, `url(${staticFile(`fonts/${f.file}`)}) format('woff2')`, {weight: f.weight, unicodeRange: f.range})
        .load()
        .then((face) => document.fonts.add(face)),
    ),
  )
    .then(() => continueRender(handle))
    .catch((err) => {
      console.error('Font load failed', err);
      continueRender(handle);
    });
}
