---
title: "20 Questions vs. an AI Bot"
course: "CSE 165 3D User Interaction"
order: 3
blurb: "A game of 20 Questions played against an AI bot that answers by voice or text."
image: "/assets/img/projects/twenty-questions.svg"
imageAlt: "Speech bubble and question mark representing a voice-driven guessing game"
skills: ["Voice input", "AI integration", "C++"]
---
A game of 20 Questions played against an AI bot. The bot thinks of a random noun, and the player can speak or type a yes-or-no question. The bot answers accordingly and gives hints when asked.

What was implemented:

- Voice input: the user's speech is turned into JSON for the AI to interpret
- Gestures from the AI bot reacting to questions for a more immersive experience
- A virtual keyboard tied to JSON so the AI can answer typed questions
