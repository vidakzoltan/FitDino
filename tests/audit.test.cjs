// FitDino regressziós ellenőrzések, külső függőség nélkül: node --test tests/audit.test.cjs
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname, '..');
const file = (name) => fs.readFileSync(path.join(root, name), 'utf8');

test('Mindkét belépő és a hozzájuk tartozó vezérlők léteznek', () => {
  for (const name of ['index.html', 'tatami.html']) {
    const html = file(name);
    assert.match(html, /<canvas[^>]+tabindex="0"/);
    for (const match of html.matchAll(/(?:src|href)="(assets\/[^"?]+)/g)) {
      assert.ok(fs.existsSync(path.join(root, match[1])), name + ' hiányzó asset: ' + match[1]);
    }
  }
});

test('STD-025 – megmarad a rekord és a tájékoztató kulcsa, tiltáskor sincs kivétel', () => {
  const vm = require('node:vm');
  const source = 'assets/js/zenit-tools/user-preferences/preference.js';
  const adapter = file(source);
  assert.equal(require('node:crypto').createHash('sha256').update(adapter).digest('hex'),
    'c771ed9c4fa385c0de9767e80cf1f6a4cea96a8f64a065f5079ce1c71b413ba0');
  for (const page of ['index.html', 'tatami.html']) {
    const html = file(page);
    assert.ok(html.indexOf(source) >= 0 && html.indexOf(source) < html.indexOf('assets/js/privacy-notice.js'));
  }
  const game = file('assets/js/game.js');
  const funcs = game.slice(game.indexOf('function loadBest()'), game.indexOf('function isMobileLikeLayout()'));
  const LS_BEST = file('assets/js/fitdino/constants.js').match(/LS_BEST = '([^']+)'/)[1];
  assert.equal(LS_BEST, 'fitdino:bestScore');
  for (const mode of ['ok', 'denied', 'quota', 'missing']) {
    const values = new Map([[LS_BEST, '43.8']]);
    const window = {get localStorage() {
      if (mode === 'denied') throw Error('blocked');
      return {getItem: key => values.get(key) ?? null, setItem(key, value) {
        if (mode === 'quota') throw Error('full');
        values.set(key, value);
      }};
    }};
    const document = { readyState: 'loading', addEventListener() {}, getElementById() { return null; },
      set cookie(value) { if (mode === 'denied') throw Error('blocked'); this.saved = value; }};
    const context = vm.createContext({window, document, LS_BEST});
    if (mode !== 'missing') vm.runInContext(adapter, context);
    vm.runInContext(funcs, context);
    vm.runInContext(file('assets/js/privacy-notice.js'), context);
    assert.equal(context.loadBest(), ['ok', 'quota'].includes(mode) ? 43 : 0);
    context.saveBest(52.5);
    assert.equal(values.get(LS_BEST), mode === 'ok' ? '52' : '43.8');
    values.set(LS_BEST, 'invalid');
    assert.equal(context.loadBest(), 0);
    window.fitDinoPrivacy.acceptNotice();
    assert.equal(values.get('fitdino_privacy_storage_notice_ok'), mode === 'ok' ? '2026-05-29' : undefined);
    if (mode !== 'denied') assert.match(document.saved, /^fitdino_privacy_storage_notice_ok=2026-05-29;/);
  }
});

test('Képkockától független fizika és akadáktávolság', () => {
  const js = file('assets/js/game.js');
  assert.match(js, /cfg\.gravity \* frameStep/);
  assert.match(js, /dino\.vy \* frameStep/);
  assert.match(js, /jumpFrames \+ 8/);
  assert.match(js, /state\.gameOver \|\| state\.paused/);
});

test('Tatami szünet alatt nem halad a játékóra', () => {
  const js = file('assets/js/tatami.js');
  assert.match(js, /state\.running && !state\.paused && !state\.gameOver\) gameClock \+=/);
  assert.match(js, /strike\(gameClock\)/);
  assert.match(js, /document\.addEventListener\('visibilitychange'/);
});

test('A kis képernyős súgó nem lóg le a játékmezőről', () => {
  const css = file('assets/css/style.css');
  assert.match(css, /\.card\{[^}]*max-height:100%/);
  assert.match(css, /\.card\{[^}]*overflow-y:auto/);
});

test('Deploy nem publikál teszteket és környezeti titkokat', () => {
  const deploy = file('.cpanel.yml');
  assert.match(deploy, /--exclude='tests\/'/);
  assert.match(deploy, /--exclude='\.env\*'/);
  assert.match(deploy, /--exclude='\.well-known\/'/);
  assert.match(deploy, /--exclude='\.htaccess'/);
  assert.match(deploy, /\/home\/zenitpr1\/public_html\/webapps\/fitdino\//);
});
