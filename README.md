<div align="center">
  <h1>🚀 FutureMe AI</h1>
  <p><strong>Meet the version of you who already made it.</strong></p>

  <p>
    <img src="https://img.shields.io/badge/Netlify-Serverless-00C7B7?style=for-the-badge&logo=netlify" alt="Netlify Serverless" />
    <img src="https://img.shields.io/badge/Google_Gemini-Flash_Latest-4285F4?style=for-the-badge&logo=google" alt="Google Gemini" />
    <img src="https://img.shields.io/badge/Frontend-Vanilla_JS-F7DF1E?style=for-the-badge&logo=javascript" alt="Vanilla JS" />
  </p>
</div>

<br />

FutureMe is a highly advanced, AI-powered personal reflection application. It acts as a bridge between a user's current struggles and their future ambitions by generating highly personalized, emotionally intelligent, and actionable advice from their "future self" using the **Gemini AI Model**.

---

## ⚡ High-Performance Architecture

FutureMe leverages a modern, low-latency stack designed to run flawlessly with zero lag or errors:

- **Edge-Ready Serverless Backend:** Powered by `serverless-http` and **Netlify Functions**. The backend spins up on demand, drastically reducing latency and ensuring high availability without maintaining a persistent server.
- **Google Gemini Integration:** Utilizes the lightweight `gemini-flash-latest` model for near-instantaneous, high-quality text generation. 
- **DOM Optimization:** The frontend avoids heavy frameworks in favor of Vanilla JavaScript (`script.js`). Animations are driven by the GPU using native `IntersectionObserver`, ensuring a buttery-smooth 60fps scrolling experience.
- **Apple-Grade UI/UX:** Glassmorphism (`backdrop-filter`), dynamic CSS variables, and fluid typography create a premium, Cupertino-inspired aesthetic.

## ✨ Core Features

1. **Intelligent Reflection Generation:** Parses user inputs (age, struggles, one-year vision) to generate a structured JSON payload containing a primary message, habit suggestions, warnings, and a daily mantra.
2. **Context-Aware Dynamic Chat:** An ongoing dialogue system that retains conversation history and user profiles, allowing users to ask their "future self" highly specific questions.
3. **Typing Indicators & Auto-Scroll:** Implements human-like typing delays, polished loading states, and dynamic auto-scrolling to maintain immersion.
4. **Resilient Error Handling:** The backend catches all Google API timeouts and malformed JSON payloads, guaranteeing a clean fallback response to the frontend without crashing.

---

## 📂 Project Structure

```text
futureme/
├── frontend/                  # Static Assets (Deployed directly to CDN)
│   ├── index.html             # Main entry point with semantic markup
│   ├── style.css              # Custom CSS Design System
│   └── script.js              # DOM Manipulation, Fetch API, and Animations
├── netlify/
│   └── functions/
│       └── api.js             # Express.js wrapped in a Netlify Serverless Handler
├── .env.example               # Example Environment Variables
├── netlify.toml               # Netlify routing and build configuration
└── package.json               # Backend dependencies (express, @google/generative-ai)
```

---

## 🚀 Deployment Guide (Netlify)

This project is meticulously configured for a one-click serverless deployment on Netlify.

### 1. Local Development
To run this highly advanced architecture locally, you will need the Netlify CLI.

```bash
# Install Netlify CLI globally
npm install -g netlify-cli

# Install project dependencies
npm install

# Start the local development server (Simulates AWS Lambda/Netlify Functions)
netlify dev
```

### 2. Environment Configuration
The backend strictly requires a Gemini API key. Create a `.env` file at the root of the project:

```bash
GEMINI_API_KEY=your_gemini_api_key_here
```

### 3. Production Deployment
To push this code to production with zero downtime:

```bash
netlify deploy --prod --build
```
*Note: Ensure you have added the `GEMINI_API_KEY` to your Netlify Environment Variables in the site dashboard.*

---

## 📡 API Reference

All requests are internally routed via `netlify.toml` from `/api/*` to `/.netlify/functions/api/*`.

### `POST /api/generate-futureme`
Generates the initial structured advice.
- **Body:** `{ name, age, goal, struggle, oneYearVision, tone }`
- **Response:** `200 OK` (Returns strict JSON containing `message`, `futureIdentity`, `nextMoves`, `habit`, `warning`, `mantra`)

### `POST /api/chat-futureme`
Maintains a dynamic chat history for continuous conversation.
- **Body:** `{ userProfile, chatHistory, question }`
- **Response:** `200 OK` (Returns plain text advice based on context)

---

<div align="center">
  <i>Engineered by Bhagya Prasad</i>
</div>
