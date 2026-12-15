"""End-to-end test in a real browser. Run: python3 -m http.server 8123 (in the app folder) then python3 tests/e2e.py"""
import json, re, sys
from playwright.sync_api import sync_playwright, expect

BASE = "http://localhost:8123/"
problems = []

def fake_gemini(route):
    url, req = route.request.url, route.request
    if "/models?" in url:
        return route.fulfill(status=200, content_type="application/json", body=json.dumps({"models": [
            {"name": "models/gemini-3.8-flash", "supportedGenerationMethods": ["generateContent"]}]}))
    body = json.loads(req.post_data or "{}")
    prompt = body["contents"][0]["parts"][-1]["text"]
    assert req.headers.get("x-goog-api-key") == "TESTKEY", "key must be sent as a header"
    assert "TESTKEY" not in url
    if "Write 12 flashcards" in prompt or "flashcards from the material" in prompt:
        out = [{"front": f"AI card {i}", "back": f"AI answer {i}", "hint": "h"} for i in range(1, 7)]
    elif "practice questions" in prompt:
        out = [{"type": "mcq", "marks": 2, "question": "AI question?", "options": ["w", "x", "y", "z"], "correct_answer": "B", "memo": "because x"},
               {"type": "written", "marks": 4, "question": "AI written?", "correct_answer": "ans", "memo": "1 mark each"}]
    elif "study summary" in prompt:
        out = {"overview": "AI overview text", "key_definitions": [{"term": "Momentum", "definition": "mass times velocity"}], "core_concepts": [{"heading": "Conservation", "points": ["Total p constant"]}], "formulas_or_rules": [{"name": "p", "expression": "p = mv", "notes": "vector"}], "exam_tips": ["Choose a positive direction"]}
    elif "Mark this Grade 12 answer" in prompt:
        out = {"score": 3, "max_marks": 4, "verdict": "Nearly there", "mark_breakdown": ["✓ formula", "✗ unit"], "how_to_get_full_marks": "include the unit"}
    elif "10 years old" in prompt:
        out = "Think of a taxi braking: **more time** means a softer stop."
    elif "Learner's question" in prompt:
        out = "Here is a **clear** answer.\n- point one\n- point two"
    else:
        out = "unexpected prompt"
    text = out if isinstance(out, str) else json.dumps(out)
    route.fulfill(status=200, content_type="application/json", body=json.dumps({"candidates": [{"content": {"parts": [{"text": text}]}}]}))

def check(cond, msg):
    print(("PASS " if cond else "FAIL ") + msg)
    if not cond: problems.append(msg)

STUB_TTS = """
window.__spoken = [];
const synth = { speaking:false, getVoices(){ return [{name:'Test ZA', lang:'en-ZA'},{name:'Test GB', lang:'en-GB'}]; },
  speak(u){ window.__spoken.push(u.text); setTimeout(()=>u.onend && u.onend(), 20); }, cancel(){}, pause(){}, resume(){}, addEventListener(){} };
Object.defineProperty(window, 'speechSynthesis', {value: synth, configurable:true});
window.SpeechSynthesisUtterance = function(t){ this.text = t; };
"""

