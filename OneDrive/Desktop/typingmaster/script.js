// ===== DOM =====
const wordsContainer = document.getElementById("words");
const newGameBtn = document.getElementById("newGame");
const difficultySelect = document.getElementById("difficulty");
const timerSelect = document.getElementById("timer");
const stats = document.getElementById("stats");
const highScoreEl = document.getElementById("highScore");
const mistakesEl = document.getElementById("mistakes");

// ===== STATE =====
let currentWordIndex = 0;
let currentLetterIndex = 0;
let correctChars = 0;
let totalTypedChars = 0;
let startTime = null;
let timeLeft = 0;
let timerInterval = null;
let gameActive = false;
let mistakeMap = {};

// ===== SENTENCES =====
const sentences = {
    easy: [
        "practice makes progress",
        "typing builds confidence",
        "learn every single day"
    ],
    medium: [
        "Typing fast requires patience and focus.",
        "Accuracy matters more than speed."
    ],
    hard: [
        "Mistakes are not failures; they reveal patterns that guide improvement.",
        "Every skilled developer once struggled, but persistence changed everything."
    ]
};

// ===== HELPERS =====
function generateText(level) {
    return Array.from({ length: 20 }, () =>
        sentences[level][Math.floor(Math.random() * sentences[level].length)]
    ).join(" ").split(" ");
}

function formatWord(word) {
    return `<div class="word">${
        word.split("").map(c => `<span class="letter">${c}</span>`).join("")
    }</div>`;
}

function placeCursor() {
    document.querySelectorAll(".cursor").forEach(c => c.remove());
    const word = document.querySelectorAll(".word")[currentWordIndex];
    if (!word) return;

    const letter = word.children[currentLetterIndex];
    const cursor = document.createElement("span");
    cursor.className = "cursor";
    letter ? letter.before(cursor) : word.appendChild(cursor);
}

// ===== STATS =====
function updateStats() {
    if (!startTime) return;

    const minutes = (Date.now() - startTime) / 60000;
    const wpm = Math.round((correctChars / 5) / minutes) || 0;
    const accuracy = totalTypedChars
        ? Math.round((correctChars / totalTypedChars) * 100)
        : 100;

    stats.innerHTML = `
        <div>WPM: ${wpm}</div>
        <div>Accuracy: ${accuracy}%</div>
        <div>Time: ${timeLeft}s</div>
    `;
}

function updateHighScore(wpm) {
    const key = `highscore_${difficultySelect.value}_${timerSelect.value}`;
    const best = Math.max(Number(localStorage.getItem(key) || 0), wpm);
    localStorage.setItem(key, best);
    highScoreEl.innerText = `High Score: ${best} WPM`;
}

function showMistakes() {
    mistakesEl.innerHTML = "";
    Object.entries(mistakeMap)
        .sort((a, b) => b[1] - a[1])
        .forEach(([char, count]) => {
            mistakesEl.innerHTML += `<span>${char}: ${count}</span>`;
        });
}

// ===== TIMER =====
function startTimer() {
    timeLeft = +timerSelect.value;
    timerInterval = setInterval(() => {
        timeLeft--;
        updateStats();
        if (timeLeft <= 0) endGame();
    }, 1000);
}

function endGame() {
    clearInterval(timerInterval);
    gameActive = false;

    const minutes = (Date.now() - startTime) / 60000;
    const wpm = Math.round((correctChars / 5) / minutes) || 0;

    updateHighScore(wpm);
    showMistakes();
}

// ===== NEW GAME =====
function newGame() {
    clearInterval(timerInterval);

    wordsContainer.innerHTML = "";
    mistakeMap = {};
    currentWordIndex = 0;
    currentLetterIndex = 0;
    correctChars = 0;
    totalTypedChars = 0;
    startTime = Date.now();
    gameActive = true;

    generateText(difficultySelect.value).forEach(word => {
        wordsContainer.innerHTML += formatWord(word);
    });

    placeCursor();
    startTimer();
    updateStats();
}

document.addEventListener("keydown", e => {
    if (!gameActive) return;
    if (e.key.length > 1 && e.key !== "Backspace") return;

    const word = document.querySelectorAll(".word")[currentWordIndex];
    if (!word) return;

    const letters = word.children;

    if (e.key === "Backspace") {
        if (currentLetterIndex > 0) {
            currentLetterIndex--;
            const l = letters[currentLetterIndex];
            if (l.classList.contains("correct")) correctChars--;
            l.classList.remove("correct", "incorrect");
            totalTypedChars--;
            placeCursor();
            updateStats();
        }
        return;
    }

    if (e.key === " ") {
        currentWordIndex++;
        currentLetterIndex = 0;
        placeCursor();
        updateStats();
        return;
    }

    const letter = letters[currentLetterIndex];
    if (!letter) return;

    totalTypedChars++;

    if (e.key === letter.innerText) {
        letter.classList.add("correct");
        correctChars++;
    } else {
        letter.classList.add("incorrect"); 
        mistakeMap[letter.innerText] =
            (mistakeMap[letter.innerText] || 0) + 1;
    }

    currentLetterIndex++;
    placeCursor();
    updateStats();
});

// ===== EVENTS =====
newGameBtn.onclick = newGame;
difficultySelect.onchange = newGame;
timerSelect.onchange = newGame;

// START
newGame();
