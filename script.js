const storageKeys = { questions: "quizQuestions", points: "quizPoints", powerUps: "quizPowerUps", history: "quizMatchHistory", rooms: "quizRooms", character: "quizCharacter", matchCount: "quizMatchCount", accounts: "quizAccounts", session: "quizSignedInEmail", darkMode: "quizDarkMode" };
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
let rooms = readList(storageKeys.rooms);
let activeRoomCode = "";
let activePlayerName = localStorage.getItem("quizPlayerName") || "You";
let activePlayerId = sessionStorage.getItem("quizPlayerId") || "";
let quizMode = "solo";
let botScores = [];
let character = loadCharacter();
let showAllHistory = false;
let activeAccount = null;

// Returns the saved accounts or an empty list.
function loadAccounts() { return readList(storageKeys.accounts); }

// Switches between login and register screens.
function showAuthView(view) {
  ["login", "register"].forEach((name) => {
    const el = document.querySelector(`#${name}-view`);
    if (el) el.hidden = name !== view;
  });
}

// Registers an account after validating its details.
function registerAccount(event) {
  event.preventDefault();
  const name = document.querySelector("#register-name").value.trim();
  const email = document.querySelector("#register-email").value.trim().toLowerCase();
  const password = document.querySelector("#register-password").value;
  const confirm = document.querySelector("#register-confirm").value;
  const accounts = loadAccounts();
  const message = document.querySelector("#register-message");
  if (password !== confirm) { message.textContent = "Passwords do not match."; return; }
  if (accounts.some((account) => account.email === email)) { message.textContent = "An account with this email already exists."; return; }
  accounts.push({ name, email, password, phone: "", avatar: "profile.jpg" });
  localStorage.setItem(storageKeys.accounts, JSON.stringify(accounts));
  message.textContent = "Account created. Please log in.";
  document.querySelector("#login-message").textContent = "Account created. Please log in.";
  event.target.reset();
  showAuthView("login");
}

// Signs in a registered account.
function loginAccount(event) {
  event.preventDefault();
  const email = document.querySelector("#login-email").value.trim().toLowerCase();
  const password = document.querySelector("#login-password").value;
  const account = loadAccounts().find((item) => item.email === email && item.password === password);
  if (!account) { document.querySelector("#login-message").textContent = "Email or password is incorrect."; return; }
  localStorage.setItem(storageKeys.session, email);
  activeAccount = account;
  openApp();
}

// Opens the app using the signed-in account.
function openApp() {
  document.querySelector("#auth-screen").hidden = true;
  document.querySelector("#home").hidden = false;
  document.querySelector("#profile-open").hidden = false;
  activePlayerName = activeAccount.name;
  document.querySelector("#player-name").value = activeAccount.name;
  updateProfileAvatars();
  localStorage.setItem("quizPlayerName", activeAccount.name);
  document.querySelector(".bottom-tabs").hidden = false;
}

// Shows only the selected section and updates the tab highlight.
function selectHomeTab(tabName) {
  const sections = ["character-creator", "rooms", "question-bank", "lessons", "power-up-shop"];
  document.querySelector("[data-home-section]").hidden = false;
  sections.forEach((id) => {
    const section = document.getElementById(id);
    if (section) section.hidden = id !== tabName;
  });
  document.querySelectorAll("[data-tab]").forEach((button) => {
    const active = button.dataset.tab === tabName && button.matches(".tab-button, .top-nav a");
    button.classList.toggle("active", active);
    if (button.matches("a")) active ? button.setAttribute("aria-current", "page") : button.removeAttribute("aria-current");
  });
  document.querySelector("#home").scrollIntoView({ behavior: "smooth", block: "start" });
}

// Opens the Lessons view from the Hero button.
function openLessons() {
  document.querySelector("[data-home-section]").hidden = true;
  document.querySelectorAll("#home > .section").forEach((section) => { section.hidden = true; });
  document.querySelector("#lessons").hidden = false;
  document.querySelector(".bottom-tabs").hidden = true;
  document.querySelector("#home").scrollIntoView({ behavior: "smooth", block: "start" });
}

// Returns from Lessons to the regular Home view.
function closeLessons() {
  selectHomeTab("character-creator");
  document.querySelector(".bottom-tabs").hidden = false;
}

// Opens registration again from the signed-in app.
function returnToRegister() {
  clearInterval(timerHandle);
  document.querySelector("#profile-modal").hidden = true;
  document.querySelector("#home").hidden = true;
  document.querySelector("#quiz-screen").hidden = true;
  document.querySelector("#results-screen").hidden = true;
  document.querySelector("#profile-open").hidden = true;
  document.querySelector("#auth-screen").hidden = false;
  document.querySelector("#register-form").reset();
  showAuthView("register");
}

