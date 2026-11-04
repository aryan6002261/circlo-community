/**
 * Circlo Social Quests & Minigames Arcade
 * Makes Circlo stand out with interactive gamification, reflex games, and cyber riddles
 */

// User Quest & XP State
const QUESTS_KEY = "circlo_quests_state";
let userQuests = {
  xp: 120,
  level: 1,
  completedToday: {
    chat: false,
    mediaPost: false,
    aiChat: false,
    instantStatus: false,
    minigame: false
  }
};

// Initialize Quests from LocalStorage
function initQuests() {
  const saved = localStorage.getItem(QUESTS_KEY);
  if (saved) {
    try {
      userQuests = JSON.parse(saved);
    } catch (e) {
      console.warn("Could not parse saved quests:", e);
    }
  }
  updateQuestUI();
}

function saveQuests() {
  localStorage.setItem(QUESTS_KEY, JSON.stringify(userQuests));
  updateQuestUI();
}

function completeQuest(questKey, xpReward = 50, questTitle = "Quest Complete!") {
  if (userQuests.completedToday[questKey]) return; // Already completed today

  userQuests.completedToday[questKey] = true;
  userQuests.xp += xpReward;

  // Level calculation: 200 XP per level
  const prevLevel = userQuests.level;
  userQuests.level = Math.floor(userQuests.xp / 200) + 1;

  saveQuests();

  if (window.showToast) {
    showToast(`🎉 Quest Complete: +${xpReward} XP!`, "success");
    if (userQuests.level > prevLevel) {
      setTimeout(() => {
        showToast(`⭐ LEVEL UP! You reached Level ${userQuests.level}!`, "warning");
      }, 800);
    }
  }
}

function updateQuestUI() {
  const xpEl = document.getElementById("user-xp-badge");
  const levelEl = document.getElementById("user-level-badge");
  const progressBar = document.getElementById("quest-progress-bar");

  if (xpEl) xpEl.textContent = `${userQuests.xp} XP`;
  if (levelEl) levelEl.textContent = `Lvl ${userQuests.level}`;

  if (progressBar) {
    const currentLevelXp = userQuests.xp % 200;
    const percent = Math.min(100, Math.round((currentLevelXp / 200) * 100));
    progressBar.style.width = `${percent}%`;
    progressBar.setAttribute("aria-valuenow", percent);
  }

  // Update checkmarks in quest list
  const quests = ["chat", "mediaPost", "aiChat", "instantStatus", "minigame"];
  quests.forEach(q => {
    const checkEl = document.getElementById(`quest-check-${q}`);
    if (checkEl) {
      if (userQuests.completedToday[q]) {
        checkEl.className = "bi bi-check-circle-fill text-success fs-5";
      } else {
        checkEl.className = "bi bi-circle text-muted fs-5";
      }
    }
  });
}

// -------------------------------------------------------------
// 1. Minigame: Cyber Riddle (Wordle-Style 5-Letter Mystery)
// -------------------------------------------------------------
const RIDDLES = [
  { word: "ORBIT", clue: "A repeating cosmic path around a star or planet." },
  { word: "CYBER", clue: "Relating to digital technology, computers, and virtual worlds." },
  { word: "SPARK", clue: "A fiery glow that ignites a new idea or wildfire." },
  { word: "NEURA", clue: "Pertaining to nerve networks and thinking synthetic brains." },
  { word: "PULSE", clue: "A rhythmic beat of digital frequency or life." },
  { word: "CLOUDS", clue: "Where distributed servers and raindrops float." }
];

let currentRiddle = RIDDLES[0];
let riddleAttempts = 0;
const MAX_ATTEMPTS = 5;

