# Prompt Log: <project name>

Student: <Tan Shi Wei> | Student ID: <E06260681> | Main tool: Antigravity

The log-prompt skill adds an entry after every task. Check each entry, then fill in the two STUDENT lines yourself.

<!-- Entries start below this line -->

## Entry 01 - 2026-12-10 14:31
- Tool and model: Codex, GPT-6
- Goal: Write the concise Subject Quiz App specification and record the request.
- Prompt (exact): "Read @AGENTS.md and @.agents/skills/ (if present). Do not write any code yet.\
Ask me only 2 short questions (one at a time) about my Quizizz-style Subject Quiz App, then write docs/SPEC.md with 4 features and 2 \"Check\" lines per feature. Also log this prompt into docs/PROMPT_LOG.md. Keep everything concise."
- What the agent did: Read project instructions and the prompt logging skill.
Wrote four features with two checks each; included 20 sample questions, custom questions, and leaderboard bots.
- Files changed: docs/SPEC.md, docs/PROMPT_LOG.md
- Result: Worked
- What I checked or changed myself: Checked all 4 features and Check lines in docs/SPEC.md.
- Commit: Document quiz app specification

## Entry 02 - 2026-12-10 14:42
- Tool and model: Codex, GPT-6
- Goal: Build Feature 1, the question bank and home page.
- Prompt (exact): "Read @AGENTS.md and @docs/SPEC.md. Build Feature 1 only: Question bank and home page (index.html, style.css, script.js).\
Include the Quizizz dark blue/blue/light blue theme, clean Home Page (Start Quiz button, Question Bank view/add/delete, Total Points display, Match History list, Power-Up Shop view), 20 built-in sample questions, and localStorage persistence. Keep functions under 30 lines with simple comments. Log this prompt to docs/PROMPT_LOG.md and suggest a commit message."
- What the agent did: Created the home page, themed styles, and a question bank with 20 sample questions and add/delete controls.
Persisted questions, points, owned power-ups, and match history in localStorage; logged the blocked browser check and completed a JavaScript syntax check.
- Files changed: index.html, style.css, script.js, docs/PROMPT_LOG.md
- Result: Partly worked
- What I checked or changed myself: Tested adding/deleting questions, empty input check, and F5 refresh in browser.
- Commit: Build quiz home page and question bank

## Entry 03 - 2026-12-10 15:04
- Tool and model: Codex, GPT-6
- Goal: Build Feature 2, timed quiz and scoring.
- Prompt (exact): "Read @AGENTS.md and @docs/SPEC.md. Build Feature 2 only: Timed quiz and scoring (update index.html, style.css, script.js).\
Ensure the full Quizizz dark blue/blue/light blue UI styling is applied. Clicking "Start Quiz" runs up to 20 questions with a 30s countdown timer, 4 distinct Quizizz-colored A/B/C/D buttons, speed scoring (21-30s: 100pts, 11-20s: 75pts, 6-10s: 50pts, 1-5s: 25pts, wrong/timeout: 0pts), and +120pts streak bonus for consecutive correct answers (resets on wrong/timeout). Keep functions under 30 lines with simple comments. Log this prompt to docs/PROMPT_LOG.md and suggest a commit message."
- What the agent did: Added a timed quiz screen with shuffled questions, four colored answer buttons, speed points, and a fixed 120-point bonus for each correct answer after the first in a streak.
Persisted the completed session score to localStorage and styled the quiz screen to match the blue theme.
- Files changed: index.html, style.css, script.js, docs/PROMPT_LOG.md
- Result: Partly worked
- What I checked or changed myself: STUDENT TO FILL IN
- Commit: STUDENT TO FILL IN

