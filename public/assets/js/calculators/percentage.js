const form = document.querySelector('form');
const output = document.querySelector('#output');
form.addEventListener('input', () => { output.textContent = ''; });
const mode = document.querySelector('#mode');
mode.addEventListener('change', () => {
  const change = mode.value === 'change';
  form.reset();
  mode.value = change ? 'change' : 'of';
  form.querySelector('label[for="rate"]').textContent = change ? 'Original value' : 'Percentage (%)';
  form.querySelector('label[for="base"]').textContent = change ? 'New value' : 'Of what number?';
  output.textContent = '';
});
form.addEventListener('submit', event => {
  event.preventDefault();
  const rate = document.querySelector('#rate').valueAsNumber;
  const base = document.querySelector('#base').valueAsNumber;
  if (mode.value === 'change') {
    if (rate === 0) {
      output.textContent = 'Percentage change is undefined when the original value is zero.';
      return;
    }
    const difference = base - rate;
    const fraction = Number.isFinite(difference) ? difference / Math.abs(rate)
      : base / Math.abs(rate) - Math.sign(rate);
    const change = fraction * 100;
    output.textContent = !Number.isFinite(change) ? 'The result is too large to display.'
      : change === 0 ? 'No change (0%).'
      : `${Number(Math.abs(change).toPrecision(15))}% ${change > 0 ? 'increase' : 'decrease'}`;
    return;
  }
  const product = rate * base;
  const result = Number.isFinite(product) ? product / 100 : (rate / 100) * base;
  output.textContent = Number.isFinite(result)
    ? `${rate}% of ${base} = ${Number(result.toPrecision(15))}`
    : 'The result is too large to display.';
});
