# Subject Quiz Arena: Code Explained

Subject Quiz Arena is a small browser app that lets a student build a question bank, play timed quizzes, and keep score.

## `index.html` — the page structure

HTML (HyperText Markup Language) names and arranges the parts of a web page, like the frame of a house.

### Page head

- `<!doctype html>` tells the browser to use modern HTML rules.
- `<html lang="en">` starts the page and says its language is English.
- The character setting supports common text symbols, and the viewport setting helps the page fit phone screens.
- The title appears in the browser tab; the stylesheet link loads `style.css`.

### Home page

- The top bar contains the app name and links to the main sections.
- The hero section introduces the quiz, has the **Start Quiz** button, and shows total points.
- The Question Bank section contains a form for the question, four choices, and the correct choice.
- The question list is where JavaScript adds the saved questions and their Delete buttons.
- The dashboard has Match History and the Power-Up Shop, including the three item prices and owned counts.

### Results and quiz pages

- The results page starts hidden. It contains the leaderboard, review area, Quit, and Rematch controls.
- The quiz page also starts hidden. It contains the timer, progress bar, question, answer area, power-up controls, and score details.
- IDs such as `quiz-timer` are labels JavaScript can find to update the matching page element.
- The final script tag loads `script.js` after the page elements exist, so the code can connect its controls.

## `style.css` — the appearance

CSS (Cascading Style Sheets) controls colors, spacing, and layout, like the paint and room arrangement of the house.

### Theme and home page

- The `:root` section defines shared colors and the default text style.
- The top bar and hero rules set up the navigation and blue welcome panel.
- Card, form, and dashboard rules give the question bank, history, and shop a consistent panel style.
- Button rules define hover feedback, answer colors, and disabled states.

### Quiz and results

- Quiz rules create the blue background and white question panel.
- Four answer classes give A, B, C, and D distinct colors.
- Green and red classes mark correct and incorrect answers during feedback and review.
- Result rules style the ranked players, podium positions, and action buttons.

### Small screens

- `@media` rules (screen-size rules) change columns and navigation when the window gets narrower.
- At phone widths, the page stacks the cards and lets the navigation scroll horizontally.
- The design has responsive rules for narrow screens, including widths below 560 pixels.

## `script.js` — the behavior

JavaScript runs the actions when a player clicks or submits something. A function is a named set of steps that performs one job.

### Saved information and starting data

- `sampleQuestions` contains the 20 starter questions; each has question text, four choices, and the correct choice number.
- `storageKeys` gives each saved type a name for the browser's `localStorage` (small storage kept by the browser).
- The variables below it hold the question bank, points, match history, current quiz, timer, and power-up state while the page is open.
- `loadQuestions`, `readNumber`, `readList`, and `loadPowerUps` read saved values and use safe defaults when data is missing or unreadable.
- `savePowerUps` and `saveQuestions` write updated data back to browser storage.

### Home page, questions, and shop

- `renderShop` shows item counts and disables purchases the player cannot afford.
- `buyPowerUp` checks the selected item, subtracts its price, saves the balance and inventory, and shows a page message.
- `renderQuestions` draws each saved question and a delete control; `renderHistory` shows saved placements.
- `addQuestion` checks that all fields and the correct choice are filled before saving the new item.
- `deleteQuestion` removes the selected question and saves the updated bank.
- `escapeText` makes question text safe to insert into page markup.
- `initializeHome` fills the home page and connects buttons and forms to their functions.

### Quiz and scoring

- `startQuiz` checks that questions exist, shuffles them, selects up to 20, resets the session, and opens the quiz.
- `showQuizQuestion` loads the current question, resets its 30-second timer, and starts the countdown.
- `renderAnswerButtons` creates the four colored answer buttons.
- `updateQuizTimer` counts down each second, handles a 10-second freeze, and submits a timeout at zero.
- `answerQuestion` checks the answer, records it for review, calculates points, updates the streak, and advances after feedback.
- `pointsForTime` returns the speed score: 100, 75, 50, 25, or 0 based on remaining seconds.
- In this code, the first correct answer in a streak uses the speed score; later consecutive correct answers each receive 120 points.

### Power-ups, results, and navigation

- `renderQuizPowerUps` enables only owned tools that have not been used in the session.
- `usePowerUp` consumes a tool and starts its effect; `removeWrongAnswers` hides two incorrect choices for 50/50.
- The Freeze Time tool holds the countdown for 10 timer ticks; the 2x tool doubles the question score if answered while its activation window remains.
- `finishQuiz` adds the session score to the saved total and opens the results.
- `renderResults` ranks the player with sample bots, saves the placement, and prepares the color-coded answer review.
- `toggleReview` opens or closes the review; `showHome` returns to the home page and stops the timer.
- `updateSavedDashboard` refreshes points, history, or power-ups if another browser tab changes saved data.
- The final `initializeHome()` call runs setup when the script loads.

## Check your understanding

1. Which function checks that a new question has all its required fields?
2. Where does the browser keep the player's points after the page closes?
