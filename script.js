const sampleQuestions = [
  { question: "What is the largest planet in our solar system?", choices: ["Earth", "Jupiter", "Mars", "Venus"], answer: 1 },
  { question: "What is 9 × 7?", choices: ["56", "63", "72", "49"], answer: 1 },
  { question: "Which gas do plants absorb from the air?", choices: ["Oxygen", "Nitrogen", "Carbon dioxide", "Hydrogen"], answer: 2 },
  { question: "What is the capital of Japan?", choices: ["Seoul", "Beijing", "Tokyo", "Bangkok"], answer: 2 },
  { question: "How many sides does a hexagon have?", choices: ["Five", "Six", "Seven", "Eight"], answer: 1 },
  { question: "Which ocean is the largest?", choices: ["Atlantic", "Indian", "Arctic", "Pacific"], answer: 3 },
  { question: "What is H₂O commonly called?", choices: ["Salt", "Water", "Oxygen", "Sugar"], answer: 1 },
  { question: "Which planet is known as the Red Planet?", choices: ["Mars", "Mercury", "Neptune", "Saturn"], answer: 0 },
  { question: "How many minutes are in one hour?", choices: ["50", "100", "60", "30"], answer: 2 },
  { question: "Which animal is a mammal?", choices: ["Shark", "Frog", "Dolphin", "Trout"], answer: 2 },
  { question: "What is the freezing point of water in Celsius?", choices: ["0°", "10°", "32°", "100°"], answer: 0 },
  { question: "Which continent is Egypt in?", choices: ["Asia", "Africa", "Europe", "South America"], answer: 1 },
  { question: "What is the opposite of a synonym?", choices: ["Adjective", "Antonym", "Noun", "Verb"], answer: 1 },
  { question: "How many colors are in a rainbow?", choices: ["Five", "Six", "Seven", "Eight"], answer: 2 },
  { question: "Which instrument has black and white keys?", choices: ["Flute", "Piano", "Drum", "Violin"], answer: 1 },
  { question: "What is the main source of Earth's energy?", choices: ["The Moon", "The Sun", "Wind", "The ocean"], answer: 1 },
  { question: "Which shape has three sides?", choices: ["Square", "Circle", "Triangle", "Pentagon"], answer: 2 },
  { question: "What is the past tense of 'go'?", choices: ["Goed", "Gone", "Went", "Going"], answer: 2 },
  { question: "Which part of a plant takes in water?", choices: ["Flower", "Leaf", "Stem", "Root"], answer: 3 },
  { question: "How many days are in a leap year?", choices: ["364", "365", "366", "367"], answer: 2 }
];

const storageKeys = { questions: "quizQuestions", points: "quizPoints", powerUps: "quizPowerUps", history: "quizMatchHistory" };
let questions = loadQuestions();
let totalPoints = readNumber(storageKeys.points);
let matchHistory = readList(storageKeys.history);
let quizQuestions = [];
let quizIndex = 0;
let quizScore = 0;
let quizAnswers = [];
let quizStreak = 0;
let questionTimer = 30;
let timerHandle;
let questionLocked = false;
let ownedPowerUps = loadPowerUps();
let sessionPowerUps = {};
let freezeSeconds = 0;
let doubleSeconds = 0;

// Reads saved questions or starts with the sample set.
function loadQuestions() {
  try {
    const savedQuestions = JSON.parse(localStorage.getItem(storageKeys.questions));
    return Array.isArray(savedQuestions) && savedQuestions.length ? savedQuestions : [...sampleQuestions];
  } catch {
    return [...sampleQuestions];
  }
}

// Reads a saved number and uses zero if it is missing.
function readNumber(key) {
  const value = Number(localStorage.getItem(key));
  return Number.isFinite(value) && value >= 0 ? value : 0;
}

// Reads a saved list and uses an empty list if needed.
function readList(key) {
  try {
    const value = JSON.parse(localStorage.getItem(key));
    return Array.isArray(value) ? value : [];
  } catch {
    return [];
  }
}

// Reads owned power-ups and safely fills missing item counts.
function loadPowerUps() {
  try {
    const saved = JSON.parse(localStorage.getItem(storageKeys.powerUps)) || {};
    return { fifty: Number(saved.fifty) || 0, freeze: Number(saved.freeze) || 0, double: Number(saved.double) || 0 };
  } catch {
    return { fifty: 0, freeze: 0, double: 0 };
  }
}

// Saves power-up ownership in this browser.
function savePowerUps() {
  localStorage.setItem(storageKeys.powerUps, JSON.stringify(ownedPowerUps));
}

