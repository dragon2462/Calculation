(() => {
  const key = 'calculation.mortgages.v1';
  const form = document.querySelector('form[data-model="mortgage"]');
  const name = document.querySelector('#save-name');
  const list = document.querySelector('#saved-list');
  const status = document.querySelector('#save-status');
  const restore = document.querySelector('#restore-mortgage');
  const remove = document.querySelector('#delete-mortgage');

  function read() {
    const data = JSON.parse(localStorage.getItem(key) || '[]');
    if (!Array.isArray(data) || !data.every(item => item && typeof item.name === 'string' &&
      Array.isArray(item.scenarios) && [1, 2].includes(item.scenarios.length) &&
      item.scenarios.every(row => row && typeof row === 'object')) ) throw Error();
    return data;
  }
  function refresh(entries, selected) {
    list.replaceChildren(...entries.map(item => new Option(item.name, item.name)));
    if (entries.some(item => item.name === selected)) list.value = selected;
    restore.disabled = remove.disabled = list.disabled = !entries.length;
  }
  function action(fn) {
    try { fn(read()); }
    catch { status.textContent = 'Saved calculations could not be accessed. Check browser storage settings.'; }
  }
  action(entries => refresh(entries));
  document.querySelector('#save-mortgage').onclick = () => action(entries => {
    const title = name.value.trim();
    if (!title) { status.textContent = 'Enter a calculation name.'; name.focus(); return; }
    const scenarios = [...form.querySelectorAll('fieldset')].map(group =>
      Object.fromEntries([...group.querySelectorAll('input')].map(input => [input.dataset.key, input.value])));
    const existing = entries.findIndex(item => item.name === title);
    if (existing >= 0 && !confirm('Replace the saved calculation "' + title + '"?')) return;
    if (existing >= 0) entries.splice(existing, 1);
    entries.push({name: title, scenarios});
    localStorage.setItem(key, JSON.stringify(entries));
    refresh(entries, title);
    status.textContent = 'Saved ' + title + '.';
  });
  restore.onclick = () => action(entries => {
    const item = entries.find(entry => entry.name === list.value);
    if (!item) { refresh(entries); status.textContent = 'Calculation no longer available.'; return; }
    if (item.scenarios.length !== form.querySelectorAll('fieldset').length) form.querySelector('#compare').click();
    [...form.querySelectorAll('fieldset')].forEach((group,i) => {
      for (const input of group.querySelectorAll('input')) input.value = item.scenarios[i][input.dataset.key] ?? '';
    });
    name.value = item.name;
    form.nextElementSibling.textContent = '';
    if (form.checkValidity()) form.requestSubmit();
    status.textContent = 'Restored ' + item.name + '.';
  });
  remove.onclick = () => action(entries => {
    const title = list.value;
    if (!confirm('Delete the saved calculation "' + title + '"?')) return;
    const remaining = entries.filter(item => item.name !== title);
    if (remaining.length) localStorage.setItem(key, JSON.stringify(remaining));
    else localStorage.removeItem(key);
    refresh(remaining);
    status.textContent = 'Deleted ' + title + '.';
  });
  window.addEventListener('storage', event => {
    if (!event.key || event.key === key) action(entries => refresh(entries, list.value));
  });
})();