// Shows the current account profile and avatar.
function openProfile() {
  document.querySelector("#profile-name").value = activeAccount.name;
  document.querySelector("#profile-email").value = activeAccount.email;
  document.querySelector("#profile-phone").value = activeAccount.phone || "";
  document.querySelector("#profile-photo-preview").src = activeAccount.avatar || "profile.jpg";
  document.querySelector("#dark-mode-toggle").checked = localStorage.getItem(storageKeys.darkMode) === "true";
  document.querySelector("#profile-modal").hidden = false;
}

// Saves editable account profile settings.
function saveProfile(event) {
  event.preventDefault();
  const accounts = loadAccounts();
  const email = document.querySelector("#profile-email").value.trim().toLowerCase();
  if (accounts.some((item) => item.email === email && item.email !== activeAccount.email)) { document.querySelector("#profile-message").textContent = "That email is already registered."; return; }
  activeAccount.name = document.querySelector("#profile-name").value.trim();
  activeAccount.phone = document.querySelector("#profile-phone").value.trim();
  activeAccount.avatar = document.querySelector("#profile-photo-preview").src;
  accounts[accounts.findIndex((item) => item.email === activeAccount.email)] = { ...activeAccount, email };
  activeAccount.email = email;
  localStorage.setItem(storageKeys.accounts, JSON.stringify(accounts));
  localStorage.setItem(storageKeys.session, email);
  localStorage.setItem("quizPlayerName", activeAccount.name);
  document.querySelector("#profile-message").textContent = "Profile saved.";
  document.querySelector("#player-name").value = activeAccount.name;
  updateProfileAvatars();
}

// Shows the saved photo in the header and profile card.
function updateProfileAvatars() {
  const photo = activeAccount.avatar || "profile.jpg";
  document.querySelector("#header-avatar").src = photo;
  document.querySelector("#profile-photo-preview").src = photo;
}

// Previews a selected photo before the profile is saved.
function previewProfilePhoto(event) {
  const file = event.target.files[0];
  if (!file) return;
  if (!file.type.startsWith("image/")) {
    document.querySelector("#profile-message").textContent = "Choose an image file.";
    event.target.value = "";
    return;
  }
  const reader = new FileReader();
  reader.addEventListener("load", () => {
    document.querySelector("#profile-photo-preview").src = reader.result;
    document.querySelector("#profile-message").textContent = "Photo preview ready. Save profile to keep it.";
  });
  reader.readAsDataURL(file);
}

// Applies the saved pure black dark mode setting.
function toggleDarkMode(event) {
  localStorage.setItem(storageKeys.darkMode, String(event.target.checked));
  document.body.classList.toggle("dark-mode", event.target.checked);
}

// Signs out after the custom confirmation is accepted.
function logout() {
  clearInterval(timerHandle);
  localStorage.removeItem(storageKeys.session);
  document.querySelector("#logout-modal").hidden = true;
  document.querySelector("#profile-modal").hidden = true;
  document.querySelector("#profile-open").hidden = true;
  document.querySelector("#home").hidden = true;
  document.querySelector("#quiz-screen").hidden = true;
  document.querySelector("#results-screen").hidden = true;
  document.querySelector("#auth-screen").hidden = false;
  document.querySelector("#login-form").reset();
  document.querySelector("#login-message").textContent = "You have logged out.";
  showAuthView("login");
}

// Loads the saved character choices or empty defaults.
function loadCharacter() {
  try { return { gender: "", skin: "beige", top: "", bottom: "", hat: false, glasses: false, shoes: false, ...JSON.parse(localStorage.getItem(storageKeys.character) || "{}") }; }
  catch { return { gender: "", skin: "beige", top: "", bottom: "", hat: false, glasses: false, shoes: false }; }
}

