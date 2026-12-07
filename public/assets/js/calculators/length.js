const units = {
  m: ['Meters', 1], km: ['Kilometers', 1000], in: ['Inches', 0.0254],
  ft: ['Feet', 0.3048], mi: ['Miles', 1609.344],
};
const form = document.querySelector('form');
const field = document.querySelector('#length');
const from = document.querySelector('#from');
const to = document.querySelector('#to');
const output = document.querySelector('#output');
for (const [symbol, [label]] of Object.entries(units)) {
  from.add(new Option(label, symbol));
  to.add(new Option(label, symbol));
}
from.value = 'mi';
to.value = 'km';

let reverseValue = null;
form.addEventListener('input', () => {
  reverseValue = null;
  output.textContent = '';
});

function convert(swap) {
  const original = field.value;
  const value = field.valueAsNumber;
  if (!Number.isFinite(value)) {
    output.textContent = 'Enter a valid length.';
    return;
  }
  const factor = units[from.value][1] / units[to.value][1];
  const result = value * factor;
  if (reverseValue === null && !Number.isFinite(result)) {
    output.textContent = 'This result is too large to display.';
    return;
  }
  const converted = reverseValue ?? (from.value === to.value ? original : String(result));
  const displayed = swap ? original : converted;
  if (swap) {
    [from.value, to.value] = [to.value, from.value];
    field.value = converted;
    reverseValue = original;
  }
  const formatted = from.value === to.value ? displayed : Number(Number(displayed).toPrecision(15));
  output.textContent = formatted + ' ' + to.value;
}

form.addEventListener('submit', event => {
  event.preventDefault();
  convert(false);
});
document.querySelector('#swap').addEventListener('click', () => convert(true));
