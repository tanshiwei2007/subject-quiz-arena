IF DB_ID(N'SubjectQuizArena') IS NULL
BEGIN
    EXEC(N'CREATE DATABASE SubjectQuizArena');
END;
GO

USE SubjectQuizArena;
GO

IF OBJECT_ID(N'dbo.Questions', N'U') IS NULL
BEGIN
    CREATE TABLE dbo.Questions
    (
        Id INT IDENTITY(1,1) NOT NULL CONSTRAINT PK_Questions PRIMARY KEY,
        Question NVARCHAR(1000) NOT NULL,
        ChoiceA NVARCHAR(500) NOT NULL,
        ChoiceB NVARCHAR(500) NOT NULL,
        ChoiceC NVARCHAR(500) NOT NULL,
        ChoiceD NVARCHAR(500) NOT NULL,
        Answer TINYINT NOT NULL,
        Explanation NVARCHAR(MAX) NOT NULL CONSTRAINT DF_Questions_Explanation DEFAULT N'',
        CONSTRAINT CK_Questions_Answer CHECK (Answer BETWEEN 0 AND 3)
    );
END;
GO
