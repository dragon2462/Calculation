const input = document.querySelector('#values');
const output = document.querySelector('#output');
input.addEventListener('input', () => { output.textContent = ''; });

document.querySelector('form').addEventListener('submit', event => {
  event.preventDefault();
  const entries = input.value.trim().split(/,\s*|\n/);
  const numbers = [];
  for (const [index, entry] of entries.entries()) {
    const token = entry.trim();
    const number = Number(token);
    if (!/^[+-]?(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?$/i.test(token) || !Number.isFinite(number)) {
      output.textContent = `Entry ${index + 1} (${token || 'empty'}) needs a valid number.`;
      return;
    }
    numbers.push(number);
  }
  const sum = numbers.reduce((total, n) => total + n, 0);
  const mean = Number.isFinite(sum) ? sum / numbers.length :
    numbers.reduce((total, n) => total + n / numbers.length, 0);
  output.textContent = `Average: ${Number(mean.toPrecision(15))} (${numbers.length} ${numbers.length === 1 ? 'value' : 'values'})`;
});
