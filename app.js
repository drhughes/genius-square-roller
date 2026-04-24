// Register service worker
if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('service-worker.js')
        .then(reg => console.log('Service Worker registered'))
        .catch(err => console.log('Service Worker registration failed'));
}

// PWA Install Prompt
let deferredPrompt;
const installPrompt = document.getElementById('installPrompt');
const installBtn = document.getElementById('installBtn');
const dismissBtn = document.getElementById('dismissBtn');

window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    deferredPrompt = e;
    installPrompt.classList.add('show');
});

installBtn.addEventListener('click', async () => {
    if (deferredPrompt) {
        deferredPrompt.prompt();
        const { outcome } = await deferredPrompt.userChoice;
        console.log(`User response to the install prompt: ${outcome}`);
        deferredPrompt = null;
        installPrompt.classList.remove('show');
    }
});

dismissBtn.addEventListener('click', () => {
    installPrompt.classList.remove('show');
});

window.addEventListener('appinstalled', () => {
    console.log('PWA was installed');
    deferredPrompt = null;
});

// Custom dice faces for Genius Square
const customDice = [
    ['A1', 'C1', 'D1', 'D2', 'E2', 'F3'],
    ['A2', 'B2', 'C2', 'A3', 'B1', 'B3'],
    ['C3', 'D3', 'E3', 'B4', 'C4', 'D4'],
    ['E1', 'F2', 'F2', 'B6', 'A5', 'A5'],
    ['A4', 'B5', 'C6', 'C5', 'D6', 'F6'],
    ['E4', 'F4', 'E5', 'F5', 'D5', 'E6'],
    ['F1', 'F1', 'F1', 'A6', 'A6', 'A6']
];

// Dice Rolling Logic
const dice = Array.from({ length: 7 }, (_, i) => document.getElementById(`die${i + 1}`));
const totalEl = document.getElementById('total');
const rollBtn = document.getElementById('rollBtn');
const clearBtn = document.getElementById('clearBtn');
const historyList = document.getElementById('historyList');

let rollHistory = [];

function rollDice() {
    rollBtn.disabled = true;
    
    // Add rolling animation
    dice.forEach(die => die.classList.add('rolling'));
    
    // Simulate rolling
    const rolls = dice.map(() => '');
    let rollCount = 0;
    const maxRolls = 20;
    
    const rollInterval = setInterval(() => {
        rolls.forEach((_, i) => {
            const faceIndex = Math.floor(Math.random() * 6);
            rolls[i] = customDice[i][faceIndex];
            dice[i].textContent = rolls[i];
        });
        rollCount++;
        
        if (rollCount >= maxRolls) {
            clearInterval(rollInterval);
            dice.forEach(die => die.classList.remove('rolling'));
            
            // Final roll
            rolls.forEach((_, i) => {
                const faceIndex = Math.floor(Math.random() * 6);
                rolls[i] = customDice[i][faceIndex];
                dice[i].textContent = rolls[i];
            });
            
            // Add to history
            const rollString = rolls.join(' | ');
            rollHistory.unshift(rollString);
            if (rollHistory.length > 10) rollHistory.pop();
            updateHistory();
            
            rollBtn.disabled = false;
        }
    }, 50);
}

function updateHistory() {
    historyList.innerHTML = rollHistory
        .map(roll => `<li>${roll}</li>`)
        .join('');
}

function clearDice() {
    dice.forEach(die => die.textContent = '0');
}

rollBtn.addEventListener('click', rollDice);
clearBtn.addEventListener('click', clearDice);

// Load history from localStorage if available
const savedHistory = localStorage.getItem('diceRollerHistory');
if (savedHistory) {
    rollHistory = JSON.parse(savedHistory);
    updateHistory();
}

// Save history to localStorage
window.addEventListener('beforeunload', () => {
    localStorage.setItem('diceRollerHistory', JSON.stringify(rollHistory));
});
