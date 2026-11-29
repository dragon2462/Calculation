const form = document.querySelector('form');
const output = document.querySelector('#output');
form.addEventListener('input', () => { output.textContent = ''; });
form.addEventListener('submit', event => {
  event.preventDefault();
  const rate = document.querySelector('#rate').valueAsNumber;
  const base = document.querySelector('#base').valueAsNumber;
  const product = rate * base;
  const result = Number.isFinite(product) ? product / 100 : (rate / 100) * base;
  output.textContent = Number.isFinite(result)
    ? `${rate}% of ${base} = ${Number(result.toPrecision(15))}`
    : 'The result is too large to display.';
});
