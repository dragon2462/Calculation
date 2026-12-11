'use strict';

function money(value, digits = 2) {
  if (!Number.isFinite(value)) throw Error('The amount exceeds the supported range.');
  return value.toLocaleString('en-US', {style: 'currency', currency: 'USD', minimumFractionDigits: digits, maximumFractionDigits: digits});
}

function mortgageEstimate(group) {
  const n = key => group.querySelector('[data-key="' + key + '"]').valueAsNumber;
  const costs = n('tax') + n('insurance') + n('hoa') + n('mi');
  const payment = n('income') * n('limit') / 100 - n('existing') - costs;
  if (payment < 0) return { summary: 'Monthly budget shortfall: ' + money(-payment) };
  const loan = Advanced.mortgage(payment, n('apr'), n('years') * 12);
  const price = loan + n('down');
  const housing = payment + costs;
  let summary = `Estimated home price: ${money(price)}
Loan: ${money(loan)}
Monthly housing: ${money(housing)}
Principal and interest: ${money(payment)}
Property tax: ${money(n('tax'))}, insurance: ${money(n('insurance'))}, HOA: ${money(n('hoa'))}, mortgage insurance: ${money(n('mi'))}.`;
  if (Number.isFinite(n('alt'))) {
    const alternative = Advanced.mortgage(payment, n('alt'), n('years') * 12);
    summary += `
At ${n('alt')}%: loan ${money(alternative)}, estimated home price ${money(alternative + n('down'))}.`;
  }
  return { summary, loan, price, housing };
}

function calculate(form) {
  const field = key => form.elements.namedItem(key);
  const n = key => field(key).valueAsNumber;
  const rows = [...form.querySelectorAll('fieldset')].map(row =>
    Object.fromEntries([...row.querySelectorAll('input')].map(input =>
      [input.name, input.type === 'number' ? input.valueAsNumber : input.value.trim()])));
  switch (form.dataset.model) {
    case 'mortgage': {
      const [a, b] = [...form.querySelectorAll('fieldset')].map(mortgageEstimate);
      if (!b) return a.summary;
      const parts = ['Scenario A\n' + a.summary, 'Scenario B\n' + b.summary];
      if (a.price !== undefined && b.price !== undefined) {
        parts.push(`Difference (B minus A)
Monthly housing: ${money(b.housing - a.housing)}
Loan: ${money(b.loan - a.loan)}
Home price: ${money(b.price - a.price)}`);
      }
      return parts.join('\n\n');
    }
    case 'debt': {
      const scenarios = [0, n('extra')].map(extra => Advanced.payoff(n('balance'), n('apr'), n('payment') + extra));
      const lines = scenarios.map((s,i) => (i ? 'With extra: ' : 'Base: ') + (s ?
        `${s.months} months, interest ${money(s.interest)}, final payment ${money(s.last)}.` :
        'Payment does not reduce the balance.'));
      if (scenarios.every(Boolean)) lines.push(`Saved: ${scenarios[0].months - scenarios[1].months} months and ${money(scenarios[0].interest - scenarios[1].interest)} interest.`);
      return lines.join('\n');
    }
    case 'pricing':
      return ['price','alt'].map(key => {
        const {margin, units} = Advanced.pricing(n('fixed'), n('cost'), n(key));
        return `At ${money(n(key))}: ${money(margin)} contribution per unit. ` +
          (units === null ? 'Cannot recover fixed costs.' : `Break-even: ${units} units.`);
      }).join('\n');
    case 'energy': {
      if (!n('mpg')) return 'Gas vehicle efficiency must be greater than zero.';
      const e = Advanced.energy(n('miles'), n('mpg'), n('gas'), n('kwh'), n('electricity'), n('premium'));
      return [`Gas: ${money(e.fuel, 3)}/mile, ${money(e.fuel * n('miles'))}/year.`,
        `EV: ${money(e.electric, 3)}/mile, ${money(e.electric * n('miles'))}/year.`,
        `Annual EV ${e.savings < 0 ? 'extra cost' : 'savings'}: ${money(Math.abs(e.savings))}.`,
        !n('premium') ? 'No purchase premium to recover.' : e.years === null ? 'No payback from energy savings.' : `Simple payback: ${e.years.toFixed(1)} years.`].join('\n');
    }
    case 'savings': {
      if (n('low') > n('base') || n('base') > n('high')) return 'Enter the rates in ascending order from low to high.';
      return [['Low',n('low')],['Base',n('base')],['High',n('high')],['Zero',0]].map(([label,apr]) => {
        const s = Advanced.savings(n('initial'), n('amount'), apr, n('months'), field('mode').value === 'goal');
        return `${label} (${apr}%): monthly deposit ${money(s.deposit)}, balance ${money(s.end)}, total deposits ${money(s.deposits)}, interest ${money(s.interest)}.`;
      }).join('\n');
    }
    case 'multi':
      if (rows.some(d => !d.name)) return 'Enter a name for each debt.';
      return [true,false].map(rate => {
        const s = Advanced.multi(rows, n('budget'), rate);
        return (rate ? 'Highest APR first: ' : 'Smallest balance first: ') + (s ?
          `first cleared: ${s.first || 'none'}, payoff in ${s.months} months, interest ${money(s.interest)}.` : 'No payoff within 100 years.');
      }).join('\n');
    case 'schedule': {
      if (rows.some(t => !t.name)) return 'Enter a name for each task.';
      const s = Advanced.schedule(rows.map(t => ({...t, deps: t.deps.split(',').map(d => d.trim()).filter(Boolean)})));
      const finish = new Date(n('start') + s.days * 86400000);
      renderTimeline(s, n('start'));
      return [`Duration: ${s.days} days. Finish: ${finish.toISOString().split('T')[0]}.`,
        ...s.tasks.map(t => `${t.name}: starts day ${t.start}, finishes day ${t.end}, slack ${t.slack} days${t.slack ? '' : ' (critical)'}.`)].join('\n');
    }
  }
}

