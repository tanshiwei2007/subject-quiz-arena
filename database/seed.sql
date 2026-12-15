USE SubjectQuizArena;
GO

IF NOT EXISTS (SELECT 1 FROM dbo.Questions)
BEGIN
    INSERT INTO dbo.Questions (Question, ChoiceA, ChoiceB, ChoiceC, ChoiceD, Answer, Explanation)
    VALUES
        (N'What is 8 + 7?', N'14', N'15', N'16', N'17', 1, N'Add 8 and 7 to get 15.'),
        (N'Which keyword declares a constant in C#?', N'var', N'let', N'const', N'static', 2, N'The const keyword declares a value that cannot be changed.'),
        (N'How many sides does a hexagon have?', N'Five', N'Six', N'Seven', N'Eight', 1, N'A hexagon has six sides.');
END;
GO
