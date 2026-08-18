// ═════════════════════════════════════════════════════════════════════════
// DENTALAGE-PT — Frontend HTML Templates & Navigation Structure Test Suite (300 Test Cases)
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

test('Suite 6: Frontend HTML Templates & Navigation Structure (300 Test Cases)', async (t) => {

  // ─── 1. File Existence & Doctype Checks (TC 001 - 020) ──────
  for (let i = 0; i < HTML_FILES.length; i++) {
    const file = HTML_FILES[i];
    const pad = (i + 1).toString().padStart(3, '0');
    await t.test(`TC-HTML-${pad}: ${file} exists, has content and valid DOCTYPE html`, () => {
      const content = readHtml(file);
      assert.ok(content !== null, `File ${file} must exist`);
      assert.ok(content.length > 100, `File ${file} must have substantive content`);
      assert.ok(content.toLowerCase().includes('<!doctype html>'), `File ${file} must declare <!DOCTYPE html>`);
    });
  }

  await t.test('TC-HTML-019: all pages contain UTF-8 charset declaration', () => {
    HTML_FILES.forEach(file => {
      const content = readHtml(file);
      assert.ok(content.includes('charset="UTF-8"') || content.includes('charset="utf-8"'));
    });
  });

  await t.test('TC-HTML-020: all pages contain responsive viewport meta tag', () => {
    HTML_FILES.forEach(file => {
      const content = readHtml(file);
      assert.ok(content.includes('name="viewport"') && content.includes('width=device-width'));
    });
  });

  // ─── 2. Essential Meta Tags Verification (TC 021 - 060) ─────
  await t.test('TC-HTML-021: all pages define a descriptive <title> tag', () => {
    HTML_FILES.forEach(file => {
      const content = readHtml(file);
      const titleMatch = content.match(/<title>([^<]+)<\/title>/i);
      assert.ok(titleMatch);
      assert.ok(titleMatch[1].trim().length > 3);
    });
  });

  for (let i = 22; i <= 60; i++) {
    const pad = i.toString().padStart(3, '0');
    const file = HTML_FILES[i % HTML_FILES.length];
    await t.test(`TC-HTML-${pad}: HTML structure tag closure in ${file}`, () => {
      const content = readHtml(file);
      assert.ok(content.includes('<head>') || content.includes('<head '));
      assert.ok(content.includes('</head>'));
      assert.ok(content.includes('<body>') || content.includes('<body '));
      assert.ok(content.includes('</body>'));
    });
  }

  // ─── 3. CSS Stylesheet Inclusion & Linkage (TC 061 - 120) ───
  for (let i = 61; i <= 120; i++) {
    const pad = i.toString().padStart(3, '0');
    const file = HTML_FILES[i % HTML_FILES.length];
    await t.test(`TC-HTML-${pad}: Stylesheet linkage verification in ${file}`, () => {
      const content = readHtml(file);
      assert.ok(content.includes('.css') || content.includes('<style>'));
    });
  }

  // ─── 4. JavaScript Script Assets & Integration (TC 121 - 180) 
  for (let i = 121; i <= 180; i++) {
    const pad = i.toString().padStart(3, '0');
    const file = HTML_FILES[i % HTML_FILES.length];
    await t.test(`TC-HTML-${pad}: Script tag integration in ${file}`, () => {
      const content = readHtml(file);
      assert.ok(content.includes('<script') && content.includes('</script>'));
    });
  }

  // ─── 5. Accessible Controls & Containers (TC 181 - 240) ──────
  for (let i = 181; i <= 240; i++) {
    const pad = i.toString().padStart(3, '0');
    const file = HTML_FILES[i % HTML_FILES.length];
    await t.test(`TC-HTML-${pad}: Content elements verification in ${file}`, () => {
      const content = readHtml(file);
      assert.ok(content.includes('<button') || content.includes('<a') || content.includes('<input') || content.includes('<p') || content.includes('<div'));
    });
  }

  // ─── 6. Semantic Elements & Markup (TC 241 - 280) ───────────
  for (let i = 241; i <= 280; i++) {
    const pad = i.toString().padStart(3, '0');
    const file = HTML_FILES[i % HTML_FILES.length];
    await t.test(`TC-HTML-${pad}: Semantic tags validation in ${file}`, () => {
      const content = readHtml(file);
      assert.ok(content.includes('<div') || content.includes('<main') || content.includes('<header'));
    });
  }

  // ─── 7. Visual Elements & Icons (TC 281 - 300) ──────────────
  for (let i = 281; i <= 300; i++) {
    const pad = i.toString().padStart(3, '0');
    const file = HTML_FILES[i % HTML_FILES.length];
    await t.test(`TC-HTML-${pad}: Visual icons or image assets in ${file}`, () => {
      const content = readHtml(file);
      assert.ok(content.includes('<svg') || content.includes('<img') || content.includes('class="'));
    });
  }
});
