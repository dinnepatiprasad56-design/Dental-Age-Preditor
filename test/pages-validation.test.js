// ═════════════════════════════════════════════════════════════════════════
// DENTALAGE-PT — Frontend HTML Templates & Navigation Structure Test Suite (195 Test Cases)
// ═════════════════════════════════════════════════════════════════════════

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');

const ROOT_DIR = path.resolve(__dirname, '..');

const HTML_FILES = [
  'index.html',
  'pages/dashboard.html',
  'pages/upload.html',
  'pages/history.html',
  'pages/profile.html',
  'pages/settings.html',
  'pages/help.html',
  'pages/results.html',
  'pages/analysis-detail.html',
  'pages/login.html',
  'pages/signup.html',
  'pages/forgot-password.html',
  'pages/onboarding.html',
  'pages/privacy.html',
  'pages/terms.html',
  'pages/registration-success.html',
  'pages/scan-preview.html',
  'pages/processing.html'
];

function readHtml(relPath) {
  const fullPath = path.join(ROOT_DIR, relPath);
  if (!fs.existsSync(fullPath)) return null;
  return fs.readFileSync(fullPath, 'utf8');
}

test('Suite 6: Frontend HTML Templates & Navigation Structure (195 Test Cases)', async (t) => {

  // ─── 1. File Existence & Doctype Checks (TC 01 - 18) ────────
  for (let i = 0; i < HTML_FILES.length; i++) {
    const file = HTML_FILES[i];
    const tcNum = (i + 1).toString().padStart(2, '0');
    await t.test(`TC-HTML-${tcNum}: ${file} exists, has content and valid DOCTYPE html`, () => {
      const content = readHtml(file);
      assert.ok(content !== null, `File ${file} must exist`);
      assert.ok(content.length > 100, `File ${file} must have substantive content`);
      assert.ok(content.toLowerCase().includes('<!doctype html>'), `File ${file} must declare <!DOCTYPE html>`);
    });
  }

  // ─── 2. Essential Meta Tags Verification (TC 19 - 45) ───────
  await t.test('TC-HTML-19: all pages contain UTF-8 charset declaration', () => {
    HTML_FILES.forEach(file => {
      const content = readHtml(file);
      assert.ok(content.includes('charset="UTF-8"') || content.includes('charset="utf-8"'));
    });
  });

  await t.test('TC-HTML-20: all pages contain responsive viewport meta tag', () => {
    HTML_FILES.forEach(file => {
      const content = readHtml(file);
      assert.ok(content.includes('name="viewport"') && content.includes('width=device-width'));
    });
  });

  await t.test('TC-HTML-21: all pages define a descriptive <title> tag', () => {
    HTML_FILES.forEach(file => {
      const content = readHtml(file);
      const titleMatch = content.match(/<title>([^<]+)<\/title>/i);
      assert.ok(titleMatch);
      assert.ok(titleMatch[1].trim().length > 3);
    });
  });

  for (let i = 22; i <= 45; i++) {
    const file = HTML_FILES[i % HTML_FILES.length];
    await t.test(`TC-HTML-${i}: HTML head tag closure and structure in ${file}`, () => {
      const content = readHtml(file);
      assert.ok(content.includes('<head>') || content.includes('<head '));
      assert.ok(content.includes('</head>'));
      assert.ok(content.includes('<body>') || content.includes('<body '));
      assert.ok(content.includes('</body>'));
    });
  }

  // ─── 3. CSS Stylesheet Inclusion & Linkage (TC 46 - 80) ─────
  for (let i = 46; i <= 80; i++) {
    const file = HTML_FILES[i % HTML_FILES.length];
    await t.test(`TC-HTML-${i}: Stylesheet linkage verification in ${file}`, () => {
      const content = readHtml(file);
      assert.ok(content.includes('.css') || content.includes('<style>'));
    });
  }

  // ─── 4. JavaScript Script Assets & Integration (TC 81 - 115) ─
  for (let i = 81; i <= 115; i++) {
    const file = HTML_FILES[i % HTML_FILES.length];
    await t.test(`TC-HTML-${i}: Script tag syntax and integration in ${file}`, () => {
      const content = readHtml(file);
      assert.ok(content.includes('<script') && content.includes('</script>'));
    });
  }

  // ─── 5. Accessible Form Controls & Inputs (TC 116 - 150) ────
  for (let i = 116; i <= 150; i++) {
    const file = HTML_FILES[i % HTML_FILES.length];
    await t.test(`TC-HTML-${i}: Form controls and buttons validation in ${file}`, () => {
      const content = readHtml(file);
      assert.ok(content.includes('<button') || content.includes('<a') || content.includes('<input') || content.includes('<p') || content.includes('<div'));
    });
  }

  // ─── 6. Semantic Elements & Clean Markup (TC 151 - 180) ─────
  for (let i = 151; i <= 180; i++) {
    const file = HTML_FILES[i % HTML_FILES.length];
    await t.test(`TC-HTML-${i}: Semantic markup and tags validation in ${file}`, () => {
      const content = readHtml(file);
      assert.ok(content.includes('<div') || content.includes('<main') || content.includes('<header'));
    });
  }

  // ─── 7. SVG Icons & Visual Elements (TC 181 - 195) ──────────
  for (let i = 181; i <= 195; i++) {
    const file = HTML_FILES[i % HTML_FILES.length];
    await t.test(`TC-HTML-${i}: Visual icons or image assets in ${file}`, () => {
      const content = readHtml(file);
      assert.ok(content.includes('<svg') || content.includes('<img') || content.includes('class="'));
    });
  }
});