for (const form of document.querySelectorAll('form[data-model]')) {
  const output = form.nextElementSibling;
  const timeline = form.dataset.model === 'schedule' && document.querySelector('#timeline');
  const clear = () => {
    output.textContent = '';
    if (timeline) timeline.hidden = true;
  };
  const template = form.querySelector('template');
  if (template) {
    const list = form.querySelector('[data-rows]');
    const refresh = () => {
      [...list.children].forEach((row,i) => {
        row.querySelector('legend').textContent = template.content.querySelector('legend').textContent + ' ' + (i + 1);
        row.querySelector('[data-remove]').disabled = list.children.length === 1;
      });
      clear();
    };
    const add = () => {
      list.append(template.content.cloneNode(true));
      refresh();
    };
    add();
    form.querySelector('[data-add]').onclick = () => { add(); list.lastElementChild.querySelector('input').focus(); };
    list.onclick = event => {
      if (event.target.matches('[data-remove]')) { event.target.closest('fieldset').remove(); refresh(); }
    };
  }
  form.addEventListener('input', clear);
  if (form.dataset.model === 'savings') {
    form.elements.mode.onchange = () => {
      form.elements.amount.parentElement.firstChild.textContent = form.elements.mode.value === 'goal' ? 'Target balance ($)' : 'Monthly deposit ($)';
    };
  }
  form.onsubmit = event => {
    event.preventDefault();
    clear();
    try { output.textContent = calculate(form); }
    catch (error) { output.textContent = error.message; }
  };
}

const compare = document.querySelector('#compare');
if (compare) {
  const first = document.querySelector('#scenario-a');
  first.querySelectorAll('input').forEach(input => { input.dataset.key = input.name; });
  compare.addEventListener('click', () => {
    const second = document.querySelector('#scenario-b');
    if (second) {
      second.remove();
    } else {
      const copy = first.cloneNode(true);
      copy.id = 'scenario-b';
      copy.querySelector('legend').textContent = 'Scenario B';
      copy.querySelectorAll('input').forEach(input => {
        input.value = first.querySelector('[name="' + input.name + '"]').value;
        input.name = 'b_' + input.name;
      });
      compare.after(copy);
      copy.querySelector('input').focus();
    }
    compare.textContent = second ? 'Compare another scenario' : 'Remove scenario B';
    compare.setAttribute('aria-expanded', String(!second));
    first.closest('form').nextElementSibling.textContent = '';
  });
}
