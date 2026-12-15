# Rules for the AI coding agent

## About this project
- Project: Subject Quiz App web app. (Change this line to your own project.)
- Student: Tan Shi Wei. This is a diploma assessment. The student must be able to explain every line, so keep the code simple.

## Tech rules
- Build the app with Ionic Core web components, plain HTML, CSS, and JavaScript. Do not add a framework or use CDN links.
- Keep index.html (structure), style.css (look), and script.js (logic) as the three app code files. Dependency manifests and locally installed packages are allowed.
- Use the local Express server started by `npm start` to serve the Ionic app and its API.
- Store Question Bank questions in Microsoft SQL Server database `SubjectQuizArena`, table `dbo.Questions`, on `LAPTOP-53C9VAFT\SQLEXPRESS02` by default. Use the existing table; do not silently create or replace the database/table or seed extra questions at startup.
- Keep accumulated points, owned power-ups, and match history in browser `localStorage`. Do not add another database or backend service.

## Code style
- Clear English names: totalPrice, not tp. Use const and let, never var.
- One short comment above every function saying what it does, in simple English.
- Keep each function under 30 lines.
- Show messages on the page. Never use alert().

## How to work
- Explain your plan in simple steps before changing code.
- Change only what the task asks. Do not rename, restyle or reformat other code.
- After each change, test in the browser: one normal case, one wrong or empty input, and a page refresh.
- Never delete files, never run git push, never edit files outside this project folder.
- If something is unclear, ask one question instead of guessing.

## After every task
- Use the log-prompt skill to add an entry to docs/PROMPT_LOG.md.
- Suggest a short commit message. The student makes the commit.

## My rules

### Visual Style & Layout
- Use a Quizizz-inspired UI theme with dark blue, blue, and light blue background colors.
- Provide 4 distinct Quizizz-colored answer buttons (A, B, C, D) for every question.
- During quiz review, highlight correct answers in green and wrong answers in red.

### Home Page & Navigation
- Keep the Home Page clean with buttons/sections for: Start Quiz, Question Bank (add/view/delete questions), Total Accumulated Points, Match History (showing rank/placement from every past match), and Power-Up Shop.
- Store questions in SQL Server through the local API. Save accumulated points, owned power-ups, and match history in `localStorage`.

### Quiz Gameplay & Scoring System
- Clicking "Start Quiz" runs a session of up to 20 questions, with a 30-second countdown timer per question.
- Speed-based scoring for correct answers:
  - 21–30 seconds remaining: 100 pts
  - 11–20 seconds remaining: 75 pts
  - 6–10 seconds remaining: 50 pts
  - 1–5 seconds remaining: 25 pts
  - Wrong answer or 0 seconds (timeout): 0 pts
- Streak bonus: Add +120 extra points for consecutive correct answers (resets to 0 on a wrong answer or timeout).

### Power-Up Shop & In-Quiz Power-Ups
- Players can spend their accumulated points in the Shop to buy 3 single-use power-ups:
  1. **50/50 Tool (1200 pts):** Automatically removes 2 wrong options, leaving 2 choices (including the correct answer).
  2. **Freeze Time Tool (1500 pts):** Pauses the countdown timer for 10 seconds; after 10 seconds, the timer resumes normally.
  3. **2x Points Tool (2000 pts):** Doubles the points earned for the current question (`pts * 2`) if answered correctly within 10 seconds of activating the tool; gives 0 bonus if wrong or after 10 seconds.
- Display the 3 power-up buttons in the bottom-left corner during the quiz. Each owned power-up can only be used once per quiz session and is consumed upon use.

### Result Screen & Leaderboard
- After finishing the quiz, display a leaderboard podium showing 1st, 2nd, and 3rd place in the center, surrounded by the remaining players (4th place and below).
- Place a "Review All Questions" button in the top-right corner of the result screen (showing green for correct and red for wrong answers).
- Place a "Quit" button (returns to Home Page) and a "Rematch" button (restarts the 1–20 question quiz) at the bottom of the result screen.