// Displays owned power-up counts and shop affordability.
function renderShop() {
  ["fifty", "freeze", "double"].forEach((name) => {
    document.querySelector(`#owned-${name}`).textContent = `Owned: ${ownedPowerUps[name]}`;
    const cost = { fifty: 1200, freeze: 1500, double: 2000 }[name];
    const button = document.querySelector(`[data-power="${name}"]`);
    button.disabled = totalPoints < cost;
    button.textContent = ownedPowerUps[name] ? `Buy (${cost.toLocaleString()} pts)` : `${cost.toLocaleString()} pts`;
  });
}

// Buys an item when the player has enough points.
function buyPowerUp(event) {
  const name = event.target.dataset.power;
  const cost = { fifty: 1200, freeze: 1500, double: 2000 }[name];
  if (!name || totalPoints < cost) {
    document.querySelector("#shop-message").textContent = "You need more points for that power-up.";
    return;
  }
  totalPoints -= cost;
  ownedPowerUps[name] += 1;
  localStorage.setItem(storageKeys.points, String(totalPoints));
  savePowerUps();
  document.querySelector("#total-points").textContent = totalPoints.toLocaleString();
  document.querySelector("#shop-message").textContent = "Power-up purchased and saved.";
  renderShop();
}

// Enables only the power-ups available for this quiz.
function renderQuizPowerUps() {
  document.querySelectorAll("[data-use-power]").forEach((button) => {
    const name = button.dataset.usePower;
    button.disabled = !ownedPowerUps[name] || sessionPowerUps[name] || questionLocked;
    button.classList.toggle("power-active", name === "double" && doubleSeconds > 0);
  });
}

// Uses one available power-up during the current quiz.
function usePowerUp(event) {
  const name = event.target.dataset.usePower;
  if (!name || !ownedPowerUps[name] || sessionPowerUps[name] || questionLocked) return;
  sessionPowerUps[name] = true;
  ownedPowerUps[name] -= 1;
  savePowerUps();
  if (name === "fifty") removeWrongAnswers();
  if (name === "freeze") freezeSeconds = 10;
  if (name === "double") doubleSeconds = 10;
  document.querySelector("#quiz-message").textContent = `${event.target.textContent.trim()} activated.`;
  renderQuizPowerUps();
  renderShop();
}

// Hides two wrong answers while leaving the right answer visible.
function removeWrongAnswers() {
  const answer = Number(quizQuestions[quizIndex].answer);
  const wrongButtons = [...document.querySelectorAll(".answer-button")].filter((button, index) => index !== answer && !button.hidden);
  wrongButtons.sort(() => Math.random() - 0.5).slice(0, 2).forEach((button) => { button.hidden = true; });
}

// Saves questions in this browser.
function saveQuestions() {
  localStorage.setItem(storageKeys.questions, JSON.stringify(questions));
}

// Shows the current question bank.
function renderQuestions() {
  const list = document.querySelector("#question-list");
  document.querySelector("#question-count").textContent = `${questions.length} questions`;
  list.innerHTML = "";
  if (!questions.length) {
    list.innerHTML = '<p class="empty-state">No questions yet. Add one with the form.</p>';
    return;
  }
  questions.forEach((item, index) => {
    const card = document.createElement("article");
    card.className = "question-card";
    card.innerHTML = `<div><strong>${escapeText(item.question)}</strong><small>Question ${index + 1} · ${item.choices.length} answer choices</small></div><button class="delete-button" type="button" data-delete="${index}" aria-label="Delete question ${index + 1}">Delete</button>`;
    list.append(card);
  });
}

// Shows the saved match history or an empty message.
function renderHistory() {
  const list = document.querySelector("#history-list");
  if (!matchHistory.length) {
    list.innerHTML = '<p class="empty-state">Your match placements will show here.</p>';
    return;
  }
  list.innerHTML = matchHistory.map((match, index) => `<div class="history-item"><span>Match ${index + 1}</span><strong>${escapeText(match.placement || "Placement saved")}</strong></div>`).join("");
}

// Adds a custom question after checking every field.
function addQuestion(event) {
  event.preventDefault();
  const message = document.querySelector("#form-message");
  const question = document.querySelector("#question-text").value.trim();
  const choices = ["#choice-a", "#choice-b", "#choice-c", "#choice-d"].map((selector) => document.querySelector(selector).value.trim());
  const answer = document.querySelector("#correct-answer").value;
  if (!question || choices.some((choice) => !choice) || answer === "") {
    message.textContent = "Fill in the question, all four choices, and the correct answer.";
    return;
  }
  questions.push({ question, choices, answer: Number(answer) });
  saveQuestions();
  renderQuestions();
  event.target.reset();
  message.textContent = "Question added to your bank.";
}

