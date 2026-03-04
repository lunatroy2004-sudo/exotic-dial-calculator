const DIGIT_COUNT = 6;
const dialsRoot = document.getElementById("dials");
const screen = document.getElementById("screen");
const expression = document.getElementById("expression");

const state = {
  digits: Array(DIGIT_COUNT).fill(0),
  first: null,
  op: null,
  resetInputAfterOp: false,
};

function digitsToNumber() {
  return Number(state.digits.join(""));
}

function setDigitsFromNumber(value) {
  const clean = Math.max(0, Math.min(999999, Math.floor(Math.abs(value))));
  state.digits = String(clean).padStart(DIGIT_COUNT, "0").slice(-DIGIT_COUNT).split("").map(Number);
  render();
}

function render() {
  screen.textContent = state.digits.join("");
  document.querySelectorAll(".dial").forEach((dial, i) => {
    const v = state.digits[i];
    dial.querySelector(".digit").textContent = v;
    const knob = dial.querySelector(".knob");
    knob.style.transform = `rotate(${v * 36}deg)`;
  });

  if (state.op && state.first !== null) {
    expression.textContent = `${state.first} ${symbolOf(state.op)} ${digitsToNumber()}`;
  } else {
    expression.textContent = "Ready";
  }
}

function symbolOf(op) {
  return {
    plus: "+",
    minus: "−",
    multiply: "×",
    divide: "÷",
  }[op] || "";
}

function adjustDigit(index, delta) {
  if (state.resetInputAfterOp) {
    state.digits = Array(DIGIT_COUNT).fill(0);
    state.resetInputAfterOp = false;
  }
  const current = state.digits[index];
  state.digits[index] = (current + delta + 10) % 10;
  render();
}

function clearAll() {
  state.first = null;
  state.op = null;
  state.resetInputAfterOp = false;
  state.digits = Array(DIGIT_COUNT).fill(0);
  render();
}

function backspace() {
  if (state.resetInputAfterOp) {
    state.digits = Array(DIGIT_COUNT).fill(0);
    state.resetInputAfterOp = false;
    render();
    return;
  }
  const asNum = String(digitsToNumber()).slice(0, -1);
  setDigitsFromNumber(asNum === "" ? 0 : Number(asNum));
}

function applyPercent() {
  setDigitsFromNumber(digitsToNumber() / 100);
}

function selectOp(op) {
  const input = digitsToNumber();

  if (state.first !== null && state.op && !state.resetInputAfterOp) {
    state.first = calculate(state.first, state.op, input);
    setDigitsFromNumber(state.first);
  } else {
    state.first = input;
  }

  state.op = op;
  state.resetInputAfterOp = true;
  expression.textContent = `${state.first} ${symbolOf(op)}`;
}

function equals() {
  if (state.first === null || !state.op) return;

  const second = digitsToNumber();
  const result = calculate(state.first, state.op, second);

  if (!Number.isFinite(result)) {
    expression.textContent = "Math error";
    state.digits = Array(DIGIT_COUNT).fill(0);
    state.first = null;
    state.op = null;
    state.resetInputAfterOp = false;
    render();
    return;
  }

  expression.textContent = `${state.first} ${symbolOf(state.op)} ${second} =`;
  setDigitsFromNumber(result);
  state.first = result;
  state.op = null;
  state.resetInputAfterOp = true;
}

function calculate(a, op, b) {
  switch (op) {
    case "plus":
      return a + b;
    case "minus":
      return a - b;
    case "multiply":
      return a * b;
    case "divide":
      return b === 0 ? Infinity : a / b;
    default:
      return b;
  }
}

function dialTemplate(index) {
  const el = document.createElement("div");
  el.className = "dial";
  el.innerHTML = `
    <div class="knob" data-index="${index}" role="spinbutton" aria-label="Digit ${index + 1}" aria-valuemin="0" aria-valuemax="9" aria-valuenow="0">
      <span class="pointer"></span>
    </div>
    <div class="digit">0</div>
  `;

  const knob = el.querySelector(".knob");
  knob.addEventListener("wheel", (e) => {
    e.preventDefault();
    adjustDigit(index, e.deltaY > 0 ? 1 : -1);
  }, { passive: false });

  let startY = null;
  knob.addEventListener("pointerdown", (e) => {
    knob.setPointerCapture(e.pointerId);
    startY = e.clientY;
  });

  knob.addEventListener("pointermove", (e) => {
    if (startY === null) return;
    const diff = e.clientY - startY;
    if (Math.abs(diff) >= 14) {
      adjustDigit(index, diff > 0 ? 1 : -1);
      startY = e.clientY;
    }
  });

  knob.addEventListener("pointerup", () => {
    startY = null;
  });

  return el;
}

for (let i = 0; i < DIGIT_COUNT; i += 1) {
  dialsRoot.appendChild(dialTemplate(i));
}

document.querySelectorAll(".op").forEach((btn) => {
  btn.addEventListener("click", () => {
    const action = btn.dataset.op;
    if (action === "clear") return clearAll();
    if (action === "back") return backspace();
    if (action === "percent") return applyPercent();
    if (action === "equals") return equals();
    selectOp(action);
  });
});

render();