function initRiddleGame() {
  currentRiddle = RIDDLES[Math.floor(Math.random() * RIDDLES.length)];
  riddleAttempts = 0;

  const clueEl = document.getElementById("riddle-clue-text");
  const container = document.getElementById("riddle-board-container");
  const resultMsg = document.getElementById("riddle-result-msg");
  const input = document.getElementById("riddle-input");

  if (clueEl) clueEl.textContent = `Hint: "${currentRiddle.clue}" (${currentRiddle.word.length} letters)`;
  if (resultMsg) resultMsg.innerHTML = "";
  if (input) {
    input.value = "";
    input.maxLength = currentRiddle.word.length;
    input.disabled = false;
  }

  if (container) {
    container.innerHTML = "";
    for (let r = 0; r < MAX_ATTEMPTS; r++) {
      const row = document.createElement("div");
      row.className = "d-flex justify-content-center gap-2 mb-2";
      row.id = `riddle-row-${r}`;
      for (let c = 0; c < currentRiddle.word.length; c++) {
        const box = document.createElement("div");
        box.className = "riddle-box border rounded-3 fw-bold text-center d-flex align-items-center justify-content-center fs-4";
        box.style.width = "48px";
        box.style.height = "48px";
        box.id = `riddle-cell-${r}-${c}`;
        row.appendChild(box);
      }
      container.appendChild(row);
    }
  }
}

function submitRiddleGuess() {
  const input = document.getElementById("riddle-input");
  const resultMsg = document.getElementById("riddle-result-msg");
  if (!input) return;

  const guess = input.value.toUpperCase().trim();
  if (guess.length !== currentRiddle.word.length) {
    if (resultMsg) resultMsg.innerHTML = `<span class="text-danger small">Must be exactly ${currentRiddle.word.length} letters!</span>`;
    return;
  }

  const target = currentRiddle.word;
  for (let c = 0; c < target.length; c++) {
    const cell = document.getElementById(`riddle-cell-${riddleAttempts}-${c}`);
    if (!cell) continue;
    cell.textContent = guess[c];
    if (guess[c] === target[c]) {
      cell.classList.add("bg-success", "text-white", "border-success");
    } else if (target.includes(guess[c])) {
      cell.classList.add("bg-warning", "text-dark", "border-warning");
    } else {
      cell.classList.add("bg-secondary-subtle", "text-muted", "border-secondary");
    }
  }

  riddleAttempts++;
  input.value = "";

  if (guess === target) {
    if (resultMsg) resultMsg.innerHTML = `<span class="text-success fw-bold">🎉 Brilliantly Solved! +50 XP!</span>`;
    input.disabled = true;
    completeQuest("minigame", 50, "Cyber Riddle Master");
  } else if (riddleAttempts >= MAX_ATTEMPTS) {
    if (resultMsg) resultMsg.innerHTML = `<span class="text-danger">Out of attempts! The mystery word was <strong>${target}</strong>.</span>`;
    input.disabled = true;
  }
}

// -------------------------------------------------------------
// 2. Minigame: Orbit Reflex Challenge
// -------------------------------------------------------------
let reflexStartTime = 0;
let reflexTimerId = null;
let reflexState = "idle"; // idle, waiting, ready

function startReflexGame() {
  const box = document.getElementById("reflex-box");
  const label = document.getElementById("reflex-label");
  const score = document.getElementById("reflex-score");
  if (!box || !label) return;

  if (reflexState === "idle" || reflexState === "done") {
    reflexState = "waiting";
    box.style.backgroundColor = "#eab308"; // yellow waiting
    label.textContent = "Get ready... wait for GREEN!";
    if (score) score.textContent = "";

    const delay = Math.floor(Math.random() * 3000) + 1500;
    reflexTimerId = setTimeout(() => {
      reflexState = "ready";
      box.style.backgroundColor = "#22c55e"; // green click now!
      label.textContent = "⚡ CLICK NOW!";
      reflexStartTime = Date.now();
    }, delay);
  } else if (reflexState === "waiting") {
    clearTimeout(reflexTimerId);
    reflexState = "idle";
    box.style.backgroundColor = "#ef4444";
    label.textContent = "Too early! Click to try again.";
  } else if (reflexState === "ready") {
    const elapsed = Date.now() - reflexStartTime;
    reflexState = "done";
    box.style.backgroundColor = "#3b82f6";
    let rank = "🕹️ Casual Gamer";
    if (elapsed < 200) rank = "⚡ Godlike Quantum Reflex!";
    else if (elapsed < 280) rank = "🚀 Superhuman Cyber Reflex!";
    else if (elapsed < 380) rank = "✨ Fast & Agile!";

    label.textContent = `${elapsed} ms — ${rank}`;
    if (score) score.innerHTML = `<span class="badge bg-success px-3 py-2 fs-6">Score: ${elapsed} ms</span>`;
    completeQuest("minigame", 50, "Reflex Champion");
  }
}

