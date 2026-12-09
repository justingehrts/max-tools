// node tests/e2e_public.js <public page url> <screenshot dir>   (run by tests/test_public_page_browser.py)
'use strict';
const { chromium } = require('playwright');
const assert = require('assert');
const fs = require('fs'), path = require('path');
const [PAGE, SHOTS] = process.argv.slice(2);
(async () => {
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport: { width: 1100, height: 900 } });
  await ctx.grantPermissions(['clipboard-read', 'clipboard-write']);
  const p = await ctx.newPage(); const errors = []; p.on('pageerror', e => errors.push(e.message)); p.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
  // the nws-prob-precip site is another repo: answer its status file and KMZs from fixtures; Leaflet and the basemap tiles come from local copies
  const PPPB = 'https://justingehrts.github.io/nws-prob-precip', FIXD = path.join(__dirname, 'fixtures', 'ppp'), VEND = path.join(__dirname, 'vendor', 'leaflet');
  const PNG1 = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==', 'base64');
  const iso = () => new Date().toISOString().replace(/\.\d+Z$/, 'Z');
  await ctx.route(PPPB + '/status.json', r => r.fulfill({ status: 200, contentType: 'application/json', headers: { 'access-control-allow-origin': '*' }, body: JSON.stringify({
    generatedUtc: iso(), cycle: '2026120911', cycleUtc: '2026-12-09T11:00Z', region: 'co', files: new Array(42).fill('x'), missing: ['co/24hr/ice_expected/12z_day1.kmz'],
    windows: { '24hr': { '12z_day1': { fhour: 25, endsUtc: '2026-12-10T12:00Z' }, '12z_day2': { fhour: 49, endsUtc: '2026-12-11T12:00Z' } }, '48hr': { '12z_day2': null } } }) }));
  await ctx.route(PPPB + '/co/**', r => r.fulfill({ status: 200, contentType: 'application/vnd.google-earth.kmz', headers: { 'access-control-allow-origin': '*' },
    body: fs.readFileSync(path.join(FIXD, /ice_/.test(r.request().url()) ? 'empty.kmz' : 'snow.kmz')) }));
  await ctx.route('https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/*', r => { const css = r.request().url().endsWith('.css');
    r.fulfill({ status: 200, contentType: css ? 'text/css' : 'application/javascript', headers: { 'access-control-allow-origin': '*' }, body: fs.readFileSync(path.join(VEND, css ? 'leaflet.css' : 'leaflet.js')) }); });
  await ctx.route('https://server.arcgisonline.com/**', r => r.fulfill({ status: 200, contentType: 'image/png', body: PNG1 }));
  // the daily-record-dots site is another repo too: answer its status file here
  await ctx.route('https://justingehrts.github.io/daily-record-dots/status.json', r => r.fulfill({ status: 200, contentType: 'application/json',
    headers: { 'access-control-allow-origin': '*' }, body: JSON.stringify({ generatedUtc: new Date().toISOString().replace(/\.\d+Z$/, 'Z'), kmz: 28 }) }));
  // the river-flood-dots site is another repo (and may not be published yet): answer its status file here
  await ctx.route('https://justingehrts.github.io/river-flood-dots/status.json', r => r.fulfill({ status: 200, contentType: 'application/json',
    headers: { 'access-control-allow-origin': '*' }, body: JSON.stringify({ updated_utc: new Date().toISOString().slice(0, 16).replace('T', ' ') + ' UTC', gauges_shown: 6860 }) }));
  await p.goto(PAGE);
  // first visit: the market picker, no login anywhere, the setup box links to the private configurator
  await p.waitForSelector('#picker:not([hidden])');
  assert.strictEqual(await p.getAttribute('.setup a.go', 'href'), 'https://www.justingehrts.com/max/');
  assert.match(await p.textContent('.setup'), /A password is required\. Contact Justin Gehrts for login information\./);
  assert.strictEqual(await p.evaluate(() => document.activeElement.tagName), 'BODY', 'page load must not steal focus');
  await p.fill('#mq', 'wbns');
  assert.deepStrictEqual(await p.$$eval('#mlist button', b => b.map(x => x.textContent)), ['Columbus, OH']);   // call letters search, names shown
  await p.click('#mlist button');
  assert.strictEqual(await p.isVisible('#chosen'), true);
  assert.strictEqual(await p.textContent('#ffg-title'), 'Flash flood guidance for Columbus, OH');
  assert.deepStrictEqual(await p.$$eval('#ffg-urls button[data-copy]', b => b.map(x => x.getAttribute('data-copy'))),
    ['1', '3', '6'].map(h => PAGE.replace(/index\.html$/, '').replace(/\/$/, '') + '/markets/columbus-oh/Custom_FFG_' + h + 'hr.kmz'));
  await p.click('#ffg-urls tr:nth-child(2) button');
  assert.match(await p.evaluate(() => navigator.clipboard.readText()), /markets\/columbus-oh\/Custom_FFG_3hr\.kmz$/);
  assert.match(await p.getAttribute('#customize', 'href'), /^https:\/\/www\.justingehrts\.com\/max\/\?market=columbus-oh$/);
  await p.screenshot({ path: SHOTS + '/public-market.png', fullPage: true });
  // remembered on this device
  await p.reload(); await p.waitForSelector('#chosen:not([hidden])');
  assert.strictEqual(await p.textContent('#ffg-title'), 'Flash flood guidance for Columbus, OH');
  // the default ramp and the presets are shown, Standard first and marked as the default
  assert.deepStrictEqual(await p.$$eval('#ramp-list .rname', e => e.map(x => x.textContent)), ['Standard', 'Reds', 'Blues', 'For dark maps']);
  assert.match(await p.textContent('#ramp-list .ramp:first-child'), /Default/);
  assert.strictEqual(await p.$$eval('#ramp-list .rstrip span', s => s.length), 28);
  assert.strictEqual(await p.$eval('#ramp-list .rstrip span', s => s.style.backgroundColor), 'rgb(109, 0, 26)');   // Standard's first band, #6d001a
  // each ramp has its sample picture, and they load
  assert.deepStrictEqual(await p.$$eval('#ramp-list img', i => i.map(x => x.getAttribute('src').replace(/^.*\//, ''))), ['ffg-sample-standard.jpg', 'ffg-sample-reds.jpg', 'ffg-sample-blues.jpg', 'ffg-sample-dark-maps.jpg']);
  await p.$$eval('#ramp-list img', i => i.forEach(x => x.scrollIntoView()));
  await p.waitForFunction(() => [...document.querySelectorAll('#ramp-list img')].every(m => m.complete && m.naturalWidth > 0));
  await p.evaluate(() => window.scrollTo(0, 0));
  // change market (keyboard: Enter picks the first match)
  await p.click('#change'); assert.strictEqual(await p.evaluate(() => document.activeElement.id), 'mq');
  await p.fill('#mq', 'seattle'); await p.keyboard.press('Enter');
  assert.match(await p.textContent('#ffg-title'), /Seattle/);
  // record dots: 28 copy buttons + copy all, no market needed
  await p.click('#tab-records');
  assert.strictEqual(await p.isVisible('.setup'), false);
  assert.strictEqual(await p.$$eval('#rec-urls button[data-copy]', b => b.length), 28);
  await p.click('#copy-all'); assert.strictEqual((await p.evaluate(() => navigator.clipboard.readText())).split('\n').length, 28);
  assert.strictEqual((await p.evaluate(() => navigator.clipboard.readText())).split('\n')[0], 'https://justingehrts.github.io/daily-record-dots/D1_HIMAX.kmz');
  assert.match(await p.textContent('#panel-records'), /Changing how the dots look in Max/);
  // river flood dots: the address is copyable (and the station setup box belongs to the FFG tab only)
  await p.click('#tab-river');
  assert.strictEqual(await p.isVisible('.setup'), false);
  assert.match(await p.textContent('#panel-river'), /river-flood-dots\/observed_rivers\.kmz/);
  await p.waitForFunction(() => /6860 gauges/.test(document.getElementById('fresh-river').textContent));
  assert.ok(!(await p.getAttribute('#fresh-river', 'class') || '').includes('bad'));
  await p.$eval('#panel-river img', i => i.scrollIntoView()); await p.waitForFunction(() => { const m = document.querySelector('#panel-river img'); return m && m.complete && m.naturalWidth > 0; });
  assert.deepStrictEqual(await p.$$eval('#panel-river button[data-copy]', b => b.map(x => x.getAttribute('data-copy'))),
    ['https://justingehrts.github.io/river-flood-dots/observed_rivers.kmz', 'https://justingehrts.github.io/river-flood-dots/forecast_rivers.kmz']);
  await p.click('#panel-river tr:nth-child(2) button[data-copy]'); assert.strictEqual(await p.evaluate(() => navigator.clipboard.readText()), 'https://justingehrts.github.io/river-flood-dots/forecast_rivers.kmz');
  // every app tab, with a link out and loaded screenshots
  // two groups: only the chosen group's tabs show; each group remembers its last tab
  assert.deepStrictEqual(await p.$$eval('[role=tab]:not([hidden])', t => t.map(x => x.id)), ['tab-ffg', 'tab-records', 'tab-river', 'tab-ppp']);
  await p.click('.grp[data-group=apps]');
  assert.deepStrictEqual(await p.$$eval('[role=tab]:not([hidden])', t => t.map(x => x.id)), ['tab-astrographics', 'tab-graph-maker', 'tab-gridded-climo', 'tab-tornado-counter', 'tab-geotiff-to-kmz']);
  assert.strictEqual(await p.getAttribute('.grp[data-group=apps]', 'aria-pressed'), 'true');
  assert.strictEqual(await p.evaluate(() => document.querySelector('[aria-selected=true]').id), 'tab-astrographics');
  for (const [id, url] of [['astrographics', 'https://astrographics.streamlit.app/'], ['graph-maker', 'https://maxgraphmaker.streamlit.app/'], ['gridded-climo', 'https://gridded-climo.streamlit.app/'], ['tornado-counter', 'https://dat-tornado-counter.streamlit.app/'], ['geotiff-to-kmz', 'https://geotiff2kmz.streamlit.app/']]) {
    await p.click('#tab-' + id);
    assert.strictEqual(await p.getAttribute('#panel-' + id + ' .open-app', 'href'), url);
    await p.waitForFunction(i => [...document.querySelectorAll('#panel-' + i + ' img')].every(m => m.complete), id);
    assert.strictEqual(await p.$$eval('#panel-' + id + ' img', ims => ims.filter(m => m.naturalWidth === 0).length), 0, id + ' screenshots load');
  }
  // keyboard + deep links
  await p.focus('#tab-astrographics'); await p.keyboard.press('End'); assert.strictEqual(await p.evaluate(() => document.activeElement.id), 'tab-geotiff-to-kmz');
  await p.keyboard.press('ArrowRight'); assert.strictEqual(await p.evaluate(() => document.activeElement.id), 'tab-astrographics');   // wraps inside the group
  await p.click('#tab-graph-maker'); await p.click('.grp[data-group=layers]');                                                       // back to Layers: its last tab (River) returns
  assert.strictEqual(await p.evaluate(() => document.querySelector('[aria-selected=true]').id), 'tab-river');
  await p.click('.grp[data-group=apps]'); assert.strictEqual(await p.evaluate(() => document.querySelector('[aria-selected=true]').id), 'tab-graph-maker');
  await p.click('.grp[data-group=layers]'); await p.focus('#tab-river'); await p.keyboard.press('Home'); assert.strictEqual(await p.evaluate(() => document.activeElement.id), 'tab-ffg');
  // probabilistic precip: fixed addresses, a Leaflet preview of the real KMZ (fixtures), the empty-layer case, and the full address list
  await p.click('#tab-ppp');
  await p.waitForFunction(() => /areas\./.test(document.getElementById('ppp-status').textContent));
  assert.match(await p.textContent('#ppp-status'), /^3 areas\. Valid until/);
  assert.strictEqual(await p.$$eval('#ppp-legend li', l => l.length), 2);                                  // two distinct (name, color) pairs
  assert.ok(await p.$('#ppp-map canvas'), 'Leaflet drew the polygons on a canvas');
  assert.strictEqual(await p.textContent('#ppp-url'), PPPB + '/co/24hr/snow_expected/12z_day1.kmz');
  await p.click('#ppp-copy'); assert.strictEqual(await p.evaluate(() => navigator.clipboard.readText()), PPPB + '/co/24hr/snow_expected/12z_day1.kmz');
  assert.match(await p.textContent('#ppp-win option:first-child'), /^24 hours ending /);
  assert.match(await p.textContent('#ppp-win option:nth-child(3)'), /48 hours \(none this cycle\)/);
  await p.selectOption('#ppp-prod', '4'); assert.strictEqual(await p.textContent('#ppp-url'), PPPB + '/co/24hr/snow_prob_gt_4in/12z_day1.kmz');
  await p.selectOption('#ppp-win', '2'); assert.strictEqual(await p.textContent('#ppp-url'), PPPB + '/co/48hr/snow_prob_gt_4in/12z_day2.kmz');
  assert.match(await p.textContent('#ppp-note'), /no forecast in the current cycle/);
  await p.selectOption('#ppp-haz', 'ice');                                                                  // product falls back to the expected amount; the fixture is an empty KMZ
  assert.strictEqual(await p.textContent('#ppp-url'), PPPB + '/co/48hr/ice_expected/12z_day2.kmz');
  await p.waitForFunction(() => /Nothing is forecast/.test(document.getElementById('ppp-status').textContent));
  assert.strictEqual(await p.$$eval('#ppp-legend li', l => l.length), 0);
  assert.ok(!(await p.getAttribute('#fresh-ppp', 'class')).includes('bad'), await p.textContent('#fresh-ppp'));
  assert.match(await p.textContent('#fresh-ppp'), /Forecast cycle 11Z/);
  await p.click('#ppp-all-d summary'); await p.waitForFunction(() => document.querySelectorAll('#ppp-all tr').length === 42);
  assert.strictEqual(await p.$$eval('#ppp-all button[data-copy]', b => b.length), 42);
  await p.click('.grp[data-group=layers]'); await p.click('#tab-ffg');
  const d = await ctx.newPage(); await d.goto(PAGE + (PAGE.includes('#') ? '' : '#record-dots'));
  assert.strictEqual(await d.evaluate(() => document.querySelector('[aria-selected=true]').id), 'tab-records');
  const da = await ctx.newPage(); await da.goto(PAGE + '#tornado-counter');                                                          // a deep link to an app opens the Apps group
  assert.strictEqual(await da.evaluate(() => document.querySelector('[aria-selected=true]').id), 'tab-tornado-counter');
  assert.strictEqual(await da.getAttribute('.grp[data-group=apps]', 'aria-pressed'), 'true');
  assert.strictEqual(await da.isVisible('#tab-ffg'), false);
  // a market sent from the private configurator (?market=) is used and remembered
  const l = await ctx.newPage(); await l.goto(PAGE + '?market=denver-co');
  assert.match(await l.textContent('#ffg-title'), /Denver/);
  // status strip is fresh, and nothing contacted a login
  for (const id of ['ffg', 'records']) assert.ok(!(await p.getAttribute('#fresh-' + id, 'class')).includes('bad'), await p.textContent('#fresh-' + id));
  // outdated data: a river status 3 hours old is flagged (limit 2 h) with the last successful run; one 100 minutes old is not
  const old = await ctx.newPage();
  const riverAt = min => r => r.fulfill({ status: 200, contentType: 'application/json', headers: { 'access-control-allow-origin': '*' },
    body: JSON.stringify({ updated_utc: new Date(Date.now() - min * 60000).toISOString().slice(0, 16).replace('T', ' ') + ' UTC', gauges_shown: 5 }) });
  await old.route('https://justingehrts.github.io/river-flood-dots/status.json', riverAt(180)); await old.goto(PAGE + '#river-flood-dots');
  await old.waitForFunction(() => /Outdated/.test(document.getElementById('fresh-river').textContent));
  assert.match(await old.textContent('#fresh-river'), /Warning: Outdated data\. Last successful run: .* \(3 hours ago\)/);
  assert.ok((await old.getAttribute('#fresh-river', 'class')).includes('bad'));
  await old.unroute('https://justingehrts.github.io/river-flood-dots/status.json'); await old.route('https://justingehrts.github.io/river-flood-dots/status.json', riverAt(100)); await old.reload();
  await old.waitForFunction(() => /Updated/.test(document.getElementById('fresh-river').textContent));
  // some markets failed to render in the last build: they are named on the FFG tab
  const GRIB = '5kmffg_' + new Date().toISOString().slice(0, 13).replace(/\D/g, '') + '.g2';      // this hour, so the test never ages out
  const part = await ctx.newPage();
  await part.route('**/ffg/status.json', r => r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({
    generatedUtc: new Date().toISOString().replace(/\.\d+Z$/, 'Z'), grib: GRIB, source: 'WPC hourly ' + GRIB,
    failed: [{ file: 'markets/columbus-oh/Custom_FFG_1hr.kmz', error: 'x' }, { file: 'markets/columbus-oh/Custom_FFG_3hr.kmz', error: 'x' }, { file: 'markets/denver-co/Custom_FFG_1hr.kmz', error: 'x' }] }) }));
  await part.goto(PAGE);
  await part.waitForFunction(() => /using older files/.test(document.getElementById('fresh-ffg').textContent));
  assert.match(await part.textContent('#fresh-ffg'), /2 markets are using older files because the newest build failed for them: Columbus, OH; Denver, CO\./);
  assert.ok((await part.getAttribute('#fresh-ffg', 'class')).includes('warn'));
  // a stranger's invalid ?market= is ignored
  const bad = await ctx.newPage(); await bad.goto(PAGE + '?market=%3Cscript%3E#ffg'); await bad.waitForSelector('#chosen:not([hidden])');   // falls back to the remembered market
  // phone: no sideways scrolling on any tab
  const phone = await browser.newContext({ viewport: { width: 390, height: 844 } });
  const q = await phone.newPage(); await q.goto(PAGE); await q.fill('#mq', 'houston'); await q.click('#mlist button');
  for (const t of ['ffg', 'records', 'river', 'ppp', 'astrographics', 'graph-maker', 'gridded-climo', 'tornado-counter', 'geotiff-to-kmz']) {
    await q.click('.grp[data-group=' + (['ffg', 'records', 'river', 'ppp'].includes(t) ? 'layers' : 'apps') + ']'); await q.click('#tab-' + t); const w = await q.evaluate(() => document.documentElement.scrollWidth); assert.ok(w <= 390, t + ' scrollWidth ' + w);
  }
  await q.click('.grp[data-group=apps]'); await q.screenshot({ path: SHOTS + '/public-phone-apps.png', fullPage: true });
  await q.click('.grp[data-group=layers]'); await q.click('#tab-ffg'); await q.screenshot({ path: SHOTS + '/public-phone.png', fullPage: true });
  assert.deepStrictEqual(errors, [], 'no page errors');
  await browser.close();
  console.log('public page e2e OK');
})().catch(e => { console.error(e); process.exit(1); });
