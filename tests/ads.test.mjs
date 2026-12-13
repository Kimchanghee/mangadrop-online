import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';

// 2026-12-13: AdSense was removed (old account ca-pub-4490818204529253) and rebuilt as a
// config-gated toggle so the new account (withchcompany) only needs ca-pub-… in site.json.
// Contract: adsenseClient empty => zero AdSense trace in the layout and in dist.
test('site.json carries empty ad/analytics slots by default (ads off, no trace)', () => {
  const site = JSON.parse(readFileSync('src/data/site.json', 'utf8'));
  for (const key of ['adsenseClient', 'ga4Id', 'gscVerification']) {
    assert.equal(typeof site[key], 'string', `${key} must be a string in site.json`);
    assert.equal(site[key], '', `${key} must stay empty until the owner fills it`);
  }
});

test('layout renders AdSense only when adsenseClient is set', () => {
  const base = readFileSync('src/layouts/Base.astro', 'utf8');
  assert.match(base, /\{site\.adsenseClient && <meta name="google-adsense-account"/);
  assert.match(base, /\{site\.adsenseClient && \(\s*<script is:inline async src=\{`https:\/\/pagead2\.googlesyndication\.com/);
  // 광고단위는 조건부 컴포넌트로만 존재한다
  const slot = readFileSync('src/components/AdSlot.astro', 'utf8');
  assert.match(slot, /\{client && slot && \(/);
});

test('built pages carry no advertising loader, account meta or ad slot while ads are off', () => {
  for (const page of ['dist/index.html', 'dist/privacy/index.html']) {
    if (!existsSync(page)) continue;
    const html = readFileSync(page, 'utf8');
    assert.ok(!html.includes('pagead2.googlesyndication.com/pagead/js/adsbygoogle.js'), page);
    assert.ok(!html.includes('name="google-adsense-account"'), page);
    assert.ok(!/class="ad-slot/.test(html), page);
  }
});

test('ads.txt is generated from the configured publisher id (empty while ads are off)', () => {
  assert.ok(!existsSync('public/ads.txt'), 'static ads.txt must not pin an old publisher id');
  const route = readFileSync('src/pages/ads.txt.ts', 'utf8');
  assert.match(route, /adsensePublisherId\(site\.adsenseClient\)/);
});

test('privacy page does not describe an ad script state that no longer exists', () => {
  const privacy = readFileSync('src/pages/privacy.astro', 'utf8');
  assert.ok(!privacy.includes('site.adsEnabled'));
  assert.ok(!/광고 스크립트 상태/.test(privacy));
});