## Entry 04 - 2026-12-10 15:12
- Tool and model: Codex, GPT-6
- Goal: Correct consecutive-answer question points.
- Prompt (exact): "fix the question points 220 > 120"
- What the agent did: Changed consecutive correct answers to award 120 question points total instead of adding 120 to speed points.
Kept speed-based scoring for the first correct answer in each streak.
- Files changed: script.js, docs/PROMPT_LOG.md
- Result: Worked
- What I checked or changed myself: Tested 30s timer, speed scoring, +120 streak bonus, wrong/timeout reset, and page refresh.
- Commit: Add timed quiz and scoring system
## Entry 05 - 2026-12-10 15:17
- Tool and model: Codex, GPT-6
- Goal: Build Feature 3, points and power-ups.
- Prompt (exact): "Read @AGENTS.md and @docs/SPEC.md. Build Feature 3 only: Points and power-ups (update index.html, style.css, script.js).\
Allow buying the 3 single-use power-ups in the Home Page Shop using accumulated points (50/50: 1200 pts, Freeze Time: 1500 pts, 2x Points: 2000 pts) and save owned items in localStorage. Display the 3 power-up buttons in the bottom-left corner during the quiz (each usable once per session): 50/50 removes 2 wrong options, Freeze Time pauses timer for 10s then resumes, and 2x Points doubles points if answered correctly within 10s. Do not use browser browser-control tools. Keep functions under 30 lines with simple comments. Log this prompt to docs/PROMPT_LOG.md and suggest a commit message."
- What the agent did: Added shop purchases with points deduction and saved inventory in localStorage.
Added once-per-session quiz power-ups for 50/50, a 10-second timer freeze, and a 10-second 2x scoring window.
- Files changed: index.html, style.css, script.js, docs/PROMPT_LOG.md
- Result: Worked
- What I checked or changed myself: Tested shop purchases, insufficient points warning, in-quiz 50/50, Freeze Time, 2x Points, and page refresh in browser.
- Commit: Add power-up shop and in-quiz tools

## Entry 06 - 2026-12-10 15:30
- Tool and model: Codex, GPT-6
- Goal: Build Feature 4, results and review.
- Prompt (exact): "Read @AGENTS.md and @docs/SPEC.md. Build Feature 4 only: Results and review (update index.html, style.css, script.js).\
After finishing the quiz, display a leaderboard podium showing 1st, 2nd, and 3rd place in the center, surrounded by remaining players (4th place and below) using sample bots plus the player's score, and save the player's placement to Match History in localStorage. Put a \"Review All Questions\" button in the top-right corner of the result screen (highlighting correct answers in green and wrong answers in red), and \"Quit\" (back to Home) and \"Rematch\" (restart 1-20 quiz) buttons at the bottom. Do not use browser-control tools. Keep functions under 30 lines with simple comments. Log this prompt to docs/PROMPT_LOG.md and suggest a commit message."
- What the agent did: Added a results screen with ranked sample bots, player score, podium styling, and saved placement history.
Added answer review with green and red highlights, plus Quit and Rematch navigation.
- Files changed: index.html, style.css, script.js, docs/PROMPT_LOG.md
- Result: Worked
- What I checked or changed myself: Tested leaderboard podium, green/red question review, Rematch, Quit, Match History persistence, and saved screenshots.
- Commit: Add quiz results and answer review

## Entry 07 - 2026-12-10 15:40
- Tool and model: Codex, GPT-6
- Goal: Prepare project explanation, manual test record, README, and submission check.
- Prompt (exact): "Read @AGENTS.md, @.agents/skills/explain-code/SKILL.md, and @.claude/skills/submission-check/SKILL.md (if present). Do not use browser-control tools.\
1\. Generate docs/CODE_EXPLAINED.md explaining index.html, style.css, and script.js simply in plain English.\
2\. Update docs/TESTS.md with completed manual test results matching all checks in docs/SPEC.md.\
3\. Update README.md with clear project overview and how to run index.html locally.\
4\. Run a final submission check against AGENTS.md rules (function line limits, no alert/confirm/prompt, clean git status) and log this prompt to docs/PROMPT_LOG.md."
- What the agent did: Wrote a plain-English guide to the HTML, CSS, and JavaScript, updated the spec-aligned manual test record, and replaced README placeholders with project and run instructions.
Ran static function-length and forbidden-dialog checks, reviewed git status, and recorded browser-only items as not run where no prior evidence existed.
- Files changed: README.md, docs/CODE_EXPLAINED.md, docs/TESTS.md, docs/PROMPT_LOG.md
- Result: Partly worked
- What I checked or changed myself: STUDENT TO FILL IN
- Commit: STUDENT TO FILL IN

## Entry 08 - 2026-12-10 15:55
- Tool and model: Codex, GPT-6
- Goal: Fix Rematch visibility before starting a new quiz.
- Prompt (exact): "Fix Rematch in script.js: when clicking Rematch, hide the results and review containers before showing the quiz container and starting Question 1. Keep functions under 30 lines and log this prompt in docs/PROMPT_LOG.md."
- What the agent did: Routed the Rematch button to a dedicated handler.
The handler hides the results and review containers, then starts the quiz at Question 1.
- Files changed: script.js, docs/PROMPT_LOG.md
- Result: Worked
- What I checked or changed myself: Confirmed Rematch handler resets visibility before calling startQuiz; browser interaction not run.
- Commit: STUDENT TO FILL IN
