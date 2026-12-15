# Project Spec: Subject Quiz App

Student: Tan Shi Wei | Approved by instructor: pending

## What the app is for
An assignment project for practicing subject questions in a Quizizz-inspired quiz. It supports custom questions, scoring, power-ups, and match results saved in the browser.

## Features
1. Question bank and home page
   - Check: Home shows Start Quiz, Question Bank, points, Match History, and Power-Up Shop.
   - Check: Starter questions load from the Microsoft SQL Server database, and custom questions can be added and deleted through the server.
2. Timed quiz and scoring
   - Check: A quiz uses up to 20 questions with a 30-second timer and four colored answer choices.
   - Check: Correct answers earn speed-based points and a 120-point streak bonus; wrong answers and timeouts reset the streak.
3. Points and power-ups
   - Check: Points and owned power-ups persist in localStorage; shop purchases deduct the listed cost.
   - Check: 50/50, Freeze Time, and 2x Points each work once per session under their stated rules.
4. Results and review
   - Check: Solo quiz results show a leaderboard podium with dynamic AI bot scores; room games show only joined room players.
   - Check: Review highlights correct answers green and wrong answers red; Quit and Rematch work.
5. Room code multiplayer
   - Check: Players can create, edit (update), and delete a 4-digit room code (e.g., 1234), and friends can join the room to play and appear on the leaderboard.
6. Match History enhancements & 2D Character Designer
   - Check: Match History shows newest matches first (e.g., Match 24 at top), displays only the top 5 with a Show More/Hide toggle, and lets players delete entries.
   - Check: Players can design a 2D SVG character (handsome male / pretty female styles, skin tones: beige/brown/dark brown, optional hat/glasses/shoes, mandatory gender/top/bottom before starting a quiz).
7. Account Auth (Register/Login/Forgot Password) & Profile Settings
   - Check: Register (name, email, password, confirm password), Login (email, password, links to Register & Forgot Password), and Forgot Password OTP flow work via localStorage.
   - Check: Top-right Profile button opens Profile settings (edit name, email, phone, avatar; Dark Mode black background toggle; custom Logout confirmation modal).
8. Lesson Practice Question Bank
   - Check: Lessons opens from the Home Hero button and contains 20 easy and hard multiple-choice questions with instant feedback.
   - Check: Lesson questions can be edited or deleted, and edits persist in localStorage.
   - Check: Players can add lesson questions with four choices and a correct answer; new questions persist in localStorage.
## Not in this version
- Online multiplayer and backend accounts.