with sync_playwright() as p:
    b = p.chromium.launch()
    ctx = b.new_context(viewport={"width": 1366, "height": 850}, accept_downloads=True)
    ctx.add_init_script(STUB_TTS)
    ctx.route("**/generativelanguage.googleapis.com/**", fake_gemini)
    pg = ctx.new_page()
    pg.on("console", lambda m: problems.append("console: " + m.text) if m.type == "error" else None)
    pg.on("pageerror", lambda e: problems.append("pageerror: " + str(e)))
    pg.goto(BASE); pg.wait_for_selector("h1")

    # --- starter set -> flashcards, keyboard study ---
    pg.click("text=Try a starter set"); pg.wait_for_selector("text=Momentum and Impulse")
    check("10 cards ready" in pg.inner_text("main") or "ready to study" in pg.inner_text("main"), "starter set opens with cards ready")
    pg.click("text=Study now"); pg.wait_for_selector("#btn-flip")
    check("Card 1 of 10" in pg.inner_text("main"), "session starts at card 1 of 10")
    pg.keyboard.press("Space"); pg.wait_for_selector("#btn-knew")
    check("answer" in pg.inner_text(".flash").lower() and pg.locator(".flash-a").count() == 1, "Space reveals the answer")
    pg.keyboard.press("k"); check("Card 2 of 10" in pg.inner_text("main"), "K = knew it moves on")
    pg.keyboard.press("d"); check("Card 3 of 11" in pg.inner_text("main"), "D = still learning works before flipping, and re-queues the card (10 -> 11)")
    pg.screenshot(path="shots/03-flashcard.png")
    for _ in range(7): pg.keyboard.press("k")
    check("Card 10 of 11" in pg.inner_text("main"), "a missed card is added back to the end of the session")
    pg.keyboard.press("k"); check("Card 11 of 11" in pg.inner_text("main"), "the missed card comes back at the end")
    pg.keyboard.press("k"); pg.wait_for_selector("text=Session complete")
    check("You knew" in pg.inner_text("main"), "session summary shown")
    pg.click("text=Back to cards")
    pills = pg.inner_text(".pills")
    check(re.search(r"10\s+Familiar", pills) is not None, "all 10 cards are now Familiar (the missed one was re-learned in the session)")
    check("caught up" in pg.inner_text("main"), "after a session, nothing is due")

    # --- add / edit / delete a card ---
    pg.click("text=Add a card >> nth=0"); pg.fill("#m-front", "Test front"); pg.fill("#m-back", "Test back"); pg.click("button:has-text('Save')")
    check("Test front" in pg.inner_text("main"), "card added")
    pg.click("[aria-label='Edit card: Test front']"); pg.fill("#m-back", "Edited back"); pg.click("button:has-text('Save')")
    pg.click("[aria-label='Edit card: Test front']"); pg.click("button:has-text('Delete')")
    check("Test front" not in pg.inner_text("main"), "card deleted")

    # --- quick quiz (no AI) ---
    pg.click("a.tab-quiz"); pg.click("text=Quick quiz from my flashcards"); pg.wait_for_selector(".opt")
    check(pg.locator(".opt").count() == 4, "quick quiz shows 4 options")
    pg.keyboard.press("1"); pg.wait_for_selector("#btn-next")
    check(pg.locator(".opt.right").count() == 1, "the right answer is highlighted after answering")
    pg.keyboard.press("Enter")
    for _ in range(7):
        pg.keyboard.press("2"); pg.keyboard.press("Enter")
    pg.wait_for_selector("h2:has-text('/')")
    check(re.search(r"\d+ / 8", pg.inner_text("main")) is not None, "quiz results show a score out of 8")
    pg.screenshot(path="shots/04-quiz-results.png")

    # --- set quiz with a written question and self-marking ---
    pg.click("text=Back to quiz home"); pg.click("text=Start quiz (4 questions)")
    for _ in range(4):
        if pg.locator("#qz-answer").count():
            pg.fill("#qz-answer", "F net delta t equals m (vf - vi)"); pg.click("text=Show memo"); pg.click("button:has-text('Full marks')")
            check("4 / 4" in pg.inner_text("main") or "Memo" in pg.inner_text("main"), "written question: memo shown and self-marked")
        elif pg.locator(".opt").count() == 2:
            pg.locator(".opt").first.click()
        else:
            pg.locator(".opt").first.click()
        pg.click("#btn-next")
    pg.wait_for_selector("h2:has-text('/')"); check(True, "set quiz finishes")
    pg.click("text=Back to quiz home")

    # --- notes + listen (stubbed voice) + ask with AI off ---
    pg.click("a.tab-notes"); pg.wait_for_selector("text=My notes"); check("Paper 1" in pg.inner_text("main"), "notes tab shows the notes")
    pg.click("text=Edit >> nth=-1"); pg.fill("#notes-edit", "New notes text"); pg.click("text=Save notes")
    check("New notes text" in pg.inner_text("main"), "notes can be edited")
    pg.click("a.tab-listen"); pg.click("text=Read my flashcards"); pg.wait_for_timeout(2000)
    spoken = pg.evaluate("window.__spoken"); check(len(spoken) >= 2 and "Define momentum" in spoken[0], "read-aloud speaks the flashcards")
    pg.click("text=Stop")
    check("Turn it on in Settings" in pg.inner_text(".dock"), "wide screens dock the tutor beside the cards, and say AI is optional and off")
    pg.evaluate("location.hash = location.hash.replace(/\\/[a-z]+$/, '/ask')"); pg.wait_for_selector(".chat-off")
    check("Turn it on in Settings" in pg.inner_text("main") and pg.locator(".dock").count() == 0, "the Ask tab shows the same message without a duplicate dock")

    # --- share + import in a brand new browser (a classmate) ---
    pg.click("a.tab-cards") if pg.locator("a.tab-cards").is_visible() else pg.evaluate("location.hash = location.hash.replace(/\\/[a-z]+$/, '/cards')"); pg.click("button:has-text('Share')"); pg.wait_for_selector("#m-code")
    code = pg.input_value("#m-code"); check(code.startswith("MM1."), "share code generated")
    with pg.expect_download() as dl: pg.click("text=Download file")
    path = dl.value.path(); data = json.load(open(path)); check(data["kind"] == "set" and len(data["cards"]) >= 10 and "box" not in data["cards"][0], "file export has no progress")
    pg.click("text=Done")
    friend = b.new_context(viewport={"width": 390, "height": 800}); fp = friend.new_page()
    fp.on("pageerror", lambda e: problems.append("friend pageerror: " + str(e)))
    fp.goto(BASE + "#import=" + code); fp.wait_for_selector("text=Add this set?")
    check("Momentum and Impulse" in fp.inner_text(".modal"), "friend sees an import preview from the link")
    fp.click(".modal >> text=Add to my library"); fp.wait_for_selector("text=Flashcards")
    check("Momentum and Impulse" in fp.inner_text("h1"), "friend gets the set")
    fp.screenshot(path="shots/05-friend-mobile-set.png")
    fp.goto(BASE + "#/settings"); fp.reload()
    friend.close()

    # --- settings: turn on AI (fake Gemini), test, create set with AI ---
    pg.goto(BASE + "#/settings"); pg.wait_for_selector("text=AI helper")
    check("18 or older" in pg.inner_text("main"), "age notice is shown before AI setup")
    pg.click("label.prov:has-text('Google Gemini')"); pg.fill("#s-key", "TESTKEY")
    pg.click("text=Test connection"); pg.wait_for_selector(".toast")
    check("gemini-3.8-flash" in pg.inner_text("#toast"), "connection test finds the model")
    pg.screenshot(path="shots/06-settings.png")
    pg.goto(BASE + "#/new"); pg.fill("#f-title", "AI Momentum"); pg.fill("#f-notes", "Momentum is mass times velocity. Impulse equals change in momentum. " * 3)
    pg.fill("textarea[data-bind='draft.bulk']", "Define p :: mass times velocity")
    pg.click("button[type=submit]"); pg.wait_for_selector("text=AI card 1", timeout=15000)
    check("AI card 6" in pg.inner_text("main") and "Define p" in pg.inner_text("main"), "AI cards and typed cards both saved")
    pg.click("a.tab-quiz"); pg.wait_for_selector("text=Start quiz"); check("Start quiz (2 questions)" in pg.inner_text("main"), "AI questions saved")
    pg.click("text=Start quiz (2 questions)")
    for _ in range(2):
        if pg.locator("#qz-answer").count():
            pg.fill("#qz-answer", "my answer"); pg.click("text=Mark it for me"); pg.wait_for_selector("text=3 / 4")
            check("include the unit" in pg.inner_text("main"), "AI marker feedback shown")
        else:
            pg.locator(".opt").nth(1).click(); check("Correct" in pg.inner_text("main"), "AI mcq: letter B maps to option 2")
        pg.click("#btn-next")
    pg.click("text=Back to quiz home")
    pg.click("a.tab-notes"); pg.wait_for_selector("text=My notes"); check("AI overview text" in pg.inner_text("main") and "p = mv" in pg.inner_text("main"), "AI summary rendered")
    pg.click("a.tab-cards"); pg.click("text=Study all"); pg.wait_for_selector("#btn-flip"); pg.click("#btn-flip"); pg.click("text=Explain simply")
    pg.wait_for_selector(".explain"); check("more time" in pg.inner_text(".explain"), "explain simply works")
    pg.screenshot(path="shots/07-set-desktop-with-dock.png")
    pg.click("text=End session")
    pg.fill("#chat-dock", "What is impulse?"); pg.keyboard.press("Enter"); pg.wait_for_selector(".msg.assistant strong")
    check("clear" in pg.inner_text(".msgs") and pg.locator(".msg.assistant li").count() == 2, "tutor chat answers with formatting")

    # --- keyboard/aria basics, dark mode, mobile ---
    pg.goto(BASE + "#/settings"); pg.select_option("select[data-bind='S.settings.theme']", "dark")
    check(pg.evaluate("document.documentElement.dataset.theme") == "dark", "dark mode applies")
    pg.goto(BASE + "#/"); pg.screenshot(path="shots/08-home-dark.png")
    pg.set_viewport_size({"width": 390, "height": 800}); pg.click("article.set-card a >> nth=0")
    pg.screenshot(path="shots/09-set-mobile-dark.png")
    check(pg.evaluate("document.documentElement.scrollWidth <= window.innerWidth + 1"), "no sideways scrolling on a phone")

    # --- data survives a reload; key never in exports ---
    n = pg.evaluate("JSON.parse(localStorage.getItem('mm.data.v1')).sets.length")
    pg.reload(); pg.wait_for_selector("h1"); pg.evaluate("location.hash = '#/'"); pg.wait_for_selector("text=My sets"); check(n >= 2 and pg.locator("article.set-card a.set-link").count() == n, f"{n} sets survive a reload")
    check("TESTKEY" not in pg.evaluate("localStorage.getItem('mm.data.v1')"), "API key is stored separately from study data")
    pg.goto(BASE + "#/settings")
    with pg.expect_download() as dl2: pg.click("text=Download backup")
    check("TESTKEY" not in open(dl2.value.path()).read(), "backup file contains no key")
    b.close()

print("\nPROBLEMS:" if problems else "\nALL CHECKS PASSED", *problems, sep="\n")
sys.exit(1 if problems else 0)
