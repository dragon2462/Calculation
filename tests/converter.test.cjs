const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const path = require('node:path');
const { test } = require('node:test');
const vm = require('node:vm');

const source = readFileSync(path.join(__dirname, '..', 'public/assets/js/calculators/temperature.js'), 'utf8');

function createConverter() {
  let submit;
  const elements = {
    temperature: {},
    unit: {},
    output: {},
    converter: {
      addEventListener(type, handler) {
        assert.equal(type, 'submit');
        assert.equal(submit, undefined, 'Only one submit handler is needed');
        submit = handler;
      },
    },
  };
  vm.runInNewContext(source, {
    document: { getElementById: id => elements[id] },
  });
  return (temperature, unit) => {
    elements.temperature.valueAsNumber = temperature;
    elements.unit.value = unit;
    let prevented = false;
    submit({ preventDefault() { prevented = true; } });
    assert.ok(prevented, 'Submitting must not reload the page');
    return elements.output.textContent;
  };
}

for (const [input, unit, expected] of [
  [0, 'C', 32], [100, 'C', 212],
  [32, 'F', 0], [212, 'F', 100],
  [-40, 'C', -40], [-40, 'F', -40],
  [98.6, 'F', 37], [1, 'F', -17.22],
]) {
  test(`converts ${input} ${unit} to ${expected}`, () => {
    const target = unit === 'C' ? 'F' : 'C';
    assert.equal(createConverter()(input, unit),
      `${input} \u00b0${unit} = ${expected} \u00b0${target}`);
  });
}

test('rejects empty or invalid inputs and non-finite numbers', () => {
  const convert = createConverter();
  for (const value of [NaN, Infinity, -Infinity]) {
    assert.equal(convert(value, 'C'), 'Please enter a valid temperature.');
  }
});

test('reports overflow', () => {
  assert.equal(createConverter()(Number.MAX_VALUE, 'C'),
    'This temperature is too large to convert.');
});

test('updates the result when the user changes direction after an error', () => {
  const convert = createConverter();
  convert(NaN, 'C');
  assert.equal(convert(0, 'C'), '0 \u00b0C = 32 \u00b0F');
  assert.equal(convert(32, 'F'), '32 \u00b0F = 0 \u00b0C');
});
