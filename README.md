# 🚗 Driver's Seat

A study app for the California driver's permit (knowledge) test, with animated road scenes and optional AI help.

**Test → Study → Retest.** Take the visual test, study the rules you missed, then try those scenes again. Progress is saved in your browser.

## What is inside

**Visual driving test** (`test.html`)
- 24 animated scenes seen from the driver's seat
- Practice mode with feedback after each choice, and exam mode that shows results at the end
- A results page that lists the scenes you missed, with links to the matching lessons

**Study book** (`index.html`)
- 17 chapters and a test day checklist
- Animated lesson scenes, short video recaps, a 3D scene explorer and bookmarks
- 180 text questions, chapter quizzes and a 36-question mock test

**AI help** (needs a Gemini API key on the server)
- Explain this answer
- Ask the Instructor chat, with four styles: Fast, Coach, CA Law and Drill
- A 3-day study plan based on the scenes you missed
- Chapter readiness check
- Gemini voice for reading answers aloud, and spoken questions through the microphone
- A short summary of official DMV news
- AI panels in English, Vietnamese or Chinese (study text is in English)

Without a key, the test and study book still work and the AI buttons stay hidden.

## Run it

Needs Node.js 22 or newer.

```bash
npm install --legacy-peer-deps
npm run dev
```

Then open http://localhost:3000.

To turn on the AI features, create a `.env` file with `GEMINI_API_KEY=your-key`. In Google AI Studio the key is added for you. The key stays on the server and is never put in page code. `.env` files are ignored by git.

The models in `server.ts` were chosen from Gemini's free tier. Free tier limits apply and can change.

## Built with

HTML, CSS and JavaScript for the pages, TypeScript and Express for the AI server, Vite, Three.js and the Gemini API. Made with help from AI coding tools.

## Please note

This is a personal study project. It is not made or endorsed by the California DMV, and it does not cover every possible test question. Check rules in the official [California Driver's Handbook](https://www.dmv.ca.gov/portal/handbook/california-driver-handbook/). AI answers can be wrong.
