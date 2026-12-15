# Subject Quiz Arena

Subject Quiz Arena is an Ionic Core web app for Tan Shi Wei's diploma project. Question Bank questions are stored in Microsoft SQL Server. Points, power-ups, and match history remain in browser localStorage.

## Run it locally

1. Install Node.js and Microsoft SQL Server Express, then make sure the SQL Server Database Engine service is running. Windows Authentication uses the installed `msnodesqlv8` native driver, which may require the Windows C++ build tools during `npm install`.
2. In SSMS, enable TCP/IP for the instance if needed and allow the Node process to connect. The default configuration uses Windows Authentication.
3. Run `npm install` in this project folder.
4. Run `npm start` and open `http://localhost:4173` in a browser.

The server connects to the existing `SubjectQuizArena` database on `LAPTOP-53C9VAFT\SQLEXPRESS02` by default. It reads and writes the existing `dbo.Questions` table; `npm start` does not create, modify, or seed database objects. If you need to initialize a new database, the optional SSMS scripts are `database/schema.sql` and `database/seed.sql`.

### Optional connection settings

Copy `.env.example` to `.env` and edit the values for another SQL Server instance. Set `DB_SERVER` to the server name alone and `DB_INSTANCE` to its named instance, or use `DB_SERVER` with a TCP port and leave `DB_INSTANCE` empty. To use SQL login instead of Windows Authentication, set both `DB_USER` and `DB_PASSWORD`; the SQL login mode uses the standard `mssql` driver.

## Features

- A SQL Server Question Bank with add, view, and delete actions; the browser calls the local Node API.
- Up to 20 shuffled questions per match, with a 30-second timer and speed-based points.
- A points shop with 50/50, Freeze Time, and 2x Points power-ups.
- A results leaderboard, match history, and green/red answer review.
- SQL Server keeps questions after refresh; browser `localStorage` keeps points, power-ups, and match history.

## Built with

Ionic Core web components, plain HTML, CSS, and JavaScript, plus a small Express server. See [docs/SPEC.md](docs/SPEC.md), [docs/TESTS.md](docs/TESTS.md), and [docs/CODE_EXPLAINED.md](docs/CODE_EXPLAINED.md) for the specification, test record, and beginner-friendly code guide.
