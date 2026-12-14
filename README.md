# Subject Quiz Arena

Subject Quiz Arena is an Ionic Core web app for Tan Shi Wei's diploma project. It lets players manage subject questions, play timed quizzes, earn points, buy power-ups, and review match results. Questions, points, power-ups, and match history are saved in the browser.

## How to run it locally

1. Install Node.js.
2. Open a terminal in the project folder and run `npm install` once.
3. Run `npm start` and open `http://localhost:4173` in a browser.
4. Add or remove questions in the Question Bank, then choose **Start Quiz**.

Ionic Core is installed locally in the project; the app does not load a CDN.

## Features

- Twenty starter questions and a question bank for adding and deleting custom questions.
- Up to 20 shuffled questions per match, with a 30-second timer and speed-based points.
- A points shop with 50/50, Freeze Time, and 2x Points power-ups.
- A results leaderboard, match history, and green/red answer review.
- Browser `localStorage` keeps questions, points, power-ups, and match history after refresh.

## Built with

Ionic Core web components with plain HTML, CSS, and JavaScript. See [docs/SPEC.md](docs/SPEC.md), [docs/TESTS.md](docs/TESTS.md), and [docs/CODE_EXPLAINED.md](docs/CODE_EXPLAINED.md) for the specification, test record, and beginner-friendly code guide.
