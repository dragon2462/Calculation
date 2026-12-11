"""Exercise the deployed file layout in a real Chromium browser."""
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
import os
import shutil
import subprocess
import tempfile
import threading

ROOT = Path(__file__).resolve().parents[1]
HARNESS = """<!doctype html><meta charset="utf-8"><body><iframe width="320" height="720"></iframe><script>
const frame = document.querySelector('iframe');
function load(action) {
  return new Promise(resolve => { frame.onload = resolve; action(); });
}
function doc() { return frame.contentDocument; }
function submit(expected) {
  doc().querySelector('main button').click();
  const actual = doc().querySelector('#output').textContent;
  if (actual !== expected) throw Error(actual + ' != ' + expected);
}
function openMenu() {
  doc().querySelector('.menu-toggle').focus();
  doc().querySelector('.menu-toggle').click();
  if (!doc().querySelector('dialog:modal nav')) throw Error('Mobile sidebar did not open');
}
function choosePage(page) {
  const link = doc().querySelector('nav a[href="' + page + '.html"]');
  const group = link.closest('details');
  if (!group.open) group.querySelector('summary').click();
  if (!group.open) throw Error('Calculator category did not expand');
  link.click();
}
async function run() {
  await load(() => frame.src = '/Calculation/');
  if (doc().querySelectorAll('.topic-grid a').length !== 17) throw Error('Incomplete directory');
  if (doc().documentElement.scrollWidth > doc().documentElement.clientWidth) throw Error('Directory width');
  await load(() => doc().querySelector('[href="temperature.html"]').click());
  openMenu();
  const drawer = doc().querySelector('dialog');
  const motion = !frame.contentWindow.matchMedia('(prefers-reduced-motion: reduce)').matches;
  async function verifySlide(opening) {
    const [animation] = drawer.getAnimations();
    const first = drawer.getBoundingClientRect().left;
    let moved = false;
    while (animation.playState === 'running') {
      await new Promise(resolve => requestAnimationFrame(resolve));
      const left = drawer.getBoundingClientRect().left;
      if (drawer.open && left < -1 && left > -drawer.offsetWidth + 1 &&
          (opening ? left > first : left < first)) moved = true;
    }
    if (!moved) throw Error('No moving frame observed');
  }
  if (motion) await verifySlide(true);
  doc().querySelector('dialog button').click();
  if (motion) await verifySlide(false);
  if (doc().querySelector('dialog').open || doc().activeElement !== doc().querySelector('.menu-toggle')) throw Error('Close or focus restoration failed');
  doc().querySelector('#temperature').value = 0;
  submit('0 °C = 32 °F');
  openMenu();
  if (motion) await verifySlide(true);
  const loaded = new Promise(resolve => { frame.onload = resolve; });
  choosePage('average');
  if (motion) await verifySlide(false);
  await loaded;
  for (const [value, expected] of [
    ['-2, 0, 5', 'Average: 1 (3 values)'],
    ['4.5', 'Average: 4.5 (1 value)'],
    ['1\\n3', 'Average: 2 (2 values)'],
    ['2, wrong', 'Entry 2 (wrong) needs a valid number.']
  ]) {
    doc().querySelector('#values').value = value;
    submit(expected);
  }
  openMenu();
  await load(() => choosePage('percentage'));
  doc().querySelector('#rate').value = 15;
  doc().querySelector('#base').value = 80;
  submit('15% of 80 = 12');
  const mode = doc().querySelector('#mode');
  mode.value = 'change';
  mode.dispatchEvent(new Event('change'));
  doc().querySelector('#rate').value = 80;
  doc().querySelector('#base').value = 100;
  submit('25% increase');
  doc().querySelector('#rate').value = 0;
  submit('Percentage change is undefined when the original value is zero.');
  openMenu();
  await load(() => choosePage('tip'));
  doc().querySelector('#subtotal').value = 80;
  doc().querySelector('#people').value = 3;
  submit('Tip $16.00 · Total $96.00 · $32.00 per person');
  doc().querySelector('#subtotal').value = 10;
  doc().querySelector('#tip').value = 0;
  submit('Tip $0.00 · Total $10.00 · 1 pays $3.34, 2 pay $3.33');
  openMenu();
  await load(() => choosePage('length'));
  const field = doc().querySelector('#length');
  const from = doc().querySelector('#from');
  const to = doc().querySelector('#to');
  const swap = doc().querySelector('#swap');
  field.value = '1.00';
  submit('1.609344 km');
  swap.click();
  if (from.value !== 'km' || to.value !== 'mi' || doc().querySelector('#output').textContent !== '1 mi') throw Error('Reverse conversion failed');
  swap.click();
  if (field.value !== '1.00') throw Error('Double swap lost the original input');
  from.value = 'in';
  from.dispatchEvent(new Event('input', { bubbles: true }));
  to.value = 'ft';
  field.value = 12;
  submit('1 ft');
  field.value = 0;
  submit('0 ft');
  field.value = '';
  submit('Enter a valid length.');
  from.value = 'mi';
  to.value = 'in';
  field.value = '1e308';
  submit('This result is too large to display.');
  to.value = 'mi';
  submit('1e308 mi');
  if (doc().documentElement.scrollWidth > doc().documentElement.clientWidth) throw Error('Horizontal overflow on mobile');
  for (const [page, inputs, expected] of [
    ['shopping', {price:60, discount:25, tax:8}, 'Final price $48.60'],
    ['elapsed', {start:'22:45', end:'01:15'}, '2 hr 30 min'],
    ['area', {width:12, height:10}, '120 m\u00b2'],
    ['speed', {distance:30, minutes:45}, '40 km/h'],
    ['volume', {width:2, height:3, depth:4}, '24 m\u00b3']
  ]) {
    openMenu();
    await load(() => choosePage(page));
    for (const [id, value] of Object.entries(inputs)) doc().getElementById(id).value = value;
    submit(expected);
    if (doc().documentElement.scrollWidth > doc().documentElement.clientWidth) throw Error(page + ' overflows');
  }
  for (const [query, page, formId, values, expected] of [
    ['tax','shopping','shopping',{price:100,discount:20,second:10,tax:0,offer:30},'Stacked discounts $72.00 | Single discount $70.00'],
    ['distance','speed','pace',{run:5,duration:30,target:10},'Pace 6:00/km | Finish 1:00:00'],
    ['calendar','elapsed','dates',{first:'2026-03-01',last:'2026-03-15'},'14 days'],
    ['servings','recipe','recipe',{original:4,wanted:10,quantity:1.5,unit:'cups'},'3.75 cups']
  ]) {
    openMenu();
    const search = doc().querySelector('nav input');
    search.value = query;
    search.dispatchEvent(new Event('input'));
    const link = doc().querySelector('nav a[href="' + page + '.html"]');
    if (!link.getClientRects().length || doc().querySelector('nav a[href="area.html"]').getClientRects().length) throw Error('Search filter failed');
    await load(() => link.click());
    const form = doc().getElementById(formId);
    if (form.closest('details')) form.closest('details').open = true;
    for (const [name,value] of Object.entries(values)) form.elements[name].value = value;
    form.requestSubmit();
    if (form.nextElementSibling.textContent !== expected) throw Error(formId + ': ' + form.nextElementSibling.textContent);
    if (formId === 'dates') {
      form.elements.inclusive.checked = true;
      form.requestSubmit();
      if (form.nextElementSibling.textContent !== '15 days') throw Error('Inclusive date count');
    }
  }
  for (const [model,values,expected] of [
    ['mortgage',{income:4000,limit:25,down:20000,apr:0,alt:5,years:10},'$140,000.00'],
    ['debt',{balance:1000,apr:0,payment:300,extra:100},'final payment $100.00'],
    ['multi',{budget:300,name:'Card',balance:500,apr:12,minimum:10},'Smallest balance first'],
    ['pricing',{fixed:2400,cost:8,price:20,alt:18},'240 units'],
    ['energy',{miles:10000,mpg:25,gas:4,kwh:30,electricity:.2,premium:2000},'2.0 years'],
    ['savings',{months:12,amount:100,low:0,base:4,high:6},'Zero (0%): monthly deposit $100.00, balance $1,200.00'],
    ['schedule',{start:'2026-03-01',name:'Build',days:7},'2026-03-08']
  ]) {
    openMenu();
    const page = model === 'multi' ? 'debt' : model;
    await load(() => choosePage(page));
    const form = doc().querySelector('form[data-model="' + model + '"]');
    if (form.closest('details')) form.closest('details').open = true;
    if (form.querySelector('[data-add]')) {
      form.querySelector('[data-add]').click();
      form.querySelector('fieldset:last-child [data-remove]').click();
    }
    for (const [name,value] of Object.entries(values)) form.querySelector('[name="' + name + '"]').value = value;
    form.requestSubmit();
    if (!form.nextElementSibling.textContent.includes(expected)) throw Error(model + ': ' + form.nextElementSibling.textContent);
    if (model === 'schedule') {
      const chart = doc().querySelector('#timeline');
      if (chart.hidden || chart.querySelectorAll('.timeline-bar.critical').length !== 1) throw Error('Critical task missing');
      const scroller = chart.querySelector('.timeline-scroll');
      const label = chart.querySelector('.timeline-label');
      const left = label.getBoundingClientRect().left;
      scroller.scrollLeft = 80;
      if (!scroller.scrollLeft || Math.abs(label.getBoundingClientRect().left - left) > 1) throw Error('Timeline labels moved');
    }
    if (model === 'mortgage') {
      form.querySelector('#compare').click();
      if (form.elements.b_down.value !== '20000') throw Error('Scenario copy');
      form.elements.b_down.value = 40000;
      form.elements.b_years.value = 15;
      form.requestSubmit();
      if (!form.nextElementSibling.textContent.includes('Home price: $80,000.00')) throw Error('Scenario difference');
    }
    if (doc().documentElement.scrollWidth > doc().documentElement.clientWidth) throw Error(page + ' overflows');
  }
  openMenu();
  await load(() => choosePage('area'));
  const packs = doc().querySelector('#packs');
  packs.closest('details').open = true;
  packs.elements.surface.value = 18;
  packs.elements.coverage.value = 2.2;
  packs.requestSubmit();
  if (!packs.nextElementSibling.textContent.startsWith('9 packs')) throw Error('Flooring estimate');
  packs.querySelector('details').open = true;
  packs.elements.priceA.value = 44;
  packs.elements.coverageB.value = 2;
  packs.elements.priceB.value = 41;
  packs.requestSubmit();
  for (const value of ['$396.00','$410.00','A costs $14.00 less']) {
    if (!packs.nextElementSibling.textContent.includes(value)) throw Error('Flooring quotes: ' + value);
  }
  openMenu();
  await load(() => choosePage('mortgage'));
  const mortgage = doc().querySelector('form[data-model=mortgage]');
  mortgage.elements.down.value = '23000';
  mortgage.querySelector('#compare').click();
  mortgage.elements.b_down.value = '47000';
  doc().querySelector('#save-name').value = 'Two homes';
  doc().querySelector('#save-mortgage').click();
  await load(() => frame.contentWindow.location.reload());
  doc().querySelector('#restore-mortgage').click();
  const restored = doc().querySelector('form[data-model=mortgage]');
  if (restored.elements.down.value !== '23000' || restored.elements.b_down.value !== '47000') throw Error('Saved mortgage round trip');
  frame.contentWindow.confirm = () => true;
  doc().querySelector('#delete-mortgage').click();
  if (doc().querySelector('#saved-list').options.length) throw Error('Mortgage delete');
  openMenu();
  await load(() => choosePage('average'));
  const grades = doc().querySelector('#grades');
  grades.closest('details').open = true;
  grades.elements.coursework.value = 84;
  grades.elements.weight.value = 30;
  grades.elements.score.value = 90;
  grades.requestSubmit();
  if (!grades.nextElementSibling.textContent.includes('85.8%')) throw Error('Weighted course grade');
  grades.elements['grade-mode'].value = 'target';
  grades.elements['grade-mode'].dispatchEvent(new Event('change'));
  grades.elements.score.value = 85;
  grades.requestSubmit();
  if (!grades.nextElementSibling.textContent.includes('87.34%')) throw Error('Final exam target');
  document.body.dataset.result = 'passed';
}
run().then(() => fetch('/passed', {method:'POST'}), error => fetch('/failed', {method:'POST', body:String(error)}));
</script>"""

