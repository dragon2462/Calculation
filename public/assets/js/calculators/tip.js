const form = document.querySelector('main form');
const output = document.querySelector('#output');
const currency = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' });
const money = cents => currency.format(cents / 100);

form.addEventListener('input', () => { output.textContent = ''; });
form.addEventListener('submit', event => {
  event.preventDefault();
  const cents = Math.round(document.querySelector('#subtotal').valueAsNumber * 100);
  const rate = document.querySelector('#tip').valueAsNumber;
  const people = document.querySelector('#people').valueAsNumber;
  const tip = Math.round(cents * rate / 100);
  const total = cents + tip;
  if (!Number.isSafeInteger(total) || !Number.isSafeInteger(people)) {
    output.textContent = 'The amount or party size is too large.';
    return;
  }
  const share = Math.floor(total / people);
  const extra = total % people;
  const remaining = people - extra;
  const split = extra === 0 ? `${money(share)} per person`
    : `${extra} ${extra === 1 ? 'pays' : 'pay'} ${money(share + 1)}, ${remaining} ${remaining === 1 ? 'pays' : 'pay'} ${money(share)}`;
  output.textContent = `Tip ${money(tip)} · Total ${money(total)} · ${split}`;
});
