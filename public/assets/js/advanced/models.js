'use strict';

const Advanced = (() => {
  function mortgage(payment, apr, months) {
    const r = apr / 1200;
    return payment * (r ? -Math.expm1(-months * Math.log1p(r)) / r : months);
  }

  function payoff(balance, apr, payment) {
    if (!balance) return { months: 0, interest: 0, last: 0 };
    const r = apr / 1200;
    if (payment <= balance * r) return null;
    const periods = r ? -Math.log1p(-balance * r / payment) / Math.log1p(r) : balance / payment;
    const months = Math.max(1, Math.ceil(periods - 1e-10));
    const last = r ? payment * -Math.expm1(-(periods - months + 1) * Math.log1p(r)) * (1 + r) / r
      : balance - payment * (months - 1);
    return { months, last, interest: Math.max(0, payment * (months - 1) + last - balance) };
  }

  function pricing(fixed, cost, price) {
    const margin = price - cost;
    return { margin, units: fixed === 0 ? 0 : margin > 0 ? Math.ceil(fixed / margin) : null };
  }

  function energy(miles, mpg, gas, kwh100, electricity, premium) {
    const fuel = gas / mpg, electric = kwh100 * electricity / 100;
    const savings = (fuel - electric) * miles;
    return { fuel, electric, savings, years: !premium ? 0 : savings > 0 ? premium / savings : null };
  }

  function savings(initial, amount, apr, months, goal) {
    const r = apr / 1200;
    const growth = Math.expm1(months * Math.log1p(r));
    const factor = r ? growth / r : months;
    const principal = initial * (1 + growth);
    const deposit = goal ? Math.max(0, (amount - principal) / factor) : amount;
    const deposits = initial + deposit * months;
    const end = principal + deposit * factor;
    return { deposit, deposits, end, interest: end - deposits };
  }

  function schedule(rows) {
    const tasks = new Map(rows.map(t => [t.name, {...t, successors: [], start: 0}]));
    if (tasks.size !== rows.length) throw Error('Use a unique name for each task.');
    for (const t of tasks.values()) {
      t.pending = t.deps.length;
      for (const dep of t.deps) {
        if (!tasks.has(dep)) throw Error('Unknown dependency: ' + dep);
        tasks.get(dep).successors.push(t);
      }
    }
    const order = [...tasks.values()].filter(t => !t.pending);
    let days = 0;
    for (const t of order) {
      t.end = t.start + t.days;
      days = Math.max(days, t.end);
      for (const next of t.successors) {
        next.start = Math.max(next.start, t.end);
        if (!--next.pending) order.push(next);
      }
    }
    if (order.length !== tasks.size) throw Error('Circular dependency. Check the task dependencies.');
    for (const t of [...order].reverse()) {
      t.latest = t.successors.reduce((end, next) => Math.min(end, next.latest), days) - t.days;
      t.slack = t.latest - t.start;
    }
    return { days, tasks: order };
  }

  function multi(rows, budget, byRate) {
    const debts = rows.filter(d => d.balance > 0).map(d => ({...d, cents: Math.round(d.balance * 100)}));
    let first = '', interest = 0;
    for (let month = 1; month <= 1200; month++) {
      const active = debts.filter(d => d.cents > 0);
      if (!active.length) return { months: month - 1, first, interest: interest / 100 };
      let remaining = Math.round(budget * 100);
      for (const d of active) {
        const charge = Math.round(d.cents * d.apr / 1200);
        d.cents += charge;
        interest += charge;
      }
      active.sort((a,b) => byRate ? b.apr - a.apr || a.cents - b.cents : a.cents - b.cents || b.apr - a.apr);
      for (const d of active) {
        const minimum = Math.min(d.cents, Math.round(d.minimum * 100));
        remaining -= minimum;
        d.cents -= minimum;
      }
      if (remaining < 0) throw Error('Monthly budget is below the required minimum payments.');
      for (const d of active) {
        const extra = Math.min(remaining, d.cents);
        d.cents -= extra;
        remaining -= extra;
      }
      if (!first) first = active.filter(d => d.cents === 0).map(d => d.name).join(', ');
      if (active.every(d => !d.cents)) return { months: month, first, interest: interest / 100 };
    }
    return null;
  }
  return { mortgage, payoff, pricing, energy, savings, schedule, multi };
})();
if (typeof module !== 'undefined') module.exports = Advanced;
