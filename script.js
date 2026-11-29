const temperatureInput = document.getElementById("temperature");
const unitSelect = document.getElementById("unit");
const converterForm = document.getElementById("converter");
const outputElement = document.getElementById("output");

converterForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const temperature = temperatureInput.valueAsNumber;

  if (!Number.isFinite(temperature)) {
    outputElement.textContent = "Please enter a valid temperature.";
    return;
  }

  const fromCelsius = unitSelect.value === "C";
  const converted = fromCelsius
    ? temperature * 1.8 + 32
    : (temperature - 32) / 1.8;

  if (!Number.isFinite(converted)) {
    outputElement.textContent = "This temperature is too large to convert.";
    return;
  }

  const result = Number(converted.toFixed(2));
  outputElement.textContent = `${temperature} °${fromCelsius ? "C" : "F"} = ${result} °${fromCelsius ? "F" : "C"}`;
});
