const drawer = document.querySelector('#calculator-menu');
const toggle = document.querySelector('.menu-toggle');
const navigation = document.querySelector('nav');
const mobile = window.matchMedia('(max-width: 32rem)');

const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
let animation;
let closing = false;

function slide(start, end, duration, easing) {
  animation?.cancel();
  animation = drawer.animate(
    [{ transform: start }, { transform: end }],
    { duration, easing, fill: 'both' }
  );
  return animation;
}

function openDrawer() {
  drawer.showModal();
  if (!reducedMotion.matches) {
    slide('translateX(-100%)', 'translateX(0)', 460, 'cubic-bezier(0.25, 0.1, 0.22, 1)');
  }
}

function closeDrawer(destination) {
  if (closing) return;
  if (reducedMotion.matches) {
    animation?.cancel();
    drawer.close();
    if (destination) location.assign(destination);
    return;
  }
  closing = true;
  const start = getComputedStyle(drawer).transform;
  const exit = slide(start, 'translateX(-100%)', 360, 'cubic-bezier(0.45, 0, 0.65, 1)');
  exit.finished.then(() => {
    drawer.close();
    exit.cancel();
    closing = false;
    if (destination) location.assign(destination);
  }, () => {});
}

function updateNavigation() {
  if (mobile.matches) {
    drawer.append(navigation);
  } else {
    animation?.cancel();
    closing = false;
    if (drawer.open) drawer.close();
    drawer.after(navigation);
  }
  toggle.hidden = !mobile.matches;
}

toggle.addEventListener('click', openDrawer);
drawer.addEventListener('click', event => {
  if (event.target === drawer && event.clientX >= drawer.getBoundingClientRect().right) closeDrawer();
});
mobile.addEventListener('change', updateNavigation);
updateNavigation();
drawer.querySelector('button').addEventListener('click', () => closeDrawer());
drawer.addEventListener('cancel', event => {
  event.preventDefault();
  closeDrawer();
});

navigation.addEventListener('click', event => {
  const link = event.target.closest('a[href]');
  if (!drawer.open || !link || event.button !== 0 || event.ctrlKey || event.metaKey ||
      event.shiftKey || event.altKey) return;
  event.preventDefault();
  closeDrawer(link.href);
});

const aliases = {
  mortgage: 'home housing loan affordability interest',
  debt: 'loan credit card payoff repayment snowball avalanche',
  pricing: 'break even business profit cost margin price',
  energy: 'electric vehicle fuel mileage gasoline electricity',
  savings: 'investment deposits compound interest growth target',
  schedule: 'project schedule critical path slack tasks dependencies',
  temperature: 'temperature fahrenheit celsius', average: 'mean list numbers grades weighted coursework final exam target',
  percentage: 'percent change', length: 'distance inches miles meters',
  tip: 'bill split gratuity', shopping: 'tax sale price comparison discount',
  elapsed: 'time date days calendar', area: 'rectangle surface flooring material pack waste coverage',
  speed: 'distance running pace finish time', volume: 'box capacity',
  recipe: 'ingredient cooking servings portions scaling'
};
const search = document.createElement('input');
search.type = 'search';
search.placeholder = 'Search calculators';
search.setAttribute('aria-label', 'Search calculators');
const empty = document.createElement('span');
empty.setAttribute('role', 'status');
navigation.prepend(search);
navigation.append(empty);
const links = [...navigation.querySelectorAll('a')];
const categories = {
  'Everyday math': ['average', 'percentage', 'tip', 'shopping', 'recipe'],
  'Measurements': ['temperature', 'length', 'area', 'volume', 'speed'],
  'Money & business': ['mortgage', 'debt', 'savings', 'pricing', 'energy'],
  'Time & planning': ['elapsed', 'schedule'],
};
const groups = [];
for (const [title, pages] of Object.entries(categories)) {
  const group = document.createElement('details');
  const heading = document.createElement('summary');
  heading.textContent = title;
  group.append(heading);
  for (const page of pages) {
    group.append(navigation.querySelector('a[href="' + page + '.html"]'));
  }
  group.open = Boolean(group.querySelector('[aria-current="page"]'));
  empty.before(group);
  groups.push(group);
}

let previousOpen;
search.addEventListener('input', () => {
  const terms = search.value.toLowerCase().trim().split(/\s+/);
  const searching = Boolean(terms[0]);
  if (searching && !previousOpen) previousOpen = groups.map(group => group.open);
  let matches = 0;
  for (const link of links) {
    const key = link.getAttribute('href').replace('.html', '');
    const keywords = link.textContent.toLowerCase() + ' ' + aliases[key];
    link.hidden = !terms.every(term => keywords.includes(term));
    if (!link.hidden) matches++;
  }
  groups.forEach((group, i) => {
    group.hidden = searching && !group.querySelector('a:not([hidden])');
    if (searching) group.open = !group.hidden;
    else if (previousOpen) group.open = previousOpen[i];
  });
  if (!searching) previousOpen = null;
  empty.textContent = matches ? '' : 'No matching calculators';
});
