function measured(value, unit) {
  return Number.isFinite(value)
    ? Number(value.toPrecision(14)) + ' ' + unit
    : 'The result is too large to display.';
}

const calculators = {
  shopping(number, form) {
    const price = number('price') * (1 - number('discount') / 100);
    const taxFactor = 1 + number('tax') / 100;
    const total = price * (1 - (number('second') || 0) / 100) * taxFactor;
    if (form.elements.offer.value && Number.isFinite(total)) {
      const alternative = number('price') * (1 - number('offer') / 100) * taxFactor;
      if (!Number.isFinite(alternative)) return 'The total is too large to display.';
      return `Stacked discounts $${total.toFixed(2)} | Single discount $${alternative.toFixed(2)}`;
    }
    return Number.isFinite(total) ? 'Final price $' + total.toFixed(2) : 'The total is too large to display.';
  },
  elapsed(number) {
    const minutes = ((number('end') - number('start')) / 60000 + 1440) % 1440;
    return Math.floor(minutes / 60) + ' hr ' + minutes % 60 + ' min';
  },
  packs(number, form) {
    const coverage = number('coverage');
    if (coverage <= 0) return 'Enter pack coverage greater than zero.';
    const required = number('surface') * (1 + number('waste') / 100);
    const count = size => Math.ceil(Number((required / size).toPrecision(15)));
    const packs = count(coverage);
    if (!Number.isSafeInteger(packs)) return 'The quantity is too large to display.';
    const estimate = `${packs} ${packs === 1 ? 'pack' : 'packs'} for ${measured(required, 'm\u00b2')} including waste.`;
    const keys = ['priceA', 'coverageB', 'priceB'];
    if (keys.every(key => form.elements[key].value === '')) return estimate;
    if (!keys.every(key => Number.isFinite(number(key))) || number('coverageB') <= 0)
      return 'Enter both pack prices and positive coverage for supplier B to compare quotes.';
    const quotes = [[coverage, number('priceA')], [number('coverageB'), number('priceB')]].map(([size, price]) => {
      const quantity = count(size);
      return {quantity, cents: quantity * Math.round(price * 100), excess: Math.max(0, quantity * size - required)};
    });
    if (quotes.some(q => !Number.isSafeInteger(q.cents) || !Number.isSafeInteger(q.quantity))) return 'The quote is too large to display.';
    const lines = quotes.map((q,i) => `Supplier ${i ? 'B' : 'A'}: ${q.quantity} packs, $${(q.cents / 100).toFixed(2)}, ${measured(q.excess, 'm\u00b2')} beyond the waste allowance.`);
    const difference = quotes[0].cents - quotes[1].cents;
    lines.push(difference ? `Supplier ${difference < 0 ? 'A' : 'B'} costs $${(Math.abs(difference) / 100).toFixed(2)} less.` : 'Both quotes cost the same.');
    return lines.join('\n');
  },
  area(number) { return measured(number('width') * number('height'), 'm\u00b2'); },
  speed(number) {
    const minutes = number('minutes');
    return minutes > 0 ? measured(number('distance') / minutes * 60, 'km/h') : 'Enter a travel time greater than zero.';
  },
  dates(number, form) {
    const difference = (number('last') - number('first')) / 86400000;
    if (difference < 0) return 'Choose an end date on or after the start date.';
    const days = difference + Number(form.elements.inclusive.checked);
    return days + (days === 1 ? ' day' : ' days');
  },
  recipe(number, form) {
    if (!number('original') || !number('wanted')) return 'Enter a serving count greater than zero.';
    return measured(number('quantity') * (number('wanted') / number('original')), form.elements.unit.value.trim());
  },
  pace(number) {
    if (!number('run') || !number('duration')) return 'Completed distance and time must be greater than zero.';
    const pace = number('duration') / number('run') * 60;
    const finish = Math.round(pace * number('target'));
    if (!Number.isSafeInteger(finish) || !Number.isSafeInteger(Math.round(pace))) return 'The time is too large to display.';
    const seconds = Math.round(pace);
    const two = n => String(n).padStart(2, '0');
    return `Pace ${Math.floor(seconds / 60)}:${two(seconds % 60)}/km | Finish ${Math.floor(finish / 3600)}:${two(Math.floor(finish / 60) % 60)}:${two(finish % 60)}`;
  },
  volume(number) { return measured(number('width') * number('height') * number('depth'), 'm\u00b3'); },
};

for (const form of document.querySelectorAll('main form')) {
  const output = form.nextElementSibling;
  const number = name => form.elements.namedItem(name).valueAsNumber;
  form.addEventListener('input', () => { output.textContent = ''; });
  form.addEventListener('submit', event => {
    event.preventDefault();
    output.textContent = calculators[form.id](number, form);
  });
}
