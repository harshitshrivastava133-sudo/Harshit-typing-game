const studyNotes = [
    "Photosynthesis is the process used by plants, algae and certain bacteria to harness energy from sunlight and turn it into chemical energy.",
    "The mitochondria are the powerhouse of the cell, responsible for cellular respiration and generating most of the cell's supply of adenosine triphosphate.",
    "Newton's first law of motion states that an object at rest stays at rest and an object in motion stays in motion with the same speed and in the same direction unless acted upon by an unbalanced force.",
    "In computer science, a binary search algorithm finds the position of a target value within a sorted array. It is highly efficient with a time complexity of O(log n)."
];

const bossText = "SYSTEM OVERRIDE INITIATED. NEURAL LINK STABILIZED. YOU ARE NOW ENTERING THE RAPID FIRE RECURSION PROTOCOL. TYPING SPEED MUST SURPASS MAXIMUM THRESHOLD TO MAINTAIN CONNECTION. FAILURE RESULTS IN DATA LOSS. BEGIN SEQUENCE NOW: The quick brown fox jumps over the lazy dog while the infinite loop continuously iterates through the void.";

const textDisplay = document.getElementById('text-display');
const hiddenInput = document.getElementById('hidden-input');
const wpmDisplay = document.getElementById('wpm');
const accuracyDisplay = document.getElementById('accuracy');
const xpDisplay = document.getElementById('xp');
const restartBtn = document.getElementById('restart-btn');
const levelIndicator = document.getElementById('level-indicator');
const bossOverlay = document.getElementById('boss-overlay');
const startBossBtn = document.getElementById('start-boss-btn');

let currentText = "";
let characters = [];
let charIndex = 0;
let errors = 0;
let timeElapsed = 0;
let timer = null;
let isPlaying = false;
let xp = 0;
let isBossLevel = false;

// Unlock threshold
const BOSS_WPM_UNLOCK = 60;
const BOSS_ACCURACY_UNLOCK = 90;

function initGame() {
    isBossLevel = false;
    document.body.classList.remove('boss-mode');
    levelIndicator.innerText = "Level: Study Notes";
    getRandomText();
    resetStats();
    hiddenInput.value = "";
    hiddenInput.focus();
}

function initBossLevel() {
    isBossLevel = true;
    document.body.classList.add('boss-mode');
    bossOverlay.classList.add('hidden');
    levelIndicator.innerText = "Level: BOSS";
    currentText = bossText;
    renderText();
    resetStats();
    hiddenInput.value = "";
    hiddenInput.disabled = false;
    hiddenInput.focus();
}

function getRandomText() {
    const randomIndex = Math.floor(Math.random() * studyNotes.length);
    currentText = studyNotes[randomIndex];
    renderText();
}

function renderText() {
    textDisplay.innerHTML = "";
    characters = currentText.split('').map(char => {
        const span = document.createElement('span');
        span.innerText = char;
        textDisplay.appendChild(span);
        return span;
    });
    if (characters.length > 0) {
        characters[0].classList.add('active');
    }
}

function resetStats() {
    charIndex = 0;
    errors = 0;
    timeElapsed = 0;
    isPlaying = false;
    clearInterval(timer);
    wpmDisplay.innerText = "0";
    accuracyDisplay.innerText = "100";
    
    // Enable input if it was disabled
    hiddenInput.disabled = false;
}

function startTimer() {
    if (!isPlaying) {
        isPlaying = true;
        timer = setInterval(() => {
            timeElapsed++;
            // Don't update WPM immediately, otherwise it spikes high or div-by-zero
            if (timeElapsed > 0) {
                updateCurrentStats();
            }
        }, 1000);
    }
}

function updateCurrentStats() {
    if (timeElapsed === 0) return;
    
    let wordsTyped = charIndex / 5;
    let minutes = timeElapsed / 60;
    let wpm = Math.round(wordsTyped / minutes);
    if (wpm < 0 || !wpm || wpm === Infinity) wpm = 0;
    wpmDisplay.innerText = wpm;

    let accuracy = charIndex > 0 ? Math.round(((charIndex - errors) / charIndex) * 100) : 100;
    if (accuracy < 0) accuracy = 0;
    accuracyDisplay.innerText = accuracy;
}

function finishGame() {
    clearInterval(timer);
    isPlaying = false;
    hiddenInput.disabled = true;
    
    let wordsTyped = currentText.length / 5;
    let minutes = timeElapsed / 60;
    let finalWpm = Math.round(wordsTyped / minutes);
    if (finalWpm < 0 || !finalWpm || finalWpm === Infinity) finalWpm = 0;
    
    let finalAccuracy = Math.round(((currentText.length - errors) / currentText.length) * 100);
    if (finalAccuracy < 0) finalAccuracy = 0;
    
    wpmDisplay.innerText = finalWpm;
    accuracyDisplay.innerText = finalAccuracy;
    
    // Calculate XP
    let gainedXp = Math.round(finalWpm * (finalAccuracy / 100)) * (isBossLevel ? 3 : 1);
    xp += gainedXp > 0 ? gainedXp : 0;
    xpDisplay.innerText = xp;

    if (!isBossLevel && finalWpm >= BOSS_WPM_UNLOCK && finalAccuracy >= BOSS_ACCURACY_UNLOCK) {
        setTimeout(() => {
            bossOverlay.classList.remove('hidden');
        }, 1000);
    } else {
        setTimeout(() => {
            initGame();
        }, 3000);
    }
}

document.addEventListener('keydown', (e) => {
    // Focus input to be safe
    if(document.activeElement !== hiddenInput && e.key.length === 1) {
        hiddenInput.focus();
    }
});

hiddenInput.addEventListener('input', (e) => {
    if (hiddenInput.disabled || charIndex >= characters.length) return;

    if (!isPlaying) {
        startTimer();
    }

    const typedValue = hiddenInput.value;
    const typedChar = typedValue[typedValue.length - 1];
    
    // Handle backspace or changes gracefully by just comparing all typed up to charIndex+1 vs the actual text
    // The simplest way is to manually compare current index
    const correctChar = characters[charIndex].innerText;
    
    if (e.inputType === 'deleteContentBackward') {
        if (charIndex > 0) {
            characters[charIndex].classList.remove('active');
            charIndex--;
            if (characters[charIndex].classList.contains('incorrect')) {
                errors--;
            }
            characters[charIndex].className = 'active';
        }
        return;
    }

    if (typedChar === correctChar) {
        characters[charIndex].className = 'correct';
    } else {
        characters[charIndex].className = 'incorrect';
        errors++;
    }
    
    charIndex++;
    
    if (charIndex < characters.length) {
        characters[charIndex].classList.add('active');
    } else {
        finishGame();
    }
});

textDisplay.addEventListener('click', () => {
    hiddenInput.focus();
});

restartBtn.addEventListener('click', initGame);
startBossBtn.addEventListener('click', initBossLevel);

// Initialize
initGame();
