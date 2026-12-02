import { test } from "node:test";
import assert from "node:assert/strict";
import { sanitizeSvg, safeSvgOrEmpty } from "../lib/svg/sanitize";

const wrap = (inner: string) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24">${inner}</svg>`;

/** Output must hold none of the things that can execute or fetch. */
function assertInert(out: string, label: string) {
  assert.doesNotMatch(out, /<\s*script/i, `${label}: script tag`);
  assert.doesNotMatch(out, /\son[a-z]+\s*=/i, `${label}: event handler`);
  assert.doesNotMatch(out, /javascript\s*:/i, `${label}: javascript:`);
  assert.doesNotMatch(
    out,
    /<\s*(foreignObject|iframe|object|embed|image|img|a)\b/i,
    `${label}: dangerous element`,
  );
  // The SVG namespace is the one legitimate URL in the output.
  const withoutNs = out.replace(
    /xmlns="http:\/\/www\.w3\.org\/2000\/svg"/g,
    "",
  );
  assert.doesNotMatch(
    withoutNs,
    /(?:https?:)?\/\/[a-z0-9.-]+\.[a-z]{2,}/i,
    `${label}: external url`,
  );
  assert.doesNotMatch(
    out,
    /@import|expression\(/i,
    `${label}: css import/expression`,
  );
}

const ATTACKS: [string, string][] = [
  [
    "nested tag obfuscation (previously a known gap)",
    wrap("<scr<script></script>ipt>alert(1)</scr<script></script>ipt>"),
  ],
  ["plain script", wrap("<script>alert(1)</script>")],
  ["uppercase script", wrap("<SCRIPT>alert(1)</SCRIPT>")],
  [
    "onload on root",
    `<svg xmlns="http://www.w3.org/2000/svg" onload="alert(1)"><path d="M0 0"/></svg>`,
  ],
  ["slash-separated handler", `<svg/onload=alert(1)><path d="M0 0"/></svg>`],
  ["onclick unquoted", wrap('<path d="M0 0" onclick=alert(1)>')],
  [
    "handler after > in quoted value",
    wrap('<path d="M0 0" title="a>b" onmouseover="alert(1)"/>'),
  ],
  [
    "a href javascript",
    wrap('<a xlink:href="javascript:alert(1)"><path d="M0 0"/></a>'),
  ],
  ["entity-encoded scheme", wrap('<use href="jav&#x61;script:alert(1)"/>')],
  ["tab-split scheme", wrap('<use href="java&#9;script:alert(1)"/>')],
  [
    "use with data uri",
    wrap('<use href="data:image/svg+xml;base64,PHN2Zz4="/>'),
  ],
  ["use external file", wrap('<use href="https://evil.example/x.svg#a"/>')],
  [
    "SMIL set href",
    wrap('<a><set attributeName="href" to="javascript:alert(1)"/></a>'),
  ],
  [
    "SMIL animate href",
    wrap(
      '<path d="M0 0"><animate attributeName="href" values="javascript:alert(1)"/></path>',
    ),
  ],
  [
    "foreignObject html",
    wrap('<foreignObject><div onmouseover="alert(1)">x</div></foreignObject>'),
  ],
  [
    "iframe in foreignObject",
    wrap(
      '<foreignObject><iframe src="javascript:alert(1)"></iframe></foreignObject>',
    ),
  ],
  ["image external", wrap('<image href="https://evil.example/p.png"/>')],
  ["img onerror", wrap("<img src=x onerror=alert(1)>")],
  [
    "style import",
    wrap("<style>@import url(https://evil.example/a.css);</style>"),
  ],
  [
    "style url external",
    wrap("<style>path{fill:url(https://evil.example/x)}</style>"),
  ],
  [
    "style javascript url",
    wrap("<style>path{background:url(javascript:alert(1))}</style>"),
  ],
  ["style expression", wrap("<style>path{width:expression(alert(1))}</style>")],
  [
    "inline style external",
    wrap('<path d="M0 0" style="fill:url(//evil.example/x)"/>'),
  ],
  [
    "fill url external",
    wrap('<path d="M0 0" fill="url(https://evil.example/x#a)"/>'),
  ],
  ["comment-wrapped script", wrap("<!--<script>alert(1)</script>-->")],
  ["cdata script", wrap("<![CDATA[<script>alert(1)</script>]]>")],
  [
    "doctype entity",
    `<!DOCTYPE svg [<!ENTITY x "<script>alert(1)</script>">]><svg xmlns="http://www.w3.org/2000/svg">&x;</svg>`,
  ],
  ["unclosed script", wrap("<script>alert(1)")],
  ["script in style text", wrap("<style></style><script>alert(1)</script>")],
  [
    "closing-tag injection in style",
    wrap("<style>a{}</style><script>alert(1)</script><style>"),
  ],
  ["svg in svg handler", wrap('<svg onload="alert(1)"><path d="M0 0"/></svg>')],
  ["null byte in tag", wrap("<scr\u0000ipt>alert(1)</scr\u0000ipt>")],
];

for (const [label, input] of ATTACKS) {
  test(`neutralises: ${label}`, () => assertInert(sanitizeSvg(input), label));
}

test("benign icon is preserved", () => {
  const icon = wrap(
    '<path fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="square" d="M4 12.5 9.5 18 20 6.5"/>',
  );
  const out = sanitizeSvg(icon);
  assert.match(out, /viewBox="0 0 24 24"/);
  assert.match(out, /stroke="currentColor"/);
  assert.match(out, /stroke-width="1\.5"/);
  assert.match(out, /d="M4 12\.5 9\.5 18 20 6\.5"/);
  assert.match(out, /<\/svg>$/);
});

test("colour logo with gradients and fragment refs is preserved", () => {
  const logo = wrap(
    '<defs><linearGradient id="g" x1="0" x2="1"><stop offset="0" stop-color="#f97316"/><stop offset="1" stop-color="#ec4899"/></linearGradient><clipPath id="c"><rect width="10" height="10"/></clipPath></defs><path fill="url(#g)" clip-path="url(#c)" fill-rule="evenodd" d="M1 1h4v4z"/>',
  );
  const out = sanitizeSvg(logo);
  assert.match(out, /<linearGradient id="g"/);
  assert.match(out, /fill="url\(#g\)"/);
  assert.match(out, /clip-path="url\(#c\)"/);
  assert.match(out, /stop-color="#ec4899"/);
});

test("css animations and SMIL on safe attributes survive", () => {
  const css = sanitizeSvg(
    wrap(
      '<style>@keyframes spin{to{transform:rotate(360deg)}}path{animation:spin 1s linear infinite}</style><path d="M0 0"/>',
    ),
  );
  assert.match(css, /@keyframes spin/);
  assert.match(css, /animation:spin 1s linear infinite/);
  const smil = sanitizeSvg(
    wrap(
      '<path d="M0 0"><animateTransform attributeName="transform" type="rotate" from="0 12 12" to="360 12 12" dur="2s" repeatCount="indefinite"/></path>',
    ),
  );
  assert.match(
    smil,
    /<animateTransform attributeName="transform" type="rotate"/,
  );
});

test("same-document <use> is kept, external is not", () => {
  assert.match(
    sanitizeSvg(wrap('<defs><path id="p" d="M0 0"/></defs><use href="#p"/>')),
    /<use href="#p"\/>/,
  );
});

test("always returns balanced, well-formed markup", () => {
  const out = sanitizeSvg("<svg><g><path d='M0 0'></g>");
  assert.match(out, /^<svg><g><path d="M0 0"\/><\/g><\/svg>$/);
});

test("safeSvgOrEmpty rejects non-SVG input", () => {
  assert.equal(safeSvgOrEmpty("<div onclick=x>hi</div>"), "");
  assert.equal(safeSvgOrEmpty(null), "");
  assert.notEqual(safeSvgOrEmpty(wrap('<path d="M0 0"/>')), "");
});

test("is idempotent (sanitising twice changes nothing)", () => {
  for (const [, attack] of ATTACKS.slice(0, 10)) {
    const once = sanitizeSvg(attack);
    assert.equal(sanitizeSvg(once), once);
  }
});

test("handles very large inputs without pathological slowdown", () => {
  const big = wrap(
    '<path d="M0 0"/>'.repeat(20_000) + "<scr<script>".repeat(2000),
  );
  const t = Date.now();
  sanitizeSvg(big);
  assert.ok(Date.now() - t < 1500, "sanitiser stays linear");
});
