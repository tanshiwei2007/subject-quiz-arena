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
