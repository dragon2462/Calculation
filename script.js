import {LitElement, html} from 'lit';

/*export class SimpleGreeting extends LitElement {
  static properties = {
    name: {},
  };
  // Define scoped styles right with your component, in plain CSS
  static styles = css`
    :host {
      color: blue;
    }
  `;

  constructor() {
    super();
    // Declare reactive properties
    this.name = 'World';
  }

  // Render the UI as a function of component state
  render() {
    return html`<p>Hello, ${this.name}!</p>`;
  }
}
customElements.define('simple-greeting', SimpleGreeting);*/
export class TempConversion extends LitElement{
  static properties = {
    temperature: {},
  };

}
/* function TempConvert{
var x;
var y;
var z;
var Celsius;
var Fahrenheit;
y = 45;
Fahrenheit = (x * 1.8) + 32;
Celsius = (y * 5/9) - 32;

document.write(Celsius);
} */
// script.js

function Hello() {
  console.log("Hello world!");
}

function main() {
  let dFirstPoint;
  let dSecondPoint;
  let dAverage;

  const inputElement = document.getElementById("input");
  const outputElement = document.getElementById("output");
  const buttonElement = document.getElementById("calculate");

  buttonElement.addEventListener("click", () => {
    dFirstPoint = parseFloat(inputElement.value);
    dSecondPoint = parseFloat(inputElement.value);

    dAverage = (dFirstPoint + dSecondPoint) / 2;

    outputElement.textContent = "The average of the two points is " + dAverage + ".";
  });
}

main();
document.addEventListener("DOMContentLoaded", function calculateAverage() {
  const input1 = document.getElementById("input1");
  const input2 = document.getElementById("input2");
  const calculateButton = document.getElementById("calculate");
  const outputElement = document.getElementById("output");

  calculateButton.addEventListener("click", function () {
    const dFirstPoint = parseFloat(input1.value);
    const dSecondPoint = parseFloat(input2.value);
    const dAverage = (dFirstPoint + dSecondPoint) / 2;

    outputElement.textContent = "The average of the two points is " + dAverage + ".";
  });
});