// Removes the selected question from the bank.
function deleteQuestion(event) {
  const index = event.target.dataset.delete;
  if (index === undefined) return;
  questions.splice(Number(index), 1);
  saveQuestions();
  renderQuestions();
}

// Escapes text before showing it as markup.
function escapeText(value) {
  const element = document.createElement("span");
  element.textContent = String(value);
  return element.innerHTML;
}

// Initializes the home page and its controls.
function initializeHome() {
  document.querySelector("#total-points").textContent = totalPoints.toLocaleString();
  renderQuestions();
  renderHistory();
  document.querySelector("#question-form").addEventListener("submit", addQuestion);
  document.querySelector("#question-list").addEventListener("click", deleteQuestion);
  document.querySelector("#start-quiz").addEventListener("click", startQuiz);
  document.querySelector("#quit-quiz").addEventListener("click", showHome);
  document.querySelector("#review-answers").addEventListener("click", toggleReview);
  document.querySelector("#quit-results").addEventListener("click", showHome);
  document.querySelector("#rematch").addEventListener("click", rematchQuiz);
  document.querySelector(".shop-items").addEventListener("click", buyPowerUp);
  document.querySelector("#quiz-power-ups").addEventListener("click", usePowerUp);
  window.addEventListener("storage", updateSavedDashboard);
  renderShop();
}

// Starts a quiz with up to twenty shuffled questions.
function startQuiz() {
  if (!questions.length) {
    document.querySelector("#start-message").textContent = "Add at least one question before starting.";
    return;
  }
  quizQuestions = [...questions].sort(() => Math.random() - 0.5).slice(0, 20);
  quizIndex = 0;
  quizScore = 0;
  quizAnswers = [];
  quizStreak = 0;
  sessionPowerUps = {};
  freezeSeconds = 0;
  doubleSeconds = 0;
  document.querySelector("#home").hidden = true;
  document.querySelector("#quiz-screen").hidden = false;
  showQuizQuestion();
}

// Hides results and review before starting a fresh quiz.
function rematchQuiz() {
  document.querySelector("#results-screen").hidden = true;
  document.querySelector("#review-panel").hidden = true;
  startQuiz();
}

// Displays the current question and starts its countdown.
function showQuizQuestion() {
  clearInterval(timerHandle);
  if (quizIndex >= quizQuestions.length) return finishQuiz();
  const item = quizQuestions[quizIndex];
  questionLocked = false;
  questionTimer = 30;
  document.querySelector("#question-progress").textContent = `Question ${quizIndex + 1} of ${quizQuestions.length}`;
  document.querySelector("#quiz-progress").style.width = `${(quizIndex / quizQuestions.length) * 100}%`;
  document.querySelector("#quiz-question").textContent = item.question;
  document.querySelector("#quiz-timer").textContent = questionTimer;
  document.querySelector("#question-points").textContent = "0";
  document.querySelector("#quiz-streak").textContent = quizStreak;
  document.querySelector("#session-points").textContent = quizScore;
  document.querySelector("#quiz-message").textContent = "Choose the best answer.";
  renderAnswerButtons(item);
  renderQuizPowerUps();
  timerHandle = setInterval(updateQuizTimer, 1000);
}

// Creates four colored answer buttons for the current question.
function renderAnswerButtons(item) {
  const grid = document.querySelector("#answer-grid");
  grid.innerHTML = "";
  item.choices.forEach((choice, index) => {
    const button = document.createElement("button");
    button.className = `answer-button answer-${index}`;
    button.type = "button";
    button.innerHTML = `<span>${"ABCD"[index]}</span><strong>${escapeText(choice)}</strong>`;
    button.addEventListener("click", () => answerQuestion(index));
    grid.append(button);
  });
}

// Counts down once each second and handles a timeout.
function updateQuizTimer() {
  if (freezeSeconds > 0) {
    freezeSeconds -= 1;
    document.querySelector("#quiz-timer").textContent = `❄ ${questionTimer}`;
    if (freezeSeconds === 0) document.querySelector("#quiz-timer").textContent = questionTimer;
    return;
  }
  if (doubleSeconds > 0) doubleSeconds -= 1;
  renderQuizPowerUps();
  questionTimer -= 1;
  document.querySelector("#quiz-timer").textContent = questionTimer;
  if (questionTimer <= 0) answerQuestion(-1);
}

