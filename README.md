# TAS - Terms Acceptance Services

**A free Chrome extension that reads Terms of Service and Privacy Policies for you, explains them in plain English, and warns you about risky clauses before you sign up.**

Built for #BuildHybridAI 2026 with Firebase AI Logic hybrid inference.

## The problem

Almost nobody reads a privacy policy before clicking "I agree", and the ones that do rarely understand what they just agreed to. Clauses about selling personal data, cross-site tracking, automatic renewals, and giving up the right to sue are buried in dense legal language.

## What TAS does

- **Detects policy pages automatically.** When you land on a Terms or Privacy Policy page, TAS scans it right away.
- **Instant red-flag alerts.** A fast keyword scanner flags data selling, third-party sharing, tracking, sensitive data, auto-renewal, arbitration and class-action waivers, indefinite retention, children's data, and unilateral policy changes. The toolbar icon shows the number of flags and an in-page banner warns you. This works even if the AI is unavailable.
- **Plain-English AI analysis.** Click "Analyze this page" for a short summary, an overall risk level (low, medium, high), and color-coded flags. Each flag includes the exact quote from the policy and a plain-English explanation.
- **Private by default.** When your browser supports it, the analysis runs on-device with Gemini Nano, so the page text never leaves your computer. If on-device AI is not available, or the policy is too long for the local model, TAS falls back to the cloud. A badge in the panel always tells you where the analysis ran.

## How we use Firebase AI Logic (hybrid inference)

- `src/ai/model.ts` initializes Firebase, Firebase App Check, and Firebase AI Logic using the Firebase JS SDK (`firebase/ai`).
- `src/ai/analyzePolicy.ts` exports `analyzePolicy(text)`, which runs hybrid inference: it prefers the on-device Gemini Nano model through Chrome's Prompt API and falls back to a cloud Gemini model through Firebase AI Logic when the local model is unavailable or the text is too long. The result includes `ranOn: "on-device" | "cloud"`, which the UI shows as a badge.
- `src/ui/main.js` calls `analyzePolicy()` when the user clicks the button in the side panel, which also satisfies Chrome's requirement that on-device inference starts from a user interaction.
- Firebase App Check protects the AI calls. Debug tokens are used for local and judging builds.

## Requirements

- Desktop Chrome **139 or higher**.
- Node.js 18 or higher and npm.
- A Firebase project with Firebase AI Logic enabled (Gemini Developer API).
- For on-device AI: enable `chrome://flags/#prompt-api-for-gemini-nano-multimodal-input` and relaunch Chrome. The model downloads on first use and needs several GB of free disk space. Without it, TAS still works and falls back to the cloud.

## Setup and testing

1. Clone the repo and install dependencies:

        git clone https://github.com/Slothington111/Terms-Acceptance-Services.git
        cd Terms-Acceptance-Services
        npm install

2. Create your Firebase config. We do not commit our own keys. Copy `src/firebase-config.example.js` to `src/firebase-config.js` and fill in the values from your own Firebase project (Project settings > Your apps > Web app). In the Firebase console, open AI Logic and enable the Gemini Developer API.

3. Build the extension:

        npm run build

4. Load it in Chrome: open `chrome://extensions`, turn on **Developer mode**, click **Load unpacked**, and select the `dist` folder.

5. Register an App Check debug token. Open the TAS side panel, right-click inside it, choose Inspect, and open the Console. Find the line `Firebase App Check debug token:` and copy the token. In the Firebase console go to App Check > Apps > your web app > Manage debug tokens, and add it.

6. Try the demo pages in the `demo` folder. Either enable "Allow access to file URLs" for TAS in `chrome://extensions` and open the files directly, or serve them:

        npx vite demo --port 3000

    - `demo/signup.html` is a fake signup page.
    - `demo/privacy.html` is a short fake privacy policy. It runs on-device when Gemini Nano is available.
    - `demo/privacy-long.html` is a long fake privacy policy. It is routed to the cloud.

7. Open a demo policy page and reload it. A red banner and a toolbar badge appear. Click the TAS icon to open the side panel, then click **Analyze this page**. The quick keyword results appear instantly, then upgrade to the AI analysis with a badge showing "Analyzed on-device" or "Analyzed in the cloud".

The keyword scanner and the alerts work without any Firebase setup. The AI analysis needs the Firebase config above.

## Project structure

    public/            Extension files copied as-is: manifest.json, background.js, content.js, scanner.js
    src/ai/            Firebase AI Logic: model.ts, analyzePolicy.ts
    src/ui/            Side panel UI (main.js)
    sidepanel.html     Side panel page
    demo/              Fake signup and privacy policy pages for testing
    vite.config.mjs    Build config

## Built during the hackathon

TAS is a new project created during the submission period. We used Vite, the Firebase JS SDK, and an AI coding assistant (Claude) for help with code. Everything else is original work. The demo pages describe a fictional company and use no real brands.

## Known limitations

- On-device inference in Chrome currently supports single-turn text generation, which is what TAS uses.
- On-device AI works only on desktop Chrome 139+ and needs a one-time model download.
- The keyword scanner is English only.
- TAS explains policies but is not legal advice.

## License

Apache License 2.0. See `LICENSE`.

## Team

- [Mohammed Hamim] - AI and Firebase
- [Aqdas Khan] - Extension and UI