browser = (shutil.which("google-chrome") or shutil.which("chromium")
           or Path(os.environ.get("ProgramFiles(x86)", "")) /
           "Microsoft/Edge/Application/msedge.exe")
with tempfile.TemporaryDirectory() as temp:
    site = Path(temp, "Calculation")
    shutil.copytree(ROOT / "public", site)
    Path(temp, "check.html").write_text(HARNESS, encoding="utf-8")
    finished = threading.Event()
    errors = []

    class Handler(SimpleHTTPRequestHandler):
        def do_POST(self):
            if self.path != "/passed":
                errors.append(self.rfile.read(int(self.headers.get("Content-Length", 0))).decode())
            self.send_response(204)
            self.end_headers()
            finished.set()

    with ThreadingHTTPServer(("127.0.0.1", 0), partial(Handler, directory=temp)) as server:
        threading.Thread(target=server.serve_forever, daemon=True).start()
        process = subprocess.Popen([
            str(browser), "--headless", "--disable-gpu", "--no-first-run",
            f"--user-data-dir={temp}/profile", f"http://127.0.0.1:{server.server_port}/check.html"
        ], stderr=subprocess.DEVNULL)
        try:
            if not finished.wait(35):
                raise TimeoutError("Browser check did not finish")
            if errors:
                raise AssertionError(errors[0])
            print("Browser checks passed under /Calculation/.")
        finally:
            process.terminate()
            process.wait(timeout=10)
            server.shutdown()
