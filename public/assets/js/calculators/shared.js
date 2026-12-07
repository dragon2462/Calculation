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
  packs(number) {
    const coverage = number('coverage');
    if (coverage <= 0) return 'Enter pack coverage greater than zero.';
    const required = number('surface') * (1 + number('waste') / 100);
    const packs = Math.ceil(Number((required / coverage).toPrecision(15)));
    if (!Number.isSafeInteger(packs)) return 'The quantity is too large to display.';
    return `${packs} ${packs === 1 ? 'pack' : 'packs'} for ${measured(required, 'm\u00b2')} including waste.`;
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
