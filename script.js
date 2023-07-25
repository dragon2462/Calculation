// temperature-conversion.js

const fahrenheitInput = document.getElementById('fahrenheit');
const celsiusInput = document.getElementById('celsius');
const fahrenheitOutput1 = document.getElementById('fahrenheitOutput');
const fahrenheitOutput2 = document.getElementById('fahrenheitOutput');
const celsiusOutput1 = document.getElementById('celsiusOutput');
const celsiusOutput2 = document.getElementById('celsiusOutput');

function convertToCelsius(fahrenheit) {
  if (!isNaN(parseFloat(fahrenheit)) && isFinite(fahrenheit)) {
    return ((parseFloat(fahrenheit) - 32) * 5 / 9).toFixed(2);
  } else {
    return '';
  }
}

function convertToFahrenheit(celsius) {
  if (!isNaN(parseFloat(celsius)) && isFinite(celsius)) {
    return ((parseFloat(celsius) * 1.8) + 32).toFixed(2);
  } else {
    return '';
  }
}

fahrenheitInput.addEventListener('input', () => {
  const fahrenheit = fahrenheitInput.value;
  fahrenheitOutput1.textContent = fahrenheit;
  celsiusOutput1.textContent = convertToCelsius(fahrenheit);

  // Update the Fahrenheit output in the second container
  fahrenheitOutput2.textContent = convertToFahrenheit(celsiusOutput1.textContent);
});

celsiusInput.addEventListener('input', () => {
  const celsius = celsiusInput.value;
  celsiusOutput2.textContent = celsius;
  fahrenheitOutput2.textContent = convertToFahrenheit(celsius);

  // Update the Celsius output in the first container
  celsiusOutput1.textContent = convertToCelsius(fahrenheitInput.value);
});