// Draws the player's character as a small inline SVG.
function characterSvg() {
  const skin = { beige: "#efc39b", brown: "#bd805a", dark: "#70412f" }[character.skin] || "#efc39b";
  const shirt = { blue: "#52b9ee", coral: "#ff786f", mint: "#50cbb0" }[character.top] || "#52b9ee";
  const pants = { navy: "#233e87", purple: "#7956c8", teal: "#178f9c" }[character.bottom] || "#233e87";
  const hair = character.gender === "female" ? "#493052" : "#28334f";
  const isPretty = character.gender === "female";
  const hairBack = isPretty ? `<path fill="${hair}" d="M38 49q-9-25 5-37 16-15 37-3 14 9 5 39l-1 53-12 4-2-50H49l-2 50-12-4z"/>` : "";
  const hairFront = isPretty ? `<path fill="${hair}" d="M39 42Q36 10 61 10q26 0 23 34l-9-10-8-8-11 8-9 12-3-12z"/>` : `<path fill="${hair}" d="M39 42Q36 10 61 10q26 0 23 33l-9-10-8-10-9 12-6-8-9 18z"/>`;
  const eyes = isPretty ? `<path d="M44 47q8-8 16 0m4 0q8-8 16 0" fill="none" stroke="#30253d" stroke-width="2.2"/><path d="M45 48q7 8 14 0m6 0q7 8 14 0" fill="#fff" stroke="#30253d" stroke-width="1.6"/><ellipse cx="52" cy="49" rx="2.3" ry="3.7" fill="#38265e"/><ellipse cx="72" cy="49" rx="2.3" ry="3.7" fill="#38265e"/><path d="M44 44l-3-3m5 2-1-4m31 5 3-3m-5 3 1-4" stroke="#30253d" stroke-width="1.4"/><ellipse cx="45" cy="57" rx="4" ry="2" fill="#ed8c91" opacity=".45"/><ellipse cx="79" cy="57" rx="4" ry="2" fill="#ed8c91" opacity=".45"/>` : `<path d="M43 47l15-3-2 3-11 3zm20-3 15 3-2 3-11-3z" fill="#26304a"/><path d="M45 49l12-2-2 4-8 2zm20-2 12 2-2 4-8-2z" fill="#fff"/><ellipse cx="52" cy="50" rx="2" ry="2.5" fill="#20305a"/><ellipse cx="70" cy="50" rx="2" ry="2.5" fill="#20305a"/>`;
  const glasses = character.glasses ? `<g fill="#d9f5ff" fill-opacity=".24" stroke="#26395e" stroke-width="1.8"><rect x="42" y="43" width="17" height="13" rx="4"/><rect x="63" y="43" width="17" height="13" rx="4"/><path d="M59 47h4M42 47l-4-2m42 2 4-2"/></g>` : "";
  const hat = character.hat ? `<path fill="#ffcf58" d="M38 25q1-18 23-19 22 1 23 19v5H38z"/><path fill="#e8a93d" d="M30 28q30-8 62 0v5H30z"/>` : "";
  const shoes = character.shoes ? `<path fill="#ffcf58" d="M36 139h17l3 6H31q0-4 5-6m26 0h17l5 6H60z"/>` : "";
  return `<svg viewBox="0 0 120 160" role="img" aria-label="${isPretty ? "Pretty" : "Handsome"} quiz character"><ellipse cx="60" cy="153" rx="38" ry="5" fill="#243c681c"/>${hairBack}<path fill="${pants}" d="M40 96h40l-3 41H62l-2-25-3 25H43z"/><path fill="${skin}" d="M45 132h6v10h-9zm20 0h6v10h-6z"/><path fill="${shirt}" d="M40 63h40l13 37H27z"/><path fill="${skin}" stroke="${skin}" stroke-width="7" stroke-linecap="round" d="M36 69 28 94m56-25 8 25"/><circle cx="27" cy="97" r="5" fill="${skin}"/><circle cx="92" cy="97" r="5" fill="${skin}"/><path fill="${skin}" d="M44 27q16-14 32 0v30q-16 17-32 0z"/><path d="M48 56q12 6 24 0" fill="none" stroke="#884d50" stroke-width="1.5"/>${eyes}${glasses}${hairFront}${hat}${shoes}</svg>`;
}

// Saves character choices and refreshes all visible avatars.
function saveCharacter() {
  character = { gender: document.querySelector("#character-gender").value, skin: document.querySelector("#character-skin").value, top: document.querySelector("#character-top").value, bottom: document.querySelector("#character-bottom").value, hat: document.querySelector("#character-hat").checked, glasses: document.querySelector("#character-glasses").checked, shoes: document.querySelector("#character-shoes").checked };
  localStorage.setItem(storageKeys.character, JSON.stringify(character));
  document.querySelector("#character-avatar").innerHTML = characterSvg();
  document.querySelector("#character-message").textContent = character.gender && character.top && character.bottom ? "Your character is ready to play!" : "Choose gender, shirt, and pants to unlock play.";
  document.querySelector("#quiz-avatar").innerHTML = characterSvg();
}

// Requires the three core character choices before play.
function characterIsReady(messageSelector) {
  if (character.gender && character.top && character.bottom) return true;
  document.querySelector(messageSelector).textContent = "Choose gender, shirt, and pants in the character creator first.";
  document.querySelector("#character-creator").scrollIntoView({ behavior: "smooth" });
  return false;
}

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

