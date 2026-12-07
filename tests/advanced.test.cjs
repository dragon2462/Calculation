const test = require('node:test');
const assert = require('node:assert/strict');
const m = require('../public/assets/js/advanced/models.js');
const near = (a,b) => assert.ok(Math.abs(a-b) < 0.00001, a + ' versus ' + b);
test('mortgage budget and discounted present value', () => {
  assert.equal(m.mortgage(1000,0,120) + 20000,140000);
  assert.equal(m.mortgage(0,5,360),0);
  near(m.mortgage(101,12,1),100);
});
test('payoff covers zero, partial final payment and non-amortizing debt', () => {
  assert.deepEqual(m.payoff(1000,0,300),{months:4,last:100,interest:0});
  assert.equal(m.payoff(0,8,0).months,0);
  assert.equal(m.payoff(1000,12,10),null);
  const s=m.payoff(1000,12,510);
  assert.equal(s.months,2); near(s.last,505); near(s.interest,15);
});
test('pricing rounds up and identifies nonpositive margin', () => {
  for (const [price,units] of [[20,200],[18,240],[21,185],[8,null],[7,null]]) assert.equal(m.pricing(2400,8,price).units,units);
});
test('energy compares operating costs and premium payback', () => {
  const e=m.energy(10000,25,4,30,.2,2000);
  near(e.savings,1000); near(e.years,2);
  assert.equal(m.energy(0,25,4,30,.2,2000).years,null);
});
test('savings growth and inverse contribution agree', () => {
  for(const rate of [0,5]) {
    const s=m.savings(100,25,rate,24,false);
    near(s.deposits,700); near(m.savings(100,s.end,rate,24,true).deposit,25);
    if (!rate) near(s.interest,0);
  }
});
test('critical tasks, slack, unknown predecessors and cycles', () => {
  const rows=[{name:'A',days:3,deps:[]},{name:'B',days:5,deps:[]},{name:'Review',days:2,deps:['A','B']}];
  const s=m.schedule(rows);
  assert.equal(s.days,7); assert.deepEqual(s.tasks.map(t=>t.slack),[2,0,0]);
  assert.throws(()=>m.schedule([{...rows[0],deps:['B']}]),/Unknown/);
  assert.throws(()=>m.schedule([{...rows[0],deps:['Review']},...rows.slice(1)]),/Circular/);
});
test('debt strategies clear different first debts under one budget', () => {
  const rows=[{name:'Small',balance:100,apr:0,minimum:10},{name:'Card',balance:300,apr:24,minimum:10}];
  const high=m.multi(rows,120,true), small=m.multi(rows,120,false);
  assert.equal(high.first,'Card'); assert.equal(small.first,'Small'); assert.ok(high.interest < small.interest);
  assert.throws(()=>m.multi(rows,15,true),/budget/);
  assert.equal(m.multi(rows,20,false).months > 1,true);
});
