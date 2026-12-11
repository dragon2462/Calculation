function renderTimeline(schedule, startDate) {
  const section = document.querySelector('#timeline');
  const grid = section.querySelector('.timeline-grid');
  const days = Math.max(schedule.days, 1);
  const date = day => new Date(startDate + day * 86400000).toISOString().split('T')[0];
  const ticks = Math.min(days, 12);
  const labels = document.createElement('div');
  labels.className = 'timeline-axis';
  grid.replaceChildren();
  grid.style.minWidth = (8 + ticks * 6 + 6) + 'rem';
  function row(name, track) {
    const label = document.createElement('span');
    label.className = 'timeline-label';
    label.textContent = name;
    grid.append(label, track);
  }
  row('Task', labels);
  for (let i = 0; i <= ticks; i++) {
    const day = Math.round(days * i / ticks);
    const tick = document.createElement('span');
    tick.style.left = (100 * day / days) + '%';
    tick.textContent = date(day);
    labels.append(tick);
  }
  for (const task of schedule.tasks) {
    const track = document.createElement('div');
    track.className = 'timeline-track';
    const bar = document.createElement('span');
    bar.className = task.slack ? 'timeline-bar' : 'timeline-bar critical';
    bar.style.left = (100 * task.start / days) + '%';
    bar.style.width = (100 * task.days / days) + '%';
    bar.title = date(task.start) + ' to ' + date(task.end);
    track.append(bar);
    row(task.name + (task.slack ? ' (' + task.slack + 'd slack)' : ' (critical)'), track);
  }
  section.hidden = false;
}