// Returns twenty saved lesson questions or creates the starter set.
function loadLessonQuestions() {
  const saved = localStorage.getItem("quizLessonQuestions");
  if (saved) return JSON.parse(saved);
  const topics = [
    ["What is 7 + 5?", ["10", "11", "12", "13"], 2], ["What is 9 - 4?", ["3", "4", "5", "6"], 2], ["What is 3 × 4?", ["7", "12", "14", "16"], 1], ["What is 20 ÷ 5?", ["2", "3", "4", "5"], 2], ["Which planet is called the Red Planet?", ["Venus", "Mars", "Jupiter", "Mercury"], 1],
    ["How many sides does a hexagon have?", ["5", "6", "7", "8"], 1], ["What is the capital of Japan?", ["Seoul", "Beijing", "Tokyo", "Bangkok"], 2], ["Which gas do plants absorb?", ["Oxygen", "Nitrogen", "Carbon dioxide", "Hydrogen"], 2], ["What is 15 + 16?", ["29", "30", "31", "32"], 2], ["Which ocean is largest?", ["Atlantic", "Indian", "Arctic", "Pacific"], 3],
    ["What is 18 × 7?", ["116", "126", "136", "146"], 1], ["Solve: 3x + 5 = 20", ["3", "4", "5", "6"], 2], ["What is the square root of 144?", ["10", "11", "12", "14"], 2], ["Which layer protects Earth from UV rays?", ["Ozone layer", "Crust", "Mantle", "Core"], 0], ["What is 2/3 of  ninety?", ["30", "45", "60", "75"], 2],
    ["Which is the largest planet?", ["Earth", "Saturn", "Jupiter", "Neptune"], 2], ["What is the past tense of 'go'?", ["Goed", "Gone", "Went", "Going"], 2], ["What is 144 ÷ 12?", ["10", "11", "12", "14"], 2], ["Which organ pumps blood?", ["Lungs", "Liver", "Heart", "Kidney"], 2], ["Solve: 5² + 3²", ["28", "30", "34", "64"], 2]
  ];
  return topics.map(([question, choices, answer], index) => ({ id: `lesson-${index + 1}`, question, choices, answer, difficulty: index < 10 ? "Easy" : "Hard" }));
}

let lessonQuestions = loadLessonQuestions();
if (!localStorage.getItem("quizLessonQuestions")) localStorage.setItem("quizLessonQuestions", JSON.stringify(lessonQuestions));

// Saves the lesson question list in this browser.
function saveLessonQuestions() { localStorage.setItem("quizLessonQuestions", JSON.stringify(lessonQuestions)); }

// Shows lesson questions with practice, edit, and delete controls.
function renderLessonQuestions() {
  const list = document.querySelector("#lesson-questions");
  if (!list) return;
  list.innerHTML = lessonQuestions.map((item) => `<article class="panel lesson-question-card"><span class="count-pill">${item.difficulty}</span><h3>${escapeText(item.question)}</h3><div class="lesson-choice-grid">${item.choices.map((choice, index) => `<button class="lesson-choice answer-color-${index}" type="button" data-lesson-answer="${item.id}" data-choice="${index}">${String.fromCharCode(65 + index)} · ${escapeText(choice)}</button>`).join("")}</div><p class="lesson-feedback" data-feedback="${item.id}" aria-live="polite"></p><div class="lesson-actions"><button class="button button-blue" type="button" data-add-lesson="${item.id}">Add to Question Bank</button><button class="button button-blue" type="button" data-edit-lesson="${item.id}">Edit</button><button class="delete-button" type="button" data-delete-lesson="${item.id}">Delete lesson question</button></div><form class="lesson-edit-form" data-edit-form="${item.id}" hidden><label>Question text<input name="question" value="${escapeText(item.question)}" required></label>${item.choices.map((choice, index) => `<label>Answer ${String.fromCharCode(65 + index)}<input name="choice${index}" value="${escapeText(choice)}" required></label>`).join("")}<label>Correct answer<select name="answer">${item.choices.map((choice, index) => `<option value="${index}" ${item.answer === index ? "selected" : ""}>${String.fromCharCode(65 + index)}</option>`).join("")}</select></label><p class="lesson-edit-message" aria-live="polite"></p><button class="button button-blue" type="submit">Save changes</button></form></article>`).join("");
}

// Handles practice answers and lesson question management clicks.
function handleLessonQuestionClick(event) {
  const item = lessonQuestions.find((question) => question.id === (event.target.dataset.lessonAnswer || event.target.dataset.editLesson || event.target.dataset.deleteLesson || event.target.dataset.addLesson));
  if (!item) return;
  if (event.target.dataset.lessonAnswer) {
    const feedback = document.querySelector(`[data-feedback="${item.id}"]`);
    feedback.textContent = Number(event.target.dataset.choice) === item.answer ? "Correct! Great work." : `Try again. The correct answer is ${item.choices[item.answer]}.`;
  }
  if (event.target.dataset.editLesson) document.querySelector(`[data-edit-form="${item.id}"]`).hidden = false;
  if (event.target.dataset.addLesson) {
    questions.push({ question: item.question, choices: [...item.choices], answer: Number(item.answer) });
    saveQuestions(); renderQuestions();
    document.querySelector(`[data-feedback="${item.id}"]`).textContent = "Added to your Question Bank.";
  }
  if (event.target.dataset.deleteLesson) { lessonQuestions = lessonQuestions.filter((question) => question.id !== item.id); saveLessonQuestions(); renderLessonQuestions(); }
}