// Scores an answer and advances after a short feedback pause.
function answerQuestion(selectedIndex) {
  if (questionLocked) return;
  questionLocked = true;
  clearInterval(timerHandle);
  const item = quizQuestions[quizIndex];
  const correct = selectedIndex === Number(item.answer);
  quizAnswers.push({ ...item, selected: selectedIndex, correct });
  const doubled = correct && doubleSeconds > 0;
  let points = correct ? (quizStreak > 0 ? 120 : pointsForTime(questionTimer)) : 0;
  if (doubled) points *= 2;
  doubleSeconds = 0;
  quizStreak = correct ? quizStreak + 1 : 0;
  quizScore += points;
  document.querySelector("#question-points").textContent = points;
  document.querySelector("#quiz-streak").textContent = quizStreak;
  document.querySelector("#session-points").textContent = quizScore;
  document.querySelector("#quiz-message").textContent = correct ? `Correct! You earned ${points} points${doubled ? " (2x bonus)" : ""}.` : selectedIndex < 0 ? "Time is up. No points this time." : "Not quite. No points this time.";
  renderQuizPowerUps();
  document.querySelectorAll(".answer-button").forEach((button, index) => {
    button.disabled = true;
    if (index === Number(item.answer)) button.classList.add("answer-correct");
    if (index === selectedIndex && !correct) button.classList.add("answer-wrong");
  });
  window.setTimeout(() => { quizIndex += 1; showQuizQuestion(); }, 1200);
}

// Returns the speed points for a correct answer.
function pointsForTime(secondsLeft) {
  if (secondsLeft >= 21) return 100;
  if (secondsLeft >= 11) return 75;
  if (secondsLeft >= 6) return 50;
  if (secondsLeft >= 1) return 25;
  return 0;
}

// Saves the finished quiz and displays its leaderboard.
function finishQuiz() {
  clearInterval(timerHandle);
  totalPoints += quizScore;
  localStorage.setItem(storageKeys.points, String(totalPoints));
  document.querySelector("#total-points").textContent = totalPoints.toLocaleString();
  renderShop();
  renderResults();
}

// Creates a ranked leaderboard and saves the player's placement.
function renderResults() {
  const bots = [{ name: "Nova", score: 850 }, { name: "Pixel", score: 620 }, { name: "Comet", score: 410 }, { name: "Buddy", score: 180 }];
  const players = [...bots, { name: "You", score: quizScore, player: true }].sort((first, second) => second.score - first.score);
  const place = players.findIndex((player) => player.player) + 1;
  const placement = `${place}${place === 1 ? "st" : place === 2 ? "nd" : place === 3 ? "rd" : "th"}`;
  matchHistory.unshift({ placement, score: quizScore, date: new Date().toLocaleDateString() });
  localStorage.setItem(storageKeys.history, JSON.stringify(matchHistory));
  document.querySelector("#result-summary").textContent = `You scored ${quizScore} points and placed ${placement}.`;
  document.querySelector("#leaderboard").innerHTML = players.map((player, index) => `<div class="leader-row ${index < 3 ? `leader-place-${index + 1}` : ""} ${player.player ? "leader-you" : ""}"><span>${index + 1}</span><strong>${player.name}</strong><b>${player.score.toLocaleString()} pts</b></div>`).join("");
  document.querySelector("#review-list").innerHTML = quizAnswers.map((answer, index) => `<article class="review-question"><h3>${index + 1}. ${escapeText(answer.question)}</h3>${answer.choices.map((choice, option) => `<div class="review-choice ${option === Number(answer.answer) ? "review-correct" : ""} ${option === answer.selected && !answer.correct ? "review-wrong" : ""}">${"ABCD"[option]}. ${escapeText(choice)}${option === Number(answer.answer) ? " · Correct" : ""}${option === answer.selected && !answer.correct ? " · Your answer" : ""}</div>`).join("")}</article>`).join("");
  document.querySelector("#home").hidden = true;
  document.querySelector("#quiz-screen").hidden = true;
  document.querySelector("#results-screen").hidden = false;
  document.querySelector("#review-panel").hidden = true;
  renderHistory();
}

// Opens or closes the answers and color-coded review.
function toggleReview() {
  const panel = document.querySelector("#review-panel");
  panel.hidden = !panel.hidden;
  document.querySelector("#review-answers").textContent = panel.hidden ? "Review All Questions" : "Hide Review";
}

// Returns from the quiz screen to the home page.
function showHome() {
  clearInterval(timerHandle);
  document.querySelector("#results-screen").hidden = true;
  document.querySelector("#quiz-screen").hidden = true;
  document.querySelector("#home").hidden = false;
}

// Refreshes dashboard data when another page changes saved values.
function updateSavedDashboard(event) {
  if (event.key === storageKeys.points) {
    totalPoints = readNumber(storageKeys.points);
    document.querySelector("#total-points").textContent = totalPoints.toLocaleString();
  }
  if (event.key === storageKeys.history) {
    matchHistory = readList(storageKeys.history);
    renderHistory();
  }
  if (event.key === storageKeys.powerUps) {
    ownedPowerUps = loadPowerUps();
    renderShop();
  }
}

initializeHome();
