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

const grades = document.querySelector('#grades');
const mode = grades.querySelector('#grade-mode');
const gradeResult = grades.nextElementSibling;
mode.onchange = () => {
  grades.querySelector('label[for="score"]').textContent = mode.value === 'target'
    ? 'Desired course grade (%)' : 'Final exam score (%)';
  grades.querySelector('#score').value = '';
  gradeResult.textContent = '';
};
grades.oninput = () => { gradeResult.textContent = ''; };
grades.onsubmit = event => {
  event.preventDefault();
  const coursework = grades.querySelector('#coursework').valueAsNumber;
  const weight = grades.querySelector('#weight').valueAsNumber;
  const score = grades.querySelector('#score').valueAsNumber;
  const earned = coursework * (100 - weight);
  if (mode.value === 'grade') {
    gradeResult.textContent = 'Weighted course grade: ' + Number(((earned + weight * score) / 100).toFixed(2)) + '%';
  } else if (earned >= score * 100) {
    gradeResult.textContent = 'Target already secured, even with 0% on the final.';
  } else if (!weight) {
    gradeResult.textContent = 'The final has zero weight and cannot change the course grade.';
  } else {
    const needed = Number(((score * 100 - earned) / weight).toPrecision(14));
    gradeResult.textContent = needed > 100 ? 'This target requires more than 100% on the final.'
      : 'Final exam score needed: ' + Math.ceil(Number((needed * 100).toPrecision(14))) / 100 + '%';
  }
};