// Saves a lesson edit after checking all required fields.
function saveLessonEdit(event) {
  event.preventDefault();
  const form = event.target;
  const item = lessonQuestions.find((question) => question.id === form.dataset.editForm);
  const values = new FormData(form);
  const question = String(values.get("question")).trim();
  const choices = [0, 1, 2, 3].map((index) => String(values.get(`choice${index}`)).trim());
  if (!question || choices.some((choice) => !choice)) { form.querySelector(".lesson-edit-message").textContent = "Fill in the question and all four answers."; return; }
  item.question = question;
  item.choices = choices;
  item.answer = Number(values.get("answer"));
  saveLessonQuestions();
  renderLessonQuestions();
}

// Adds a new lesson question after checking each required answer.
function addLessonQuestion(event) {
  event.preventDefault();
  const form = event.target;
  const values = new FormData(form);
  const question = String(values.get("question")).trim();
  const choices = [0, 1, 2, 3].map((index) => String(values.get(`choice${index}`)).trim());
  const message = document.querySelector("#lesson-add-message");
  if (!question || choices.some((choice) => !choice) || values.get("answer") === "") {
    message.textContent = "Fill in the question, all four answers, and the correct answer.";
    return;
  }
  lessonQuestions.push({ id: `lesson-${Date.now()}`, question, choices, answer: Number(values.get("answer")), difficulty: "Lesson" });
  saveLessonQuestions();
  renderLessonQuestions();
  form.reset();
  message.textContent = "Your lesson question has been added.";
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
  const ordered = [...matchHistory].sort((a, b) => Number(b.matchNumber || 0) - Number(a.matchNumber || 0));
  const visible = showAllHistory ? ordered : ordered.slice(0, 5);
  list.innerHTML = visible.map((match, index) => `<div class="history-item"><span>Match ${match.matchNumber || (ordered.length - index)}</span><strong>${escapeText(match.placement || "Placement saved")}</strong><button class="delete-button" data-delete-match="${match.id}" type="button">Delete</button></div>`).join("");
  const toggle = document.querySelector("#history-toggle");
  toggle.hidden = ordered.length <= 5;
  toggle.textContent = showAllHistory ? "Hide" : "Show More";
}

// Deletes one saved match without affecting the other results.
function deleteMatch(event) {
  const id = event.target.dataset.deleteMatch;
  if (!id) return;
  matchHistory = matchHistory.filter((match) => String(match.id) !== id);
  localStorage.setItem(storageKeys.history, JSON.stringify(matchHistory));
  renderHistory();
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
  document.querySelectorAll("[data-tab]").forEach((button) => button.addEventListener("click", (event) => {
    event.preventDefault();
    selectHomeTab(button.dataset.tab);
  }));
  selectHomeTab("home");
  document.querySelector(".bottom-tabs").hidden = true;
  document.querySelector("#total-points").textContent = totalPoints.toLocaleString();
  renderQuestions();
  renderLessonQuestions();
  document.querySelector("#lesson-questions").addEventListener("click", handleLessonQuestionClick);
  document.querySelector("#lesson-questions").addEventListener("submit", saveLessonEdit);
  document.querySelector("#lesson-add-form").addEventListener("submit", addLessonQuestion);
  document.querySelector("#start-lesson-quiz").addEventListener("click", startLessonQuiz);
  renderHistory();
  document.querySelector("#question-form").addEventListener("submit", addQuestion);
  document.querySelector("#question-list").addEventListener("click", deleteQuestion);
  document.querySelector("#start-quiz").addEventListener("click", startQuiz);
  document.querySelector("#start-lessons").addEventListener("click", openLessons);
  document.querySelector("#question-tutorial").addEventListener("click", openLessons);
  document.querySelector("#lessons-home").addEventListener("click", closeLessons);
  ["#character-gender", "#character-skin", "#character-top", "#character-bottom", "#character-hat", "#character-glasses", "#character-shoes"].forEach((selector) => document.querySelector(selector).addEventListener("change", saveCharacter));
  document.querySelector("#history-list").addEventListener("click", deleteMatch);
  document.querySelector("#history-toggle").addEventListener("click", toggleHistory);
  document.querySelector("#character-gender").value = character.gender;
  document.querySelector("#character-skin").value = character.skin;
  document.querySelector("#character-top").value = character.top;
  document.querySelector("#character-bottom").value = character.bottom;
  document.querySelector("#character-hat").checked = character.hat;
  document.querySelector("#character-glasses").checked = character.glasses;
  document.querySelector("#character-shoes").checked = character.shoes;
  saveCharacter();
  initializeGameControls();
  initializeAuth();
  renderRooms();
  renderShop();
}

// Starts the timed quiz using the saved lesson questions.
function startLessonQuiz() {
  if (!characterIsReady("#lesson-start-message")) return;
  if (!lessonQuestions.length) {
    document.querySelector("#lesson-start-message").textContent = "Add a lesson question before starting.";
    return;
  }
  document.querySelector("#lesson-start-message").textContent = "";
  quizQuestions = [...lessonQuestions].sort(() => Math.random() - 0.5).slice(0, 20);
  quizMode = "solo";
  botScores = [0, 0, 0, 0];
  activeRoomCode = "";
  launchQuiz();
}

