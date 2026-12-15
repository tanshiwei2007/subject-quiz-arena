const express = require("express");
const path = require("path");
const sql = require("mssql");
const windowsSql = require("mssql/msnodesqlv8");
require("dotenv").config();

const app = express();
const port = Number(process.env.PORT || 4173);
const databaseName = process.env.DB_NAME || "SubjectQuizArena";

// Reads a SQL Server setting from the environment or uses its local default.
function connectionSettings(database) {
  const server = process.env.DB_SERVER || "LAPTOP-53C9VAFT\\SQLEXPRESS02";
  const instanceName = process.env.DB_INSTANCE || (server.includes("\\") ? undefined : "SQLEXPRESS02");
  if (process.env.DB_USER && process.env.DB_PASSWORD) {
    return { driver: sql, config: {
      server,
      database,
      user: process.env.DB_USER,
      password: process.env.DB_PASSWORD,
      options: { encrypt: process.env.DB_ENCRYPT === "true", trustServerCertificate: process.env.DB_TRUST_SERVER_CERTIFICATE !== "false", instanceName },
      pool: { max: 10, min: 0, idleTimeoutMillis: 30000 }
    } };
  }
  const serverName = instanceName ? `${server}\\${instanceName}` : server;
  const drivers = [
    "ODBC Driver 18 for SQL Server",
    "ODBC Driver 17 for SQL Server",
    "SQL Server"
  ];
  return { driver: windowsSql, configs: drivers.map((odbcDriver) => ({
    connectionString: `Driver={${odbcDriver}};Server=${serverName};Database=${database};Trusted_Connection=Yes;TrustServerCertificate=Yes;Encrypt=Optional;`,
    pool: { max: 10, min: 0, idleTimeoutMillis: 30000 }
  })) };
}

// Connects to the existing application database and checks its Questions table.
async function prepareDatabase() {
  const connection = connectionSettings(databaseName);
  let database;
  let lastError;
  const configs = connection.configs || [connection.config];
  for (const config of configs) {
    try {
      database = await connection.driver.connect(config);
      break;
    } catch (error) {
      lastError = error;
    }
  }
  if (!database) throw lastError;
  await database.request().query("SELECT TOP (0) Id, Question, ChoiceA, ChoiceB, ChoiceC, ChoiceD, Answer, Explanation FROM dbo.Questions");
  return database;
}

// Lists all questions saved in SQL Server.
async function listQuestions(request, response) {
  try {
    const result = await request.app.locals.database.request().query("SELECT Id, Question, ChoiceA, ChoiceB, ChoiceC, ChoiceD, Answer, Explanation FROM dbo.Questions ORDER BY Id");
    response.json(result.recordset.map((item) => ({ id: item.Id, question: item.Question, choices: [item.ChoiceA, item.ChoiceB, item.ChoiceC, item.ChoiceD], answer: item.Answer, explanation: item.Explanation })));
  } catch (error) {
    response.status(500).json({ error: "Could not read questions from SQL Server." });
  }
}

// Checks and saves a new question in SQL Server.
async function addQuestion(request, response) {
  const { question, choices, answer, explanation = "" } = request.body;
  if (typeof question !== "string" || !question.trim() || !Array.isArray(choices) || choices.length !== 4 || choices.some((choice) => typeof choice !== "string" || !choice.trim()) || !Number.isInteger(answer) || answer < 0 || answer > 3) {
    response.status(400).json({ error: "Enter a question, four choices, and a correct answer." });
    return;
  }
  try {
    const result = await request.app.locals.database.request()
      .input("question", sql.NVarChar(1000), question.trim())
      .input("choiceA", sql.NVarChar(500), choices[0].trim())
      .input("choiceB", sql.NVarChar(500), choices[1].trim())
      .input("choiceC", sql.NVarChar(500), choices[2].trim())
      .input("choiceD", sql.NVarChar(500), choices[3].trim())
      .input("answer", sql.TinyInt, answer)
      .input("explanation", sql.NVarChar(sql.MAX), String(explanation).trim())
      .query("INSERT INTO dbo.Questions (Question, ChoiceA, ChoiceB, ChoiceC, ChoiceD, Answer, Explanation) OUTPUT INSERTED.Id VALUES (@question, @choiceA, @choiceB, @choiceC, @choiceD, @answer, @explanation)");
    response.status(201).json({ id: result.recordset[0].Id });
  } catch (error) {
    response.status(500).json({ error: "Could not save the question to SQL Server." });
  }
}

// Deletes one question using its positive database ID.
async function deleteQuestion(request, response) {
  const id = Number(request.params.id);
  if (!Number.isInteger(id) || id < 1) {
    response.status(400).json({ error: "Enter a valid question ID." });
    return;
  }
  try {
    const result = await request.app.locals.database.request().input("id", sql.Int, id)
      .query("DELETE FROM dbo.Questions WHERE Id = @id");
    response.status(result.rowsAffected[0] ? 204 : 404).end();
  } catch (error) {
    response.status(500).json({ error: "Could not delete the question from SQL Server." });
  }
}

// Starts the web server after the SQL database is ready.
async function startServer() {
  try {
    app.locals.database = await prepareDatabase();
    app.use(express.json());
    app.use(express.static(__dirname));
    app.get("/api/questions", listQuestions);
    app.post("/api/questions", addQuestion);
    app.delete("/api/questions/:id", deleteQuestion);
    app.listen(port, () => console.log(`Quiz app and SQL question bank running at http://localhost:${port}`));
  } catch (error) {
    console.error(`Could not connect to SQL Server. Check the instance and .env settings. ${error.message}`);
    process.exitCode = 1;
  }
}

startServer();
