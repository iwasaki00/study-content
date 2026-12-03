/* Offline proposal audit. The app definitions and browser stores are never written. */
const assert = require('node:assert/strict');
const fs = require('node:fs');
global.window = global;
for (const file of ['questions', 'questions-extra', 'questions-v02', 'questions-v03']) require('./' + file + '.js');
const get = id => LabQuestions.find(q => q.id === id);
const ids = ['Q41', 'Q50', 'Q57', 'Q58', 'Q62', 'Q64'];
const original = JSON.stringify(LabQuestions);
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const indices = Array.from({length: 9}, (_, i) => i);
const normalize = a => indices.filter(i => a.includes(i));
const rotate = (a, turns) => {
  let result = a;
  for (let j = 0; j < turns; j++) result = result.map(i => (i % 3) * 3 + 2 - Math.floor(i / 3));
  return normalize(result);
};
const shift = (a, delta) => normalize(a.map(i => 3 * Math.floor(i / 3) + (i % 3 + delta) % 3));
const merge = (a, b, op) => indices.filter(i => {
  const x = a.includes(i), y = b.includes(i);
  return op === 'OR' ? x || y : op === 'AND' ? x && y : x !== y;
});
const middle = a => a.filter(i => i >= 3 && i <= 5);
const apply = (a, b, rule) => {
  const {op, input, pre, turn, delta, keep, shiftFirst} = rule;
  const preparedA = input === 0 ? rotate(a, pre) : a;
  const preparedB = input === 1 ? rotate(b, pre) : b;
  const combined = merge(preparedA, preparedB, op);
  const transformed = shiftFirst ? rotate(shift(combined, delta), turn) : shift(rotate(combined, turn), delta);
  return {preparedA, preparedB, common: merge(preparedA, preparedB, 'AND'), combined, result: keep ? middle(transformed) : transformed};
};
const rules = [];
for (const op of ['OR', 'AND', 'XOR']) {
  for (const pre of [0, 1, 2, 3]) for (const input of pre ? [0, 1] : [-1]) {
    for (const turn of [0, 1, 2, 3]) for (const delta of [0, 1, 2]) for (const keep of [false, true]) {
      for (const shiftFirst of turn && delta ? [false, true] : [false]) {
        rules.push({op, pre, input, turn, delta, keep, shiftFirst, cost: 1 + Number(!!pre) + Number(!!turn) + Number(!!delta) + Number(keep)});
      }
    }
  }
}
const board = id => get(id).board.map(s => s?.cells ?? null);
const run = (cells, rule) => [0, 3, 6].map(i => apply(cells[i], cells[i + 1], rule));
const evaluate = (id, cells) => {
  const choices = get(id).choices;
  return rules.flatMap(rule => {
    const rows = run(cells, rule);
    if (!same(rows[0].result, cells[2]) || !same(rows[1].result, cells[5])) return [];
    const prediction = rows[2].result;
    return [{rule, rows, prediction, choiceIds: choices.filter(c => same(c.shape.cells, prediction)).map(c => c.id)}];
  });
};
const or57 = {op:'OR', pre:1, input:1, turn:0, delta:0, keep:false, shiftFirst:false};
const xor57 = {...or57, op:'XOR'};
const proposal57 = board('Q57');
assert.deepEqual(proposal57[0], [0, 1, 4]);
const old57 = structuredClone(proposal57);
old57[0] = [0, 4];
const before = run(old57, or57), beforeXor = run(old57, xor57);
const after = run(proposal57, or57), afterXor = run(proposal57, xor57);
assert.deepEqual(before.map(r => r.result), [[0,1,2,4],[1,4,5,6],[2,3,6]]);
assert.deepEqual(beforeXor.map(r => r.result), [[0,1,2,4],[1,4,5,6],[3,6]]);
assert.deepEqual(after.map(r => r.result), before.map(r => r.result));
assert.deepEqual(afterXor[0].result, [0,2,4]);
const proposalMatches = evaluate('Q57', proposal57);
assert(proposalMatches.length > 0);
assert(proposalMatches.every(x => x.rule.op === 'OR' && same(x.prediction, [2,3,6]) && same(x.choiceIds, ['b'])));
const proposal58 = board('Q58');
assert.deepEqual(proposal58[0], [0,4]);
assert.deepEqual(proposal58[2], [4,5]);
const or58 = {op:'OR', input:-1, pre:0, turn:0, delta:0, keep:true, shiftFirst:false};
assert.deepEqual(run(proposal58, or58).map(row => row.result), [[4,5],[3,4],[4,5]]);
const proposal58Matches = evaluate('Q58', proposal58);
assert(proposal58Matches.length > 0);
assert(proposal58Matches.every(x => same(x.prediction, [4,5]) && same(x.choiceIds, ['c'])));
const answer = {Q57:[2,3,6], Q58:[4,5], Q62:[0,1,3,6], Q64:[1,5]};
const matrix = {};
for (const [id, expected] of Object.entries(answer)) {
  const candidates = evaluate(id, board(id));
  const minimal = Math.min(...candidates.map(x => x.rule.cost));
  assert(candidates.some(x => x.rule.cost === minimal && same(x.prediction, expected)));
  assert(candidates.every(x => x.choiceIds.every(c => c === get(id).answerId)));
  assert.deepEqual(get(id).choices.filter(c => same(c.shape.cells, expected)).map(c => c.id), [get(id).answerId]);
  matrix[id] = candidates;
}
const baseline = require('./fixed-review-package-v0.9.0/before-fixes/definitions.json');
for (const old of baseline) {
  const question = get(old.id);
  assert.equal(question.answerId, old.configuredAnswerId);
  assert.deepEqual(question.choices.map(({id,shape}) => {
    const {frame, ...content} = shape;
    return {id,shape:content};
  }), old.choices.map(({id,shape}) => ({id,shape})));
}
const missing = (expected, given) => expected.filter(cell => !given.includes(cell));
assert.deepEqual(missing(answer.Q62, get('Q62').choices[3].shape.cells), [1,6]);
const and64 = matrix.Q64[0].rows[2].common;
const rotated64 = rotate(and64, 1);
assert.deepEqual(and64, [4,6]);
assert.deepEqual(rotated64, get('Q64').choices[1].shape.cells);
assert.deepEqual(shift(rotated64, 1), answer.Q64);
assert.equal(get('Q64').choices[0].shape.cells.length, answer.Q64.length);
assert.deepEqual(missing(answer.Q64, get('Q64').choices[0].shape.cells), [1,5]);
assert.deepEqual(missing(and64, get('Q64').choices[3].shape.cells), []);
assert.deepEqual(missing(answer.Q64, get('Q64').choices[3].shape.cells), [1,5]);
const q41 = get('Q41'), q50 = get('Q50');
const directions = q41.board.filter(Boolean).map(s => s.direction);
assert.deepEqual(directions.slice(1).map((x, i) => (x - directions[i] + 360) % 360), [90,180,90,180,90]);
assert.deepEqual(q41.choices.map(c => [c.shape.direction, c.shape.mirror]), [[0,false],[90,false],[180,false],[270,true]]);
assert.deepEqual(q41.choices.filter(c => c.shape.direction === (directions.at(-1) + 180) % 360 && !c.shape.mirror).map(c => c.id), [q41.answerId]);
const counts = q50.board.filter(Boolean).map(s => s.count);
const decreases = counts.slice(1).map((x,i) => counts[i] - x);
assert.deepEqual(decreases, [1,2,3,4]);
assert.deepEqual(q50.choices.filter(c => c.shape.count === counts.at(-1) - decreases.at(-1) - 1).map(c => c.id), [q50.answerId]);
for (const id of ids) assert.equal(new Set(get(id).choices.map(c => JSON.stringify(c.shape))).size, 4, id);
const feedback = Object.fromEntries(['Q57','Q62','Q64'].map(id => [id, get(id).choices.map(c => ({id:c.id, review:c.feedback, shape:c.shape}))]));
require('./insights-content.js');
for (const [id, choices] of Object.entries(feedback)) for (const c of choices) {
  const changed = get(id).choices.find(x => x.id === c.id);
  c.app = changed.feedback;
  assert.equal(c.app, c.review);
  assert.deepEqual(c.shape, changed.shape);
}
// The module above enhances presentation in this disposable Node process only.
const captured = JSON.parse(original);
for (const id of ids) assert.deepEqual(get(id).board, captured.find(q => q.id === id).board);
const result = {cellIndex:'0-based, row-major', testedRulesPerBoard:rules.length, matrix, proposal57, proposalMatches, proposal58, proposal58Matches, feedback};
if (require.main === module) {
  fs.writeFileSync('FIXED-CONDITIONAL-IMPLEMENTED-v0.9.0.json', JSON.stringify(result, null, 2) + '\n');
  const grid = (a, label) => '<figure><figcaption>' + label + '</figcaption>' + LabShapes.svg({kind:'marks', mark:'circle', cells:a}) + '</figure>';
  const panels = (title, a, b, rows) => '<h2>' + title + '</h2>' + rows.map(i => '<section><h3>第' + (i+1) + '行</h3><div class="panels">' + grid(a[i].preparedA,'左の入力') + grid(a[i].preparedB,'中央を右90°回転') + grid(a[i].result,'OR') + grid(b[i].result,'XOR') + '</div></section>').join('');
  require('./shapes.js');
  const html = '<!doctype html><html lang="ja"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Q57 配置の比較</title><style>body{font:16px system-ui,sans-serif;color:#214a45;background:#fffef9;max-width:850px;margin:auto;padding:18px}.panels{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:8px}figure{margin:0;text-align:center}svg{width:100%;max-width:110px;display:block;margin:auto}section{border-bottom:1px solid #cad2c8;padding:8px 0}</style><h1>Q57のORとXORの比較</h1><p>修正案は最上段の左図に印を1つ加えます。既存の正解は②です。</p>' + panels('現行配置',before,beforeXor,[0,1,2]) + panels('修正案',after,afterXor,[0]) + '</html>\n';
  fs.writeFileSync('Q57-COMPARISON-v0.9.0.html', html.replace('現行配置', '修正前').replace('修正案</h2>', '修正後</h2>').replace('修正案は', '今回の修正では'));
  console.log(JSON.stringify({testedRulesPerBoard:rules.length, current:Object.fromEntries(Object.entries(matrix).map(([id,a])=>[id,a.length])), proposal57Matches:proposalMatches.length, proposal58Matches:proposal58Matches.length},null,2));
}