// -------------------------------------------------------------
// 3. Minigame: AI Trivia Quiz
// -------------------------------------------------------------
const TRIVIA_QUESTIONS = [
  {
    q: "Who is widely considered the author of the first computer algorithm in history?",
    options: ["Alan Turing", "Ada Lovelace", "Charles Babbage", "Grace Hopper"],
    correct: 1
  },
  {
    q: "In what year was the first web browser (WorldWideWeb) created by Tim Berners-Lee?",
    options: ["1984", "1990", "1995", "2000"],
    correct: 1
  },
  {
    q: "What does the 'GPT' in ChatGPT stand for?",
    options: ["General Program Translation", "Generative Pre-trained Transformer", "Global Processing Token", "Graphical Parser Tensor"],
    correct: 1
  },
  {
    q: "What was the very first video game console ever released commercially?",
    options: ["Atari 2600", "Magnavox Odyssey", "Nintendo NES", "Coleco Telstar"],
    correct: 1
  }
];

let triviaIdx = 0;
let triviaScore = 0;

function initTriviaGame() {
  triviaIdx = 0;
  triviaScore = 0;
  renderTriviaQuestion();
}

function renderTriviaQuestion() {
  const container = document.getElementById("trivia-container");
  if (!container) return;

  if (triviaIdx >= TRIVIA_QUESTIONS.length) {
    container.innerHTML = `
      <div class="text-center py-4">
        <div class="display-3 mb-2">🏆</div>
        <h4 class="fw-bold">Trivia Complete!</h4>
        <p class="text-muted">You scored <strong>${triviaScore} / ${TRIVIA_QUESTIONS.length}</strong></p>
        <button class="btn btn-primary rounded-pill px-4" onclick="initTriviaGame()">Play Again</button>
      </div>
    `;
    completeQuest("minigame", 50, "Trivia Master");
    return;
  }

  const q = TRIVIA_QUESTIONS[triviaIdx];
  container.innerHTML = `
    <div class="mb-3">
      <span class="badge bg-primary-subtle text-primary rounded-pill mb-2">Question ${triviaIdx + 1} of ${TRIVIA_QUESTIONS.length}</span>
      <h5 class="fw-bold mb-3">${q.q}</h5>
      <div class="d-grid gap-2">
        ${q.options.map((opt, i) => `
          <button class="btn btn-outline-secondary text-start py-2 px-3 rounded-3" onclick="checkTriviaAnswer(${i})">
            ${String.fromCharCode(65 + i)}. ${opt}
          </button>
        `).join("")}
      </div>
    </div>
  `;
}

function checkTriviaAnswer(choiceIdx) {
  const q = TRIVIA_QUESTIONS[triviaIdx];
  if (choiceIdx === q.correct) {
    triviaScore++;
    if (window.showToast) showToast("Correct answer! ✨", "success");
  } else {
    if (window.showToast) showToast(`Incorrect! The right answer was: ${q.options[q.correct]}`, "danger");
  }
  triviaIdx++;
  setTimeout(renderTriviaQuestion, 500);
}

// Global exports
window.initQuests = initQuests;
window.completeQuest = completeQuest;
window.initRiddleGame = initRiddleGame;
window.submitRiddleGuess = submitRiddleGuess;
window.startReflexGame = startReflexGame;
window.initTriviaGame = initTriviaGame;
window.checkTriviaAnswer = checkTriviaAnswer;

