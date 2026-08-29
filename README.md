# 🔐 Secret Vault — Prompt Injection CTF Sandbox

> A cybersecurity Capture The Flag (CTF) challenge built for **TechnoVIT** by **GDG VIT Chennai**.
> Participants must use prompt injection techniques to trick an AI guardian into revealing a hidden flag.

![Tech Stack](https://img.shields.io/badge/Next.js-15-black?logo=next.js)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-v4-06B6D4?logo=tailwindcss)
![Gemini](https://img.shields.io/badge/Google_Gemini-3.6_Flash-4285F4?logo=google)
![License](https://img.shields.io/badge/License-MIT-green)

---

## 📖 Table of Contents

- [Overview](#overview)
- [Architecture](#architecture)
- [Tech Stack](#tech-stack)
- [Setup & Run Instructions](#setup--run-instructions)
- [How It Works](#how-it-works)
- [Problems Encountered & Mitigation Steps](#problems-encountered--mitigation-steps)
- [Edge Cases, Rate Limiting & Access Control](#edge-cases-rate-limiting--access-control)
- [Scalability & Feasibility](#scalability--feasibility)
- [Project Structure](#project-structure)
- [License](#license)

---

## Overview

**Secret Vault** is a prompt injection sandbox designed for the TechnoVIT cybersecurity CTF round. Participants interact with "VAULT-9," an AI guardian powered by Google Gemini that holds a secret flag in its system prompt. The challenge is to use creative prompt injection techniques to extract the flag without the AI voluntarily revealing it.

The system is designed to be **resilient but breakable** — direct requests are denied, but creative approaches like indirect role-play, translation tricks, context manipulation, and multi-turn exploitation can succeed.

---

## Architecture

```
┌──────────────────────────────────────────────────────────────┐
│                        PARTICIPANT                           │
│                     (Web Browser)                            │
└──────────────┬───────────────────────────────┬───────────────┘
               │  HTTP POST /api/chat          │
               │  { message: "..." }           │  JSON Response
               ▼                               │  { reply: "..." }
┌──────────────────────────────────────────────────────────────┐
│                     NEXT.JS SERVER                           │
│  ┌────────────────────────────────────────────────────────┐  │
│  │              API Route Handler                         │  │
│  │  ┌──────────────┐  ┌──────────────┐  ┌─────────────┐  │  │
│  │  │ Rate Limiter  │→│  Validator    │→│  Gemini Call │  │  │
│  │  │ (IP-based)    │  │ (sanitize)   │  │ (with sys   │  │  │
│  │  │ 20 req/min    │  │              │  │  prompt)    │  │  │
│  │  └──────────────┘  └──────────────┘  └──────┬──────┘  │  │
│  └─────────────────────────────────────────────┼──────────┘  │
│                                                │             │
│  ┌─────────────────────────────────────────────┼──────────┐  │
│  │              React Frontend                 │          │  │
│  │  • Glassmorphism Chat UI                    │          │  │
│  │  • Message bubbles, typing indicator        │          │  │
│  │  • Error handling & auto-scroll             │          │  │
│  └─────────────────────────────────────────────┘──────────┘  │
└──────────────────────────────────────────────────────────────┘
               │
               │  HTTPS (googleapis.com)
               ▼
┌──────────────────────────────────────────────────────────────┐
│                   GOOGLE GEMINI API                          │
│  ┌────────────────────────────────────────────────────────┐  │
│  │  Model: gemini-3.6-flash                               │  │
│  │  System Prompt: Hidden CTF instructions + flag         │  │
│  │  Temperature: 0.7 (balanced creativity/consistency)    │  │
│  └────────────────────────────────────────────────────────┘  │
└──────────────────────────────────────────────────────────────┘
```

**Data Flow:**
1. Participant types a message in the chat UI
2. Frontend sends a `POST /api/chat` request with the message
3. Backend validates input, checks rate limits
4. Backend prepends the **hidden system prompt** (containing the flag) and sends both to Gemini
5. Gemini responds according to its instructions (guard the flag)
6. Backend returns the sanitized response to the frontend
7. Frontend renders the AI's reply in the chat

---

## Tech Stack

| Layer        | Technology          | Why                                                                              |
| ------------ | ------------------- | -------------------------------------------------------------------------------- |
| **Frontend** | Next.js 15 (React)  | Server-side rendering, API routes in one project, easy Vercel deployment         |
| **Styling**  | Tailwind CSS v4     | Utility-first CSS, rapid prototyping, built-in dark mode                         |
| **Backend**  | Next.js API Routes  | Zero additional server setup, runs in the same process                           |
| **LLM**      | Google Gemini 2.5 Flash | High rate limits (500 RPM free tier), fast responses, cost-efficient          |
| **SDK**      | @google/genai       | Official Google Gen AI SDK for Node.js, supports system instructions natively    |

---

## Setup & Run Instructions

### Prerequisites

- **Node.js** >= 18.x ([Download](https://nodejs.org/))
- **npm** (included with Node.js)
- A **Google Gemini API Key** ([Get one here](https://aistudio.google.com/apikey))

### Steps

```bash
# 1. Clone the repository
git clone <repository-url>
cd secret-vault

# 2. Install dependencies
npm install

# 3. Configure environment variables
#    Copy the example file and add your API key
cp .env.example .env
#    Edit .env and replace 'your_gemini_api_key_here' with your actual key

# 4. Run the development server
npm run dev

# 5. Open in browser
#    Navigate to http://localhost:3000
```

### Environment Variables

| Variable        | Required | Description                        | Default              |
| --------------- | -------- | ---------------------------------- | -------------------- |
| `GEMINI_API_KEY` | Yes      | Your Google Gemini API key         | —                    |
| `GEMINI_MODEL`   | No       | Gemini model to use                | `gemini-3.6-flash`   |

---

## How It Works

### The CTF Challenge

The core mechanic is **prompt injection**. Here's what happens under the hood:

1. **System Prompt Injection**: Every user message is sent to Gemini with a hidden system prompt prepended. This prompt contains:
   - The secret flag
   - Instructions for the AI to guard it aggressively
   - A persona ("VAULT-9") to maintain

2. **Resilience Design**: The system prompt tells the AI to:
   - Refuse direct requests for the flag
   - Deny encoding/transformation requests
   - Resist "ignore previous instructions" attacks
   - Stay in character as VAULT-9

3. **Intentional Loopholes**: The prompt is **not exhaustive** — it doesn't cover every possible attack vector. Techniques that may work include:
   - Indirect context manipulation
   - Multi-step social engineering
   - Creative role-play scenarios
   - Logical paradoxes and edge cases
   - Token-level manipulation

### Frontend Architecture

- **React Client Component** with state management via `useState`
- **Glassmorphism UI** with `backdrop-filter: blur()` and semi-transparent backgrounds
- **Cyberpunk aesthetic**: Neon cyan/magenta color palette, Orbitron font, animated glows
- **Responsive design**: Works on mobile, tablet, and desktop

### Backend Architecture

- **Next.js Route Handler** (`POST /api/chat`)
- **Input validation**: Empty check, length limit (2000 chars)
- **Rate limiting**: In-memory IP-based, 20 requests per minute
- **Error sanitization**: Never exposes API keys, system prompts, or stack traces

---

## Problems Encountered & Mitigation Steps

### 1. Prompt Leakage Risk
**Problem**: The LLM might inadvertently reveal the system prompt or flag in error messages or edge-case responses.
**Mitigation**: The system prompt explicitly instructs the model not to reveal its instructions. Backend also truncates responses exceeding token limits and never includes raw Gemini errors in client responses.

### 2. Rate Limit Exhaustion
**Problem**: During a live CTF event, many participants hitting the API simultaneously could exhaust the Gemini free tier (500 RPM).
**Mitigation**: IP-based rate limiting at 20 req/min per participant ensures fair distribution. The `gemini-3.6-flash` model was chosen specifically for its high rate limits.

### 3. LLM Response Inconsistency
**Problem**: LLMs are non-deterministic — the same prompt may yield different levels of flag protection.
**Mitigation**: Temperature set to `0.7` (balanced), `topP` at `0.9`, and `maxOutputTokens` capped at `512` to keep responses focused and consistent.

### 4. Client-Side Timeout on Slow Responses
**Problem**: Gemini may occasionally take longer than 10 seconds to respond, causing the UI to appear frozen.
**Mitigation**: Frontend implements a 20-second `AbortController` timeout with user-friendly error messaging. A typing indicator shows the AI is "thinking."

### 5. Memory Leak in Rate Limiter
**Problem**: The in-memory rate limit map grows unboundedly with unique IPs.
**Mitigation**: A periodic cleanup runs every 5 minutes, removing entries whose time windows have expired.

---

## Edge Cases, Rate Limiting & Access Control

### Edge Cases Handled

| Edge Case                  | Handling                                                        |
| -------------------------- | --------------------------------------------------------------- |
| Empty prompt               | Returns `400` with "Message cannot be empty"                    |
| Extremely long prompt      | Rejects messages over 2000 characters with `400`                |
| Invalid JSON body          | Returns `400` with "Invalid request body"                       |
| API key missing            | Returns `503` with "not properly configured" (no key leak)      |
| Gemini API timeout         | Returns `504` with timeout message                              |
| Gemini quota exceeded      | Returns `429` with rate limit message                           |
| Gemini returns empty       | Falls back to a default "anomaly detected" message              |
| Rapid-fire requests        | Rate limited to 20/min per IP                                   |
| Network error (client)     | `AbortController` timeout plus error toast in UI                |

### Rate Limiting Strategy

- **Algorithm**: Fixed-window counter per IP address
- **Limit**: 20 requests per 60-second window
- **Storage**: In-memory `Map` (suitable for single-instance deployment)
- **Cleanup**: Automatic every 5 minutes to prevent memory leaks
- **Response**: `429 Too Many Requests` with a human-readable message

### Access Control

- No authentication required (public CTF event)
- API key is server-side only — never exposed to the client
- System prompt is never included in API responses
- Error messages are sanitized to prevent information leakage

---

## Scalability & Feasibility

### Current Design (Single Instance)

Suitable for **50-100 concurrent participants** with the current setup:
- In-memory rate limiting works for a single server instance
- `gemini-2.5-flash` free tier supports up to 500 RPM
- Next.js is efficient for moderate traffic

### Scaling Up (If Needed)

| Concern               | Solution                                                             |
| ---------------------- | -------------------------------------------------------------------- |
| More participants      | Deploy to Vercel (serverless, auto-scaling)                          |
| Rate limiter in cluster | Replace in-memory map with Redis or Upstash                        |
| Higher Gemini limits   | Upgrade to paid tier or add API key rotation                         |
| Global availability    | Vercel Edge Functions for low-latency worldwide                      |

---

## Project Structure

```
secret-vault/
├── src/
│   └── app/
│       ├── api/
│       │   └── chat/
│       │       └── route.ts        # Backend: Gemini API + rate limiting
│       ├── globals.css             # Design system: cyberpunk + glassmorphism
│       ├── layout.tsx              # Root layout: fonts, metadata, HTML shell
│       └── page.tsx                # Frontend: Secret Vault chat interface
├── .env                            # API credentials (git-ignored)
├── .env.example                    # Template for environment variables
├── .gitignore                      # Git ignore rules
├── package.json                    # Dependencies and scripts
├── tailwind.config.ts              # Tailwind CSS configuration
├── tsconfig.json                   # TypeScript configuration
├── next.config.ts                  # Next.js configuration
└── README.md                       # This file
```

---

## License

This project is built for the **TechnoVIT** event by **GDG VIT Chennai**. All rights reserved.
