const express = require("express");
const path = require("path");
const Database = require("better-sqlite3");

const app = express();
const port = 4173;
const database = new Database(path.join(__dirname, "database", "quiz.db"));
database.pragma("foreign_keys = ON");
database.exec(require("fs").readFileSync(path.join(__dirname, "database", "schema.sql"), "utf8"));
const questionCount = database.prepare("SELECT COUNT(*) AS count FROM questions").get().count;
if (questionCount === 0) database.exec(require("fs").readFileSync(path.join(__dirname, "database", "seed.sql"), "utf8"));

app.use(express.json());
app.use(express.static(__dirname));

// Lists all questions saved in SQLite.
app.get("/api/questions", (request, response) => {
  const questions = database.prepare("SELECT id, question, choice_a, choice_b, choice_c, choice_d, answer, explanation FROM questions ORDER BY id").all();
  response.json(questions.map((item) => ({ id: item.id, question: item.question, choices: [item.choice_a, item.choice_b, item.choice_c, item.choice_d], answer: item.answer, explanation: item.explanation })));
});

// Checks and saves a new question.
app.post("/api/questions", (request, response) => {
  const { question, choices, answer, explanation = "" } = request.body;
  if (typeof question !== "string" || !question.trim() || !Array.isArray(choices) || choices.length !== 4 || choices.some((choice) => typeof choice !== "string" || !choice.trim()) || !Number.isInteger(answer) || answer < 0 || answer > 3) {
    response.status(400).json({ error: "Enter a question, four choices, and a correct answer." });
    return;
  }
  const result = database.prepare("INSERT INTO questions (question, choice_a, choice_b, choice_c, choice_d, answer, explanation) VALUES (?, ?, ?, ?, ?, ?, ?)").run(question.trim(), ...choices.map((choice) => choice.trim()), answer, String(explanation).trim());
  response.status(201).json({ id: result.lastInsertRowid });
});

// Deletes one question by its database ID.
app.delete("/api/questions/:id", (request, response) => {
  const result = database.prepare("DELETE FROM questions WHERE id = ?").run(Number(request.params.id));
  response.status(result.changes ? 204 : 404).end();
});

app.listen(port, () => console.log(`Quiz app and SQL question bank running at http://localhost:${port}`));
