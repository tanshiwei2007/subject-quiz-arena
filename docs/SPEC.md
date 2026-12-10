# Project Spec: Subject Quiz App

Student: Tan Shi Wei | Approved by instructor: pending

## What the app is for
An assignment project for practicing subject questions in a Quizizz-inspired quiz. It supports custom questions, scoring, power-ups, and match results saved in the browser.

## Features
1. Question bank and home page
   - Check: Home shows Start Quiz, Question Bank, points, Match History, and Power-Up Shop.
   - Check: Twenty built-in sample questions load, and custom questions can be added and deleted.
2. Timed quiz and scoring
   - Check: A quiz uses up to 20 questions with a 30-second timer and four colored answer choices.
   - Check: Correct answers earn speed-based points and a 120-point streak bonus; wrong answers and timeouts reset the streak.
3. Points and power-ups
   - Check: Points and owned power-ups persist in localStorage; shop purchases deduct the listed cost.
   - Check: 50/50, Freeze Time, and 2x Points each work once per session under their stated rules.
4. Results and review
   - Check: Results show a leaderboard podium with sample leaderboard bots and save match placements to history.
   - Check: Review highlights correct answers green and wrong answers red; Quit and Rematch work.
5. Room code multiplayer and AI mode
   - Check: Players can create, edit (update), and delete a 4-digit room code (e.g., 1234), and friends can join the room to play and appear on the leaderboard.
   - Check: Players can choose "Play vs AI" where an AI generator creates 1-20 questions and competes on the leaderboard.
## Not in this version
- Online multiplayer, backend accounts, or server-based storage.