// Checks a lesson practice answer and shows feedback on the page.
function checkLessonAnswer(event) {
  event.preventDefault();
  const form = event.currentTarget;
  const input = form.querySelector("input");
  const feedback = form.querySelector(".lesson-feedback");
  const answer = input.value.trim().toLowerCase();
  const correctAnswer = form.dataset.answer;
  if (!answer) { feedback.textContent = "Type an answer first, then check again."; return; }
  feedback.textContent = answer === correctAnswer
    ? "Correct! Great work."
    : `Not quite. The answer is ${correctAnswer === "12" ? "12" : "the Philippines"}. Try the next lesson!`;
}

// Connects room, quiz, and shop controls.
function initializeGameControls() {
  document.querySelector("#room-form").addEventListener("submit", saveRoom);
  document.querySelector("#delete-room").addEventListener("click", deleteRoom);
  document.querySelector("#join-room-form").addEventListener("submit", joinRoom);
  document.querySelector("#quit-quiz").addEventListener("click", showHome);
  document.querySelector("#review-answers").addEventListener("click", toggleReview);
  document.querySelector("#quit-results").addEventListener("click", showHome);
  document.querySelector("#rematch").addEventListener("click", rematchQuiz);
  document.querySelector(".shop-items").addEventListener("click", buyPowerUp);
  document.querySelector("#quiz-power-ups").addEventListener("click", usePowerUp);
  window.addEventListener("storage", updateSavedDashboard);
}

// Connects account forms and restores a saved login.
function initializeAuth() {
  document.querySelector("#register-form").addEventListener("submit", registerAccount);
  document.querySelector("#login-form").addEventListener("submit", loginAccount);
  document.querySelector("#show-register").addEventListener("click", () => showAuthView("register"));
  document.querySelector("#show-login").addEventListener("click", () => showAuthView("login"));
  document.querySelector("#profile-open").addEventListener("click", openProfile);
  document.querySelector("#profile-close").addEventListener("click", () => { document.querySelector("#profile-modal").hidden = true; });
  document.querySelector("#profile-back-home").addEventListener("click", () => {
    document.querySelector("#profile-modal").hidden = true;
    selectHomeTab("home");
  });
  document.querySelector("#profile-form").addEventListener("submit", saveProfile);
  document.querySelector("#profile-photo-file").addEventListener("change", previewProfilePhoto);
  document.querySelector("#dark-mode-toggle").addEventListener("change", toggleDarkMode);
  document.querySelector("#logout-open").addEventListener("click", () => { document.querySelector("#logout-modal").hidden = false; });
  document.querySelector("#logout-cancel").addEventListener("click", () => { document.querySelector("#logout-modal").hidden = true; });
  document.querySelector("#logout-confirm").addEventListener("click", logout);
  document.body.classList.toggle("dark-mode", localStorage.getItem(storageKeys.darkMode) === "true");
  const signedInEmail = localStorage.getItem(storageKeys.session);
  activeAccount = loadAccounts().find((account) => account.email === signedInEmail) || null;
  if (activeAccount) openApp();
}

// Shows five matches or expands the full history list.
function toggleHistory() {
  showAllHistory = !showAllHistory;
  renderHistory();
}

// Starts a solo quiz with up to twenty shuffled questions.
function startQuiz() {
  if (!characterIsReady("#start-message")) return;
  if (!questions.length) {
    document.querySelector("#start-message").textContent = "Add at least one question before starting.";
    return;
  }
  quizQuestions = [...questions].sort(() => Math.random() - 0.5).slice(0, 20);
  quizMode = "solo";
  botScores = [0, 0, 0, 0];
  activeRoomCode = "";
  activePlayerName = activeAccount.name;
  launchQuiz();
}

// Resets scores and opens the quiz with its selected questions.
function launchQuiz() {
  quizIndex = 0;
  quizScore = 0;
  quizAnswers = [];
  quizStreak = 0;
  sessionPowerUps = {};
  freezeSeconds = 0;
  doubleSeconds = 0;
  document.querySelector("#home").hidden = true;
  document.querySelector("#quiz-screen").hidden = false;
  document.querySelector(".bottom-tabs").hidden = true;
  showQuizQuestion();
}

