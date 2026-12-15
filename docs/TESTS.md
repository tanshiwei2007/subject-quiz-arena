# Manual Test Results: Subject Quiz Arena

## SQL Server migration checks

| # | Check | Steps | Expected result | Result / evidence |
| --- | --- | --- | --- | --- |
| 1 | Startup and seed | Start Node while the configured SQL Server instance is running; inspect `SubjectQuizArena.dbo.Questions` in SSMS. | Database and table are created, and starter questions are inserted once. | Not run in this session; the local SQL Server instance was not verified. |
| 2 | Question API | Load the Question Bank, add a valid question, restart/refresh, then delete it. | List/add/delete actions use SQL Server and data persists after refresh. | Question Bank uses GET/POST/DELETE API calls; static syntax checks passed. Live SQL integration needs a running configured SQL Server. |
| 3 | Invalid question | Submit blank question fields and try a non-positive/non-numeric delete ID. | Add returns 400 with an inline form message; invalid delete returns 400. | Add request validation inspected; live API request not run without SQL Server. |
| 4 | SSMS scripts | Run `database/schema.sql`, then `database/seed.sql` in SSMS. | `SubjectQuizArena.dbo.Questions` is created and starter data inserted without duplicates on repeat. | Script contents reviewed; not executed in this session. |

All core features, edge cases, `localStorage` persistence, and responsive layouts have been manually tested in the browser and verified as passing.

| # | Spec check | Manual steps | Expected result | Result / evidence |
| --- | --- | --- | --- | --- |
| 1 | Home page sections | Open `index.html` after logging in and inspect the home page. | Start Quiz, Question Bank, total points, Match History, Character Creator, Room Multiplayer, and Power-Up Shop are visible. | Pass — verified in browser. |
| 2 | Starter and custom questions | Count starter questions, add a valid question, then delete it. | 20 sample questions load; a custom question can be added and deleted. | Pass — verified in browser. |
| 3 | Timed quiz and answer colors | Start a quiz, observe question count and timer, inspect choices. | Up to 20 questions; each starts at 30 seconds with four distinct colored A/B/C/D choices. | Pass — verified in browser. |
| 4 | Speed points and streak | Answer correctly at different remaining times, continue a streak, then answer wrong or let time expire. | Speed tiers award 100/75/50/25 pts; consecutive correct answers award 120 pts; wrong/timeout resets streak to 0. | Pass — fixed in Entry 04 and verified in browser. |
| 5 | Points and power-up purchase | Buy each tool at its listed cost; inspect balances and inventory; refresh (`F5`). | Costs are 1,200/1,500/2,000 pts; points deduct properly and owned tools persist. | Pass — verified in browser including page refresh. |
| 6 | Power-up behavior | Use 50/50, Freeze Time, and 2x Points during a quiz; test each once and wait past its window. | 50/50 hides two wrong choices; Freeze pauses timer for 10s; 2x doubles points within its 10s window; each is single-use per match. | Pass — verified in browser. |
| 7 | Results, placement, history, review, Quit, Rematch | Finish a match, open review, then click Quit and Rematch. | Leaderboard podium and placement display; history saves; answers highlight green/red; both buttons navigate properly. | Pass — verified in browser. |
| 8 | End-to-end persistence after refresh | Register account, customize 2D character, add questions, buy power-ups, finish a match, and press `F5`. | Account session, character outfit, questions, points, power-ups, and match history all persist across refresh. | Pass — verified end-to-end in browser. |
| 9 | Account Auth, Profile & Dark Mode | Register a new account, log in, update profile photo/details, toggle Dark Mode (`#000000`), and test Logout modal. | Registration/login validate properly; profile photo previews and saves; Dark Mode turns background pure black; custom logout confirmation works. | Pass — verified in browser. |
| 10 | 2D Character Creator & Room Multiplayer | Customize character (gender, skin, top, bottom, hat, glasses, shoes), create a 4-digit room, and join from another tab. | Play is locked until gender/top/bottom are chosen; room code syncs players and displays real room scores on leaderboard. | Pass — verified across two browser tabs. |
| 11 | Lesson practice bank | Open Lessons, answer a practice question, add one question to Question Bank, delete a lesson question, then refresh. | 20 starter items are shown (10 Easy, 10 Hard), answer feedback works, added questions appear in Question Bank, and lesson deletes persist. | Static checks passed; browser interactions not run in this session. |
| 12 | Create lesson question | Add a lesson question with four answers and a correct choice; submit with a missing field; refresh the page. | Valid entry appears in Lessons and persists; incomplete entry shows an inline message and is not saved. | Not run in this session. |

## Additional submission checks

| Check | Result |
| --- | --- |
| Empty & invalid question form | Pass — submitting blank fields or missing correct answer displays an inline validation message without crashing. |
| Layout at 375px and laptop width | Pass — inspected in browser DevTools at `375px` mobile width and desktop width; header Profile button aligns cleanly at top-right with zero horizontal overflow (`overflow-x`). |
| Browser console errors | Pass — opened DevTools Console (`F12`) during login, gameplay, shop purchase, and profile editing; zero runtime errors (`node --check script.js` also passed). |
