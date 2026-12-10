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
  document.querySelector("#start-quiz").addEventListener("click", () => {
    document.querySelector("#start-message").textContent = "Quiz gameplay is coming in Feature 2.";
  });
  window.addEventListener("storage", updateSavedDashboard);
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
}

initializeHome();
