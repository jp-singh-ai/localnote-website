// Spot the mistake (check.html#spot): the two planted mistakes must be the
// only catches, both High confidence, so the game's answer and the checker agree.
const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');
const C = require('../assets/checker.js');

const html = fs.readFileSync(path.join(__dirname, '..', 'check.html'), 'utf8');
function block(id) {
  const m = html.match(new RegExp('<pre class="spotText" id="' + id + '">([\\s\\S]*?)</pre>'));
  assert.ok(m, id + ' is on the page');
  return m[1].replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&').trim();
}
const call = block('spotCall');
const email = block('spotEmail');

test('the checker finds exactly the two planted mistakes', () => {
  const r = C.check(call, email);
  const got = r.flags.map(f => [f.type, f.confidence, f.draftFactText, f.meetingFactText]);
  assert.deepStrictEqual(got.sort(), [
    ['Amount', 'High', '$4,200', '$4,800'],
    ['Date', 'High', 'March 6', 'March 9'],
  ]);
});

test('with both mistakes fixed, nothing is flagged', () => {
  const fixed = email.replace('$4,200', '$4,800').replace('March 6', 'March 9');
  assert.strictEqual(C.check(call, fixed).flags.length, 0);
});

test('the button script is loaded after the checker', () => {
  assert.ok(html.indexOf('assets/spot.js') > html.indexOf('assets/checker.js'));
  assert.ok(html.includes('id="spotBtn"'));
});
