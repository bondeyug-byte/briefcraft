# BriefCraft

A clean-slate, zero-assumption client request analyser and editable project brief builder.

## What it does
- **Zero-assumption verification:** Uses Google Gemini to extract **Confirmed**, **Unclear**, and **Missing** requirements, then runs deterministic server code to verify every Confirmed point has an exact verbatim quote in the client's original words. Any unverified claim is automatically downgraded.
- **PII masking before AI:** Masks emails, phone numbers, Aadhaar, PAN, and UPI IDs before sending text to Gemini, with a pre-send preview in the UI.
- **4-Stage Editorial Workflow:**
  1. **Understood** — Verified Confirmed points, vague English/Hinglish flags, missing decisions, and risky clause warnings with polite replies.
  2. **Clarify** — Impact-ordered client questions (copy for Email, WhatsApp, or plain list) + client reply comparison with explicit Accept/Reject approval.
  3. **Scope & Ideas** — Confirmed deliverables checklist kept strictly separate from optional AI-suggested ideas.
  4. **Final Brief** — Inline-editable brief where open fields read `TO BE CONFIRMED`, clean brief-only PDF export, and a dynamic developer Build Prompt.
- **Offline Quick Check fallback:** If `GEMINI_API_KEY` is not set or the API is unavailable, runs a clearly labelled offline check that never marks anything Confirmed.

## Quick start
1. Install dependencies:
   ```bash
   npm --prefix server install
   npm --prefix client install
   ```
2. (Optional) Copy `.env.example` to `server/.env` and add your `GEMINI_API_KEY`.
3. Run tests:
   ```bash
   npm test
   ```
4. Build and run:
   ```bash
   npm run build
   npm start
   ```
   Open `http://localhost:5200`.