// Creates a room or updates the room already owned by this name.
function saveRoom(event) {
  event.preventDefault();
  const name = document.querySelector("#player-name").value.trim();
  const roomName = document.querySelector("#room-name").value.trim();
  const code = document.querySelector("#room-code").value.trim();
  const message = document.querySelector("#room-message");
  if (!name || !roomName || !/^[0-9]{4}$/.test(code)) { message.textContent = "Enter your name, room name, and a four digit code."; return; }
  const editing = rooms.find((room) => room.code === activeRoomCode && room.owner === activePlayerName);
  const codeConflict = rooms.find((room) => room.code === code && room !== editing);
  if (codeConflict) { message.textContent = "That code is already in use."; return; }
  const updatedRoom = editing || { players: [{ id: makePlayerId(), name, score: 0 }] };
  updatedRoom.code = code; updatedRoom.name = roomName; updatedRoom.owner = name;
  updatedRoom.questions = [...questions];
  rooms = rooms.filter((room) => room !== editing);
  rooms.push(updatedRoom);
  localStorage.setItem(storageKeys.rooms, JSON.stringify(rooms));
  activeRoomCode = code; activePlayerName = name;
  activePlayerId = updatedRoom.players[0].id;
  sessionStorage.setItem("quizPlayerId", activePlayerId);
  localStorage.setItem("quizPlayerName", name);
  message.textContent = "Room saved. You are ready to play.";
  document.querySelector("#delete-room").hidden = false;
  renderRooms();
}

// Deletes the room currently being edited.
function deleteRoom() {
  rooms = rooms.filter((room) => room.code !== activeRoomCode || room.owner !== activePlayerName);
  localStorage.setItem(storageKeys.rooms, JSON.stringify(rooms));
  activeRoomCode = "";
  activePlayerId = "";
  sessionStorage.removeItem("quizPlayerId");
  document.querySelector("#delete-room").hidden = true;
  document.querySelector("#room-message").textContent = "Room deleted.";
  renderRooms();
}

// Joins a saved room and adds the player to its roster.
function joinRoom(event) {
  event.preventDefault();
  if (!characterIsReady("#join-message")) return;
  const code = document.querySelector("#join-code").value.trim();
  const name = document.querySelector("#join-name").value.trim();
  const room = rooms.find((item) => item.code === code);
  if (!/^[0-9]{4}$/.test(code) || !name || !room) { document.querySelector("#join-message").textContent = "Enter a name and a valid room code."; return; }
  let player = room.players.find((item) => item.name.toLowerCase() === name.toLowerCase());
  if (!player) { player = { id: makePlayerId(), name, score: 0 }; room.players.push(player); }
  localStorage.setItem(storageKeys.rooms, JSON.stringify(rooms));
  activeRoomCode = code; activePlayerName = name;
  activePlayerId = player.id;
  sessionStorage.setItem("quizPlayerId", activePlayerId);
  localStorage.setItem("quizPlayerName", name);
  document.querySelector("#join-message").textContent = `Joined ${room.name}.`;
  renderRooms();
}

// Lists rooms, players, and the controls for each room.
function renderRooms() {
  const status = document.querySelector("#room-status");
  if (!status) return;
  status.innerHTML = rooms.map((room) => `<article class="room-card"><strong>${escapeText(room.name)}</strong> <span class="room-code-display">${escapeText(room.code)}</span><button type="button" data-play-room="${escapeText(room.code)}">Play</button>${room.owner === activePlayerName ? `<button class="delete-button" type="button" data-edit-room="${escapeText(room.code)}">Edit</button>` : ""}<ul class="room-player-list">${room.players.map((player) => `<li>${escapeText(player.name)} · ${Number(player.score) || 0} pts</li>`).join("")}</ul></article>`).join("") || "No rooms yet.";
  status.querySelectorAll("[data-play-room]").forEach((button) => button.addEventListener("click", () => startRoomQuiz(button.dataset.playRoom)));
  status.querySelectorAll("[data-edit-room]").forEach((button) => button.addEventListener("click", () => editRoom(button.dataset.editRoom)));
}

// Loads a room's details into the edit form.
function editRoom(code) {
  const room = rooms.find((item) => item.code === code);
  if (!room) return;
  activeRoomCode = code; activePlayerName = room.owner;
  activePlayerId = room.players[0]?.id || "";
  if (activePlayerId) sessionStorage.setItem("quizPlayerId", activePlayerId);
  document.querySelector("#player-name").value = room.owner;
  document.querySelector("#room-name").value = room.name;
  document.querySelector("#room-code").value = room.code;
  document.querySelector("#delete-room").hidden = false;
  document.querySelector("#room-message").textContent = "Edit the details, then save the room.";
}

// Starts the quiz questions saved in a joined room.
function startRoomQuiz(code) {
  if (!characterIsReady("#join-message")) return;
  const room = rooms.find((item) => item.code === code);
  const player = room?.players.find((item) => item.id === activePlayerId);
  if (!room || !player) { document.querySelector("#join-message").textContent = "Join this room before playing."; return; }
  activePlayerName = player.name;
  quizQuestions = [...room.questions].sort(() => Math.random() - 0.5).slice(0, 20);
  quizMode = "room"; activeRoomCode = code;
  botScores = [];
  launchQuiz();
}

