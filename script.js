// ════════════════════════════════════════════════════
//  STEP 1 — SELECT HTML ELEMENTS
//  document.getElementById() finds an element by its
//  id="" attribute and gives us a JavaScript reference
//  so we can read or change it later.
// ════════════════════════════════════════════════════

const resultDisplay   = document.getElementById('result');     // big number display
const expressionDisplay = document.getElementById('expression'); // small top line
const clearBtn        = document.getElementById('clear');      // the AC button
const equalsBtn       = document.getElementById('equals');     // the = button


// ════════════════════════════════════════════════════
//  STEP 2 — STATE (the calculator's "memory")
//  Variables that track what the user has typed so far.
//  'let' means the value can change later.
//  'const' means the value will never change.
// ════════════════════════════════════════════════════

let currentInput  = '';   // what the user is currently typing, e.g. "24"
let expression    = '';   // the full math expression, e.g. "24+8"
let justCalculated = false; // flag: did we just press = ?


// ════════════════════════════════════════════════════
//  STEP 3 — SELECT ALL BUTTONS DYNAMICALLY
//  querySelectorAll() finds ALL elements that match
//  a CSS selector and returns a NodeList (like an array).
// ════════════════════════════════════════════════════

// Get all buttons that have a data-value attribute
const allButtons = document.querySelectorAll('.btn[data-value]');

// data-value is a custom HTML attribute we added.
// It lets us store the button's meaning (e.g. "7", "+", ".")
// without relying on the button's displayed text.


// ════════════════════════════════════════════════════
//  STEP 4 — ATTACH EVENT LISTENERS
//  addEventListener('click', function) tells the browser:
//  "when this element is clicked, run this function."
// ════════════════════════════════════════════════════

// Loop over every number/operator button
allButtons.forEach(function(button) {
  // .forEach() runs this function once for each button
  // 'button' is the current button in the loop

  button.addEventListener('click', function() {
    // button.dataset.value reads the data-value="..." attribute
    const value = button.dataset.value;
    handleInput(value);   // call our function (defined below)
  });
});

// The AC (clear) button has its own listener
clearBtn.addEventListener('click', function() {
  clearAll();
});

// The = button
equalsBtn.addEventListener('click', function() {
  calculate();
});

// Keyboard support — so users can type on their keyboard too
document.addEventListener('keydown', function(event) {
  // event.key is the key that was pressed, e.g. "7", "+", "Enter"
  const key = event.key;

  if (key >= '0' && key <= '9') handleInput(key);   // number keys
  if (key === '.') handleInput('.');
  if (key === '+') handleInput('+');
  if (key === '-') handleInput('-');
  if (key === '*') handleInput('*');
  if (key === '/') { event.preventDefault(); handleInput('/'); }
  if (key === '%') handleInput('%');
  if (key === 'Enter' || key === '=') calculate();
  if (key === 'Backspace') deleteLast();
  if (key === 'Escape') clearAll();
});


// ════════════════════════════════════════════════════
//  STEP 5 — FUNCTIONS
//  A function is a reusable block of code.
//  We define it once and can call it many times.
// ════════════════════════════════════════════════════

// ── handleInput(value) ───────────────────────────────
// Called whenever a number or operator button is pressed.
// 'value' is the button's data-value (e.g. "7", "+")

function handleInput(value) {
  const operators = ['+', '-', '*', '/', '%'];
  // .includes() checks if a value exists in an array → true/false
  const isOperator = operators.includes(value);

  // If the user just pressed = and now presses a number,
  // start fresh with that number (don't append to the old result)
  if (justCalculated && !isOperator) {
    expression   = '';
    currentInput = '';
    justCalculated = false;
  }

  // If just calculated and user presses operator, continue with result
  if (justCalculated && isOperator) {
    justCalculated = false;
    // expression already has the result in it — just add the operator
  }

  if (isOperator) {
    // Don't allow two operators in a row (replace the last one)
    const lastChar = expression.slice(-1); // get the last character
    if (operators.includes(lastChar)) {
      // Remove the last character by slicing off the end
      expression = expression.slice(0, -1);
    }
    expression  += currentInput + value; // e.g. "24+"
    currentInput = '';
    showOperatorSymbol(value);           // show ÷ instead of /
  } else {
    // It's a number or decimal point
    if (value === '.' && currentInput.includes('.')) return; // no double dots
    currentInput += value;               // append digit, e.g. "2" → "24"
    expression   += value;
    resultDisplay.textContent = currentInput || '0';
  }

  updateDisplay();
}


// ── showOperatorSymbol(op) ───────────────────────────
// Maps internal operators to display symbols
// e.g. "/" stored internally → shows "÷" on screen

function showOperatorSymbol(op) {
  const symbols = { '+': '+', '-': '−', '*': '×', '/': '÷', '%': '%' };
  // Build a display version of the expression for the top line
  let displayExpr = expression;
  Object.keys(symbols).forEach(function(key) {
    // Replace all occurrences of the operator with its symbol
    displayExpr = displayExpr.split(key).join(symbols[key]);
  });
  expressionDisplay.textContent = displayExpr;
}


// ── updateDisplay() ──────────────────────────────────
// Refreshes what appears on screen

function updateDisplay() {
  // Shrink font size if the number is very long
  if (resultDisplay.textContent.length > 9) {
    resultDisplay.style.fontSize = '32px';
  } else {
    resultDisplay.style.fontSize = '52px';
  }

  // Build a pretty version of expression for the top line
  let displayExpr = expression;
  const symbolMap = { '+': '+', '-': '−', '*': '×', '/': '÷' };
  Object.keys(symbolMap).forEach(function(op) {
    displayExpr = displayExpr.split(op).join(' ' + symbolMap[op] + ' ');
  });
  expressionDisplay.textContent = displayExpr;
}


// ── calculate() ─────────────────────────────────────
// Called when = is pressed. Evaluates the expression.

function calculate() {
  if (!expression) return;       // nothing to calculate

  try {
    // eval() takes a string like "24+8" and returns 32
    // WARNING: eval() is fine for learning, but in production
    // apps never eval() user input from a server — it's a security risk.
    let result = eval(expression);

    // Fix floating point weirdness: 0.1 + 0.2 = 0.30000000000000004
    // parseFloat removes trailing zeros: 3.10 → 3.1
    result = parseFloat(result.toFixed(10));

    // Show the result big on screen
    resultDisplay.textContent = result;

    // Show the full equation in the small top line
    expressionDisplay.textContent = expression + ' =';

    // Save result as new expression (so user can continue calculating)
    expression    = String(result);
    currentInput  = String(result);
    justCalculated = true;

  } catch (error) {
    // If the expression is invalid (e.g. "24++"), show Error
    resultDisplay.textContent = 'Error';
    expression   = '';
    currentInput = '';
  }
}


// ── clearAll() ──────────────────────────────────────
// Reset everything back to zero

function clearAll() {
  expression             = '';
  currentInput           = '';
  justCalculated         = false;
  resultDisplay.textContent    = '0';
  expressionDisplay.textContent = '';
  resultDisplay.style.fontSize  = '52px';
}


// ── deleteLast() ────────────────────────────────────
// Delete the last character (Backspace key)

function deleteLast() {
  if (justCalculated) { clearAll(); return; }
  // slice(0, -1) returns the string without its last character
  expression   = expression.slice(0, -1);
  currentInput = currentInput.slice(0, -1);
  resultDisplay.textContent = currentInput || '0';
  updateDisplay();
}