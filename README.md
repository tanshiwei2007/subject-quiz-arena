# Subject Quiz Arena

Subject Quiz Arena is an Ionic Core web app for Tan Shi Wei's diploma project. It lets players manage subject questions, play timed quizzes, earn points, buy power-ups, and review match results. Questions are stored in a local SQLite database. Points, power-ups, and match history remain in browser localStorage.

## How to run it locally

1. Install Node.js.
2. Open a terminal in the project folder and run `npm install` once.
3. Run `npm start` and open `http://localhost:4173` in a browser.
4. Add or remove SQL questions in the Question Bank, then choose **Start Quiz**.

Ionic Core is installed locally in the project; the app does not load a CDN.

## Features

- A SQLite question bank for adding and deleting questions, with starter data in `database/seed.sql`.
- Up to 20 shuffled questions per match, with a 30-second timer and speed-based points.
- A points shop with 50/50, Freeze Time, and 2x Points power-ups.
- A results leaderboard, match history, and green/red answer review.
- SQLite keeps questions after refresh; browser `localStorage` keeps points, power-ups, and match history.

The local database file is created automatically at `database/quiz.db` the first time the server starts. The table structure and sample questions are in `database/schema.sql` and `database/seed.sql`.

## Built with

Ionic Core web components with plain HTML, CSS, and JavaScript. See [docs/SPEC.md](docs/SPEC.md), [docs/TESTS.md](docs/TESTS.md), and [docs/CODE_EXPLAINED.md](docs/CODE_EXPLAINED.md) for the specification, test record, and beginner-friendly code guide.
