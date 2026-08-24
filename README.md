# AI Khata Book

**Live Demo:** [https://ai-khata-book.onrender.com](https://ai-khata-book.onrender.com)

A smart, AI-powered digital ledger (Khata) that uses voice recognition to automatically log transactions.

## Features
- **Voice Recognition:** Speak in Hindi to log transactions (e.g., "Rahul ne 500 udhaar liye").
- **AI Processing:** Integrates with Google Gemini to extract intent (Create/Update), Name, Amount, and Type (Udhaar/Paid) directly from natural speech.
- **Database:** Connects to Supabase to instantly save and persist transaction records.
- **Dynamic Dashboard:** A front-end interface built with HTML/JS to view and manage transactions.

## Technologies
- Node.js & Express
- Web Speech API
- Google Generative AI (Gemini 2.5 Flash)
- Supabase

---
*Note: This repository requires a `.env` file containing `SUPABASE_URL`, `SUPABASE_ANON_KEY`, and `GEMINI_API_KEY` to run correctly.*
