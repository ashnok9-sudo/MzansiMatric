# MzansiMatric

Free study tools for South African Matric learners: flashcards with spaced repetition, quizzes with marks,
notes, read-aloud, and an optional AI tutor. **No account, no ads, no subscription, no server.** Everything is
saved on the learner's own device, and it works offline after the first visit.

## Why it is built this way
* **It works without AI.** Learners can type or paste their own cards, use the 3 starter sets, take quick quizzes
  made from their own cards, and listen to their notes. Nothing needs a key.
* **AI is a bonus, not a requirement.** Google and Groq only allow account holders aged **18+**, and Google's
  terms also forbid apps that are likely to be used by under-18s. So the app never ships a shared key and never
  makes AI the only way in. Anyone eligible can add their own key; under-18s are told to ask a parent, guardian or
  teacher, or to use no AI / Ollama on their own computer.
* **Share once, help many.** One person makes a set and shares a link, code or file. Classmates get it free,
  with no key. Progress, chat and keys are never included.

## Put it online for free (GitHub Pages), about 5 minutes
1. Sign in at https://github.com, press **+ → New repository**, name it `mzansimatric`, choose **Public**, **Create**.
2. Press **uploading an existing file**. Open the unzipped `MzansiMatric` folder, select **everything inside it**
   (the `css`, `js`, `tests` folders and all files) and drag it onto the page. Press **Commit changes**.
3. Open **Settings → Pages**. Under *Build and deployment*, choose **Deploy from a branch**, branch **main**,
   folder **/ (root)**, then **Save**.
4. After a minute your app is live at `https://YOUR-NAME.github.io/mzansimatric/`. Send that link to your class.
5. On a phone, open the link and choose **Add to Home Screen** to install it like an app.

To update later: upload the changed files the same way and commit. The app refreshes itself.

## Turning on AI (optional, 18+)
**Settings → AI helper**. Pick a service, paste your key, press **Test connection**.
* **Google Gemini:** key from aistudio.google.com. The app asks Google which models your key can use and picks the
  newest Flash model itself, so it keeps working when Google renames models. It can also read photos of notes.
* **Groq or any OpenAI-compatible service:** key from console.groq.com (or OpenRouter). Press Test to list models.
* **Ollama on your own computer:** no account. Install Ollama, run `ollama pull llama3.2`, and start it with
  `OLLAMA_ORIGINS=*` so the website may talk to it.

Free allowances and model names change. Check the provider's page. If you see "free allowance used up", wait a bit.

## Privacy
No analytics, no cookies, no accounts. Study sets live in the browser's local storage. The AI key is stored
separately, only sent to the provider you chose, and is never included in backups or shared sets.
Note for AI users: free tiers can be reviewed by the provider's staff, so never type personal details.

## Files
```
index.html            the page            css/styles.css   the look
js/core.js            storage, spaced repetition, quiz maker, sharing
js/ai.js              optional AI (Gemini, OpenAI-compatible, Ollama), prompts with CAPS rules
js/starter.js         3 hand-written starter sets
js/app.js             all screens
sw.js, manifest       offline + install        icon*.png/svg
tests/unit.test.js    engine + AI tests (node --test tests/unit.test.js)
tests/e2e.py          real-browser test of every feature (needs: pip install playwright)
```

## Content accuracy
Starter sets were written from CAPS wording but **must be checked against your textbook**. AI can be wrong.
Not affiliated with, or endorsed by, the Department of Basic Education.

## Support lines shown in the Help page
SADAG 0800 567 567 · Childline 116 · Lifeline 0861 322 322 (free, 24 hours).