// Hides results and review before starting a fresh quiz.
function rematchQuiz() {
  document.querySelector("#results-screen").hidden = true;
  document.querySelector("#review-panel").hidden = true;
  if (quizMode === "room") startRoomQuiz(activeRoomCode);
  else startQuiz();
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
  document.querySelector("#quiz-avatar").innerHTML = characterSvg();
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
  if (quizMode === "solo") updateBotScores(item);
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
  if (quizMode === "room") saveRoomScore();
  renderResults();
}

// Saves this player's score to the shared room record.
function saveRoomScore() {
  rooms = readList(storageKeys.rooms);
  const room = rooms.find((item) => item.code === activeRoomCode);
  if (!room) return;
  const player = room.players.find((item) => item.id === activePlayerId);
  if (player) player.score = quizScore;
  localStorage.setItem(storageKeys.rooms, JSON.stringify(rooms));
}

// Creates a ranked leaderboard and saves the player's placement.
function renderResults() {
  const players = getLeaderboardPlayers();
  const place = players.findIndex((player) => player.player) + 1;
  const placement = `${place}${place === 1 ? "st" : place === 2 ? "nd" : place === 3 ? "rd" : "th"}`;
  const matchNumber = readNumber(storageKeys.matchCount) + 1;
  localStorage.setItem(storageKeys.matchCount, String(matchNumber));
  matchHistory.unshift({ id: `match-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`, matchNumber, placement, score: quizScore, date: new Date().toLocaleDateString() });
  localStorage.setItem(storageKeys.history, JSON.stringify(matchHistory));
  document.querySelector("#result-summary").textContent = `${activePlayerName} scored ${quizScore} points and placed ${placement}.`;
  document.querySelector("#leaderboard").innerHTML = players.map((player, index) => `<div class="leader-row ${index < 3 ? `leader-place-${index + 1}` : ""} ${player.player ? "leader-you" : ""}">${player.player ? `<span class="leader-avatar">${characterSvg()}</span>` : `<span>${index + 1}</span>`}<strong>${escapeText(player.name)}</strong><b>${player.score.toLocaleString()} pts</b></div>`).join("");
  document.querySelector("#review-list").innerHTML = quizAnswers.map((answer, index) => `<article class="review-question"><h3>${index + 1}. ${escapeText(answer.question)}</h3>${answer.choices.map((choice, option) => `<div class="review-choice ${option === Number(answer.answer) ? "review-correct" : ""} ${option === answer.selected && !answer.correct ? "review-wrong" : ""}">${"ABCD"[option]}. ${escapeText(choice)}${option === Number(answer.answer) ? " · Correct" : ""}${option === answer.selected && !answer.correct ? " · Your answer" : ""}</div>`).join("")}</article>`).join("");
  document.querySelector("#home").hidden = true;
  document.querySelector("#quiz-screen").hidden = true;
  document.querySelector("#results-screen").hidden = false;
  document.querySelector(".bottom-tabs").hidden = true;
  document.querySelector("#review-panel").hidden = true;
  renderHistory();
}

// Builds room players or solo players with simulated bot scores.
function getLeaderboardPlayers() {
  if (quizMode === "room") {
    const room = readList(storageKeys.rooms).find((item) => item.code === activeRoomCode);
    return (room?.players || []).map((player) => ({ ...player, player: player.id === activePlayerId, score: Number(player.score) || 0 })).sort((a, b) => b.score - a.score);
  }
  const bots = ["Nova", "Pixel", "Comet", "Buddy"].map((name, index) => ({ name, score: botScores[index] }));
  return [...bots, { name: activePlayerName, score: quizScore, player: true }].sort((a, b) => b.score - a.score);
}

// Simulates each solo bot's accuracy and answer speed for one question.
function updateBotScores() {
  const profiles = [{ accuracy: 0.9, speed: 18 }, { accuracy: 0.78, speed: 15 }, { accuracy: 0.64, speed: 12 }, { accuracy: 0.48, speed: 9 }];
  botScores = botScores.map((score, index) => {
    const profile = profiles[index];
    if (Math.random() > profile.accuracy) return score;
    return score + pointsForTime(Math.max(1, Math.round(profile.speed + Math.random() * 10)));
  });
}

// Creates a unique player ID for room membership.
function makePlayerId() {
  return `player-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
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
  document.querySelector(".bottom-tabs").hidden = false;
}

// Refreshes dashboard data when another page changes saved values.
function updateSavedDashboard(event) {
  if (event.key === storageKeys.rooms) {
    rooms = readList(storageKeys.rooms);
    if (quizMode === "room" && !document.querySelector("#results-screen").hidden) renderResults();
    renderRooms();
  }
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

// Written by me: calculate player 1st-place win rate percentage
function calculateWinRate(history) {
  if (!history.length) return 0;
  const wins = history.filter((item) => item.placement === "1st").length;
  return Math.round((wins / history.length) * 100);
}

document.addEventListener("DOMContentLoaded", initializeHome, { once: true });
