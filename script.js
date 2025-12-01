// DOM Elements
const inputTemp = document.getElementById('input-temp');
const fromUnit = document.getElementById('from-unit');
const toUnit = document.getElementById('to-unit');
const convertBtn = document.getElementById('convert-btn');
const swapBtn = document.getElementById('swap-btn');
const resultValue = document.getElementById('result-value');
const resultUnit = document.getElementById('result-unit');
const copyBtn = document.getElementById('copy-btn');
const loading = document.getElementById('loading');
const historyList = document.getElementById('history-list');
const clearHistoryBtn = document.getElementById('clear-history-btn');
const darkModeToggle = document.getElementById('dark-mode-toggle');

// Conversion formulas
const conversions = {
    'Celsius': {
        'Fahrenheit': (c) => c * 9/5 + 32,
        'Kelvin': (c) => c + 273.15,
        'Reamur': (c) => c * 4/5
    },
    'Fahrenheit': {
        'Celsius': (f) => (f - 32) * 5/9,
        'Kelvin': (f) => (f + 459.67) * 5/9,
        'Reamur': (f) => (f - 32) * 4/9
    },
    'Kelvin': {
        'Celsius': (k) => k - 273.15,
        'Fahrenheit': (k) => k * 9/5 - 459.67,
        'Reamur': (k) => (k - 273.15) * 4/5
    },
    'Reamur': {
        'Celsius': (r) => r * 5/4,
        'Fahrenheit': (r) => r * 9/4 + 32,
        'Kelvin': (r) => r * 5/4 + 273.15
    }
};

// Unit symbols
const unitSymbols = {
    'Celsius': '°C',
    'Fahrenheit': '°F',
    'Kelvin': 'K',
    'Reamur': '°R'
};

// Load dark mode preference
if (localStorage.getItem('darkMode') === 'true') {
    document.body.classList.add('dark');
    darkModeToggle.textContent = '☀️';
}

// Load history
let history = JSON.parse(localStorage.getItem('tempHistory')) || [];
updateHistoryDisplay();

// Event Listeners
inputTemp.addEventListener('input', convert);
fromUnit.addEventListener('change', convert);
toUnit.addEventListener('change', convert);
convertBtn.addEventListener('click', () => convert(true));
swapBtn.addEventListener('click', swapUnits);
copyBtn.addEventListener('click', copyResult);
clearHistoryBtn.addEventListener('click', clearHistory);
darkModeToggle.addEventListener('click', toggleDarkMode);

// Functions
function convert(addToHistory = false) {
    const value = parseFloat(inputTemp.value);
    const from = fromUnit.value;
    const to = toUnit.value;

    if (isNaN(value) || value === '' || from === to) {
        resultValue.textContent = '0.00';
        resultUnit.textContent = unitSymbols[to];
        return;
    }

    loading.classList.remove('hidden');
    setTimeout(() => {
        const converted = conversions[from][to](value);
        animateNumber(resultValue, 0, converted, 500);
        resultUnit.textContent = unitSymbols[to];
        loading.classList.add('hidden');

        if (addToHistory) {
            addToHistory(value, from, converted, to);
        }
    }, 300);
}

function animateNumber(element, start, end, duration) {
    const startTime = performance.now();
    const endFormatted = end.toFixed(2);

    function update(currentTime) {
        const elapsed = currentTime - startTime;
        const progress = Math.min(elapsed / duration, 1);
        const current = start + (end - start) * progress;
        element.textContent = current.toFixed(2);

        if (progress < 1) {
            requestAnimationFrame(update);
        } else {
            element.textContent = endFormatted;
        }
    }

    requestAnimationFrame(update);
}

function swapUnits() {
    const tempFrom = fromUnit.value;
    const tempTo = toUnit.value;
    fromUnit.value = tempTo;
    toUnit.value = tempFrom;
    convert();
}

function copyResult() {
    const text = `${resultValue.textContent} ${resultUnit.textContent}`;
    navigator.clipboard.writeText(text).then(() => {
        copyBtn.textContent = '✅';
        setTimeout(() => copyBtn.textContent = '📋', 1000);
    });
}

function addToHistory(input, from, output, to) {
    const entry = {
        input: input.toFixed(2),
        from,
        output: output.toFixed(2),
        to,
        timestamp: new Date().toLocaleString()
    };
    history.unshift(entry);
    if (history.length > 30) {
        history = history.slice(0, 30);
    }
    localStorage.setItem('tempHistory', JSON.stringify(history));
    updateHistoryDisplay();
}

function updateHistoryDisplay() {
    historyList.innerHTML = '';
    history.forEach(item => {
        const li = document.createElement('li');
        li.innerHTML = `
            <div class="history-item">
                ${item.input} ${unitSymbols[item.from]} → ${item.output} ${unitSymbols[item.to]}
                <small>${item.timestamp}</small>
            </div>
        `;
        historyList.appendChild(li);
    });
}

function clearHistory() {
    history = [];
    localStorage.removeItem('tempHistory');
    updateHistoryDisplay();
}

function toggleDarkMode() {
    document.body.classList.toggle('dark');
    const isDark = document.body.classList.contains('dark');
    localStorage.setItem('darkMode', isDark);
    darkModeToggle.textContent = isDark ? '☀️' : '🌙';
}

// Input validation
inputTemp.addEventListener('input', function() {
    const value = this.value;
    if (isNaN(value) || value < -273.15) { // Absolute zero in Celsius
        this.setCustomValidity('Please enter a valid temperature');
    } else {
        this.setCustomValidity('');
    }
});
