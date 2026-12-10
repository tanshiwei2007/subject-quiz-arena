# Manual Test Results: Subject Quiz Arena

These results record checks described as completed in the project prompt log. Browser controls were not used for this documentation task, so checks without a prior recorded run are marked **Not run** rather than guessed.

| # | Spec check | Manual steps | Expected result | Result / evidence |
| --- | --- | --- | --- | --- |
| 1 | Home page sections | Open `index.html` and inspect the home page. | Start Quiz, Question Bank, total points, Match History, and Power-Up Shop are visible. | Pass — prior Feature 1 browser check recorded in `docs/PROMPT_LOG.md`. |
| 2 | Starter and custom questions | Count starter questions, add a valid question, then delete it. | 20 sample questions load; a custom question can be added and deleted. | Pass — prior Feature 1 browser check recorded in `docs/PROMPT_LOG.md`. |
| 3 | Timed quiz and answer colors | Start a quiz, observe question count and timer, inspect choices. | Up to 20 questions; each starts at 30 seconds with four distinct colored A/B/C/D choices. | Pass — prior Feature 2 checks recorded in `docs/PROMPT_LOG.md`. |
| 4 | Speed points and streak | Answer correctly at different remaining times, then continue a streak; answer wrong or let time expire. | Speed tiers follow the spec; streak adds 120 points; wrong/timeout resets it. | Partly verified — prior log says scoring and reset were tested, but `script.js` awards exactly 120 on later streak answers instead of adding 120 to speed points. This does not fully match the spec. |
| 5 | Points and power-up purchase | Buy each tool at its listed cost; inspect balances and inventory; refresh. | Costs are 1,200/1,500/2,000; points and owned tools persist. | Pass — prior Feature 3 browser checks recorded in `docs/PROMPT_LOG.md`, including refresh. |
| 6 | Power-up behavior | Use 50/50, Freeze Time, and 2x during a quiz; test each once and wait past its window. | 50/50 leaves two choices; Freeze pauses for 10 seconds; 2x applies within its activation window; each is single-use per quiz. | Pass — prior Feature 3 log records browser testing of each power-up. |
| 7 | Results, placement, history, review, Quit, Rematch | Finish a match, open review, then try Quit and Rematch. | Leaderboard podium and placement display; history saves; answers show green/red; both controls work. | Pass — prior Feature 4 browser checks recorded in `docs/PROMPT_LOG.md`. |
| 8 | Persistence after refresh | Save questions, points, power-ups, and history; refresh the page. | Saved data remains available. | Partly verified — prior log records refresh for questions and shop data and match-history persistence; a single end-to-end refresh of every data type was not recorded. |

## Additional submission checks

| Check | Result |
| --- | --- |
| Empty question form | Pass — prior Feature 1 log records the empty-input check; the page displays a form message. |
| Wrong question-form values | Not run — no specific wrong-value browser result was recorded. |
| Layout at 375px and laptop width | Not run in this documentation task; responsive CSS includes narrow-screen breakpoints. |
| Browser console errors | Not run in this documentation task. |
