"""Lightweight browser check for the FoundIt prototype."""
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).parent
SHOTS = ROOT / "shots"
SHOTS.mkdir(exist_ok=True)
URL = "http://127.0.0.1:8000/index.html"

problems = []


def check(cond, message):
    print(("PASS " if cond else "FAIL ") + message)
    if not cond:
        problems.append(message)


def safe_visible(scope, selector, message):
    locator = scope.locator(selector)
    present = locator.count() > 0
    check(present and locator.first.is_visible(), message)
    return locator.first if present else None


def safe_text(scope, selector):
    locator = scope.locator(selector)
    return locator.first.inner_text() if locator.count() else ""


with sync_playwright() as p:
    system_chromium = Path("/usr/bin/chromium")
    browser = p.chromium.launch(executable_path=str(system_chromium) if system_chromium.exists() else None)
    page = browser.new_page(viewport={"width": 1440, "height": 960}, device_scale_factor=1)
    console_errors = []
    page.on("console", lambda m: console_errors.append(m.text) if m.type == "error" else None)
    page.on("pageerror", lambda e: console_errors.append(str(e)))
    page.goto(URL, wait_until="networkidle")
    page.wait_for_timeout(500)

    check(page.locator("header .lang-btn").count() == 0, "header language toggle is removed")
    check(page.locator("#sidebar .lang-btn").count() == 2, "sidebar language toggle remains available")
    check(page.locator("#school-switcher").count() == 0, "sidebar school switcher is removed")
    check("โรงเรียนพิชัย" in page.locator("#page-eyebrow").inner_text(), "Thai school name is Phichai School")
    sidebar = page.locator("#sidebar")
    sidebar_box = sidebar.bounding_box()
    title_box = page.locator("#page-title").bounding_box()
    check(
        sidebar_box["x"] >= 12
        and sidebar_box["y"] >= 12
        and sidebar_box["x"] + sidebar_box["width"] <= 1440 - 12
        and sidebar_box["y"] + sidebar_box["height"] <= 960 - 12,
        "desktop sidebar floats clear of all viewport edges",
    )
    check(
        sidebar.evaluate("el => parseFloat(getComputedStyle(el).borderTopLeftRadius) >= 20"),
        "desktop sidebar has pill-like rounded corners",
    )
    check(
        title_box["x"] >= sidebar_box["x"] + sidebar_box["width"] + 16,
        "main content clears the expanded floating sidebar",
    )
    page.click("#sidebar-toggle")
    page.wait_for_timeout(250)
    collapsed_box = sidebar.bounding_box()
    collapsed_title_box = page.locator("#page-title").bounding_box()
    check(
        collapsed_title_box["x"] >= collapsed_box["x"] + collapsed_box["width"] + 16,
        "main content clears the collapsed floating sidebar",
    )
    check(page.locator("#theme-toggle").is_visible(), "dark-mode toggle remains reachable when sidebar is collapsed")
    check(page.get_by_role("switch", name="โหมดมืด").count() == 1, "collapsed dark-mode toggle keeps its Thai accessible name")
    page.click("#brand-toggle")
    page.wait_for_timeout(250)
    theme_toggle = page.locator("#theme-toggle")
    check(theme_toggle.count() == 1, "sidebar dark-mode switch is available")
    if theme_toggle.count() == 1:
        light_surface = page.locator("body").evaluate("el => getComputedStyle(el).backgroundColor")
        check(
            theme_toggle.get_attribute("role") == "switch" and theme_toggle.get_attribute("aria-checked") == "false",
            "dark-mode switch exposes its initial off state",
        )
        theme_toggle.click()
        page.wait_for_timeout(180)
        dark_surface = page.locator("body").evaluate("el => getComputedStyle(el).backgroundColor")
        check(
            page.locator("html").get_attribute("data-theme") == "dark"
            and theme_toggle.get_attribute("aria-checked") == "true",
            "dark-mode switch activates the dark theme and announces its state",
        )
        check(dark_surface != light_surface, "dark mode changes the page surface palette")
        page.screenshot(path=str(SHOTS / "desktop-board-dark.png"), full_page=True)
        check(page.evaluate("localStorage.getItem('foundit:theme')") == "dark", "dark theme preference is saved")
        page.reload(wait_until="networkidle")
        page.wait_for_timeout(180)
        theme_toggle = page.locator("#theme-toggle")
        check(
            page.locator("html").get_attribute("data-theme") == "dark"
            and theme_toggle.get_attribute("aria-checked") == "true",
            "dark theme preference is restored after reload",
        )
        theme_toggle.click()
        page.wait_for_timeout(180)
        check(
            page.locator("html").get_attribute("data-theme") == "light"
            and theme_toggle.get_attribute("aria-checked") == "false"
            and page.evaluate("localStorage.getItem('foundit:theme')") == "light",
            "switching back restores and saves light mode",
        )
    check(page.locator("#board-grid .report-card").count() == 8, "board renders 8 cards")
    check(page.locator("#page-title").inner_text() == "บอร์ดรายงานสิ่งของ", "Thai board title renders")
    check(page.evaluate("document.documentElement.scrollWidth <= window.innerWidth"), "no horizontal overflow at 1440")
    page.screenshot(path=str(SHOTS / "desktop-board.png"), full_page=True)

    # Search
    page.fill("#search", "ร่ม")
    page.wait_for_timeout(250)
    check(page.locator("#board-grid .report-card").count() == 1, "search narrows to 1 card")
    page.click("#search-clear")
    page.wait_for_timeout(200)
    check(page.locator("#board-grid .report-card").count() == 8, "search clear restores 8 cards")

    # Desktop filter dropdown
    page.click('[data-dropdown="type"] .filter-trigger')
    check(page.locator('[data-dropdown="type"] .menu').is_visible(), "type dropdown opens")
    page.click('[data-dropdown="type"] .menu-item[data-value="missing"]')
    page.wait_for_timeout(200)
    check(page.locator("#board-grid .report-card").count() == 3, "missing filter shows 3 cards")
    check(page.locator("#mobile-filter-count").inner_text() == "1", "active filter count is 1")
    page.click("#clear-filters")
    page.wait_for_timeout(200)

    # Report detail + claim
    page.click("#board-grid .report-card >> nth=0")
    page.wait_for_timeout(350)
    check(page.locator("#report-dialog").evaluate("d => d.open"), "detail dialog opens")
    detail_history = page.locator("#rd-history li")
    check(detail_history.count() > 0, "detail history has an event")
    if detail_history.count():
        detail_event = detail_history.first.inner_text()
        # This fixture's first event actor is hand-checked from the seeded record.
        expected_actor = "ปวีณา ส."
        check(expected_actor in detail_event, "detail history exposes the controlled fixture actor")
        detail_time_text = detail_history.first.locator("span.text-muted-foreground").last.inner_text()
        check(bool(__import__("re").search(r"\d{1,2}:\d{2}", detail_time_text)), "detail history exposes a Thai-localized time")
        check(bool(__import__("re").search(r"\d{1,2} ธ.ค.", detail_time_text)), "detail history uses the Thai date format")
    page.screenshot(path=str(SHOTS / "desktop-detail.png"))
    page.click("#rd-claim-btn")
    page.wait_for_timeout(300)
    check(page.locator("#claim-dialog").evaluate("d => d.open"), "claim dialog opens")
    privacy_notice = safe_visible(page.locator("#claim-dialog"), "[data-i18n='claim.privacy']", "claim dialog privacy notice remains visible")
    if privacy_notice:
        thai_privacy = privacy_notice.inner_text().strip()
        check(thai_privacy == "ข้อมูลนี้เห็นได้เฉพาะคุณและคุณครูผู้ตรวจสอบเท่านั้น จะไม่แสดงบนบอร์ด", "claim dialog shows the Thai privacy restriction")
        page.locator('.lang-btn[data-lang="en"]').first.evaluate("el => el.click()")
        page.wait_for_timeout(150)
        english_privacy = privacy_notice.inner_text().strip()
        check(english_privacy == "Only you and the reviewing teacher can see this. It is never shown on the board.", "claim dialog shows the English privacy restriction")
        page.locator('.lang-btn[data-lang="th"]').first.evaluate("el => el.click()")
        page.wait_for_timeout(150)
    page.fill("#claim-text", "มีสติกเกอร์สีฟ้าที่ก้นขวดและรอยบุบด้านข้าง")
    report_status_before_claim = safe_text(page, "#rd-status")
    page.click("#claim-form button[type=submit]")
    page.wait_for_timeout(400)
    pending_claim = page.locator("#rd-claim-alert")
    check(pending_claim.is_visible() and "รอ" in pending_claim.inner_text(), "claim confirmation has a distinct Thai pending-claim label")
    page.locator('.lang-btn[data-lang="en"]').first.evaluate("el => el.click()")
    page.wait_for_timeout(150)
    check(pending_claim.is_visible() and "Return request pending" in pending_claim.inner_text(), "claim confirmation has distinct English Return request pending label")
    check(safe_text(page, "#rd-status") == report_status_before_claim, "submitting a claim leaves report status unchanged")
    page.locator('.lang-btn[data-lang="th"]').first.evaluate("el => el.click()")
    lime_badges = page.locator(".badge-lime")
    if lime_badges.count():
        check(
            lime_badges.first.evaluate("el => { const c = getComputedStyle(el).color.match(/[\\d.]+/g).map(Number); return c[0] < 100 && c[1] < 120 && c[2] < 100; }"),
            "lime status badges use dark text",
        )
    else:
        check(False, "lime status badges use dark text (badge selector exists)")
    page.screenshot(path=str(SHOTS / "desktop-claim.png"))
    page.click("#report-dialog [data-close-dialog]")

    # Composer
    page.click('[data-compose="found"]')
    page.wait_for_timeout(300)
    check(page.locator("#composer-dialog").evaluate("d => d.open"), "composer opens")
    handin = safe_visible(page.locator("#composer-dialog"), "#c-handin-field", "found-report hand-in location control is visible")
    if handin:
        handin_label = handin.locator("label[for='c-handin']")
        handin_words = (handin_label.inner_text() if handin_label.count() else "").lower()
        check(bool(handin_words.strip()), "hand-in location has a visible localized label")
        check(any(word in handin_words for word in ("optional", "ไม่บังคับ")), "hand-in location is visibly optional")
    location_label = page.locator("label[for='c-location']")
    check(location_label.count() > 0 and location_label.first.is_visible() and bool(location_label.first.inner_text().strip()), "report location has a visible localized label")
    check(page.locator("#c-handin").count() == 1 and not page.locator("#c-handin").is_disabled(), "hand-in location may be left blank")
    page.click("#composer-submit")
    page.wait_for_timeout(200)
    check(page.locator("#c-title").get_attribute("aria-invalid") == "true", "composer validates required title")
    page.fill("#c-title", "ถุงผ้าสีกรมท่า")
    page.fill("#c-desc", "ถุงผ้าใบสีกรมท่ามีลายดาวเล็ก ๆ พบที่ม้านั่งหน้าห้องสมุด")
    page.locator("#c-handin").evaluate("el => { el.value = ''; el.dispatchEvent(new Event('change', {bubbles:true})); }")
    check(page.locator("#c-handin").input_value() == "", "optional hand-in is blank at submission")
    page.click("#composer-submit")
    page.wait_for_timeout(400)
    check(page.locator("#composer-dialog").evaluate("d => !d.open"), "valid report submits successfully with blank hand-in")
    check(page.locator("#board-grid .report-card").count() == 9, "submitted report appears on board")
    submitted_card = page.locator("#board-grid .report-card").filter(has_text="ถุงผ้าสีกรมท่า")
    check(submitted_card.count() == 1 and submitted_card.first.is_visible(), "new blank-hand-in report is visible on the board")
    check(page.locator("#c-handin").input_value() == "", "optional hand-in remains blank after successful submission")
    page.click('[data-view="my-reports"] >> nth=0')
    page.wait_for_timeout(200)
    my_report = page.locator("#my-grid .report-card").filter(has_text="ถุงผ้าสีกรมท่า")
    check(my_report.count() == 1 and my_report.first.is_visible(), "new report is visible in local my-reports state")
    handin_display = my_report.locator("[data-report-handin]")
    check(
        handin_display.count() == 1 and handin_display.is_visible() and handin_display.get_attribute("data-report-handin") == "",
        "new blank-hand-in report retains an empty value in rendered report UI",
    )
    page.click('[data-view="board"] >> nth=0')
    page.click('[data-compose="found"]')
    page.fill("#c-title", "กระเป๋าผ้าสีเขียว")
    page.fill("#c-desc", "กระเป๋าผ้าสีเขียวมีป้ายชื่อเล็ก ๆ พบที่อาคารเรียน")
    page.select_option("#c-handin", "cafeteria")
    selected_handin = page.locator("#c-handin").input_value()
    page.click("#composer-submit")
    page.wait_for_timeout(350)
    page.click('[data-view="my-reports"] >> nth=0')
    selected_report = page.locator("#my-grid .report-card").filter(has_text="กระเป๋าผ้าสีเขียว")
    selected_display = selected_report.locator("[data-report-handin]")
    check(
        selected_handin == "cafeteria"
        and selected_display.count() == 1
        and selected_display.is_visible()
        and selected_display.get_attribute("data-report-handin") == selected_handin,
        "new report retains selected hand-in value in rendered report UI",
    )
    page.screenshot(path=str(SHOTS / "desktop-after-submit.png"), full_page=True)

    # Moderation
    page.click('[data-view="moderation"] >> nth=0')
    page.wait_for_timeout(300)
    check(page.locator("#view-moderation").is_visible(), "moderation view opens")
    before = page.locator("#mod-count").inner_text()
    page.click("#moderation-list [data-approve] >> nth=0")
    page.wait_for_timeout(300)
    after = page.locator("#mod-count").inner_text()
    check(int(after) == int(before) - 1, "approving reduces the review queue")

    # Rejection confirmation and localized moderation feedback
    queue_before_reject = page.locator("#moderation-list [data-reject]").count()
    if queue_before_reject:
        page.locator("#moderation-list [data-reject]").first.click()
        page.wait_for_timeout(150)
        confirm = page.locator("dialog[open]").filter(has_text="")
        confirm_dialogs = page.locator("dialog[open]")
        confirm_open = confirm_dialogs.count() > 0 and any(word in confirm_dialogs.last.inner_text().lower() for word in ("reject", "ปฏิเสธ"))
        check(confirm_open, "reject opens a localized confirmation")
        if not confirm_open:
            check(False, "rejection confirmation has a localized cancel action")
            check(False, "rejection confirmation has a localized confirm action")
        if confirm_dialogs.count() > 0:
            cancel_button = confirm_dialogs.last.get_by_role("button", name=__import__("re").compile("cancel|ยกเลิก", __import__("re").I))
            if cancel_button.count():
                cancel_button.first.click()
                page.wait_for_timeout(100)
                check(page.locator("#moderation-list [data-reject]").count() == queue_before_reject, "cancelling rejection preserves moderation queue")
                page.locator("#moderation-list [data-reject]").first.click()
                page.wait_for_timeout(100)
                confirm_dialogs = page.locator("dialog[open]")
                if confirm_dialogs.count():
                    confirm_button = confirm_dialogs.last.get_by_role("button", name=__import__("re").compile("reject|ปฏิเสธ", __import__("re").I))
                    if confirm_button.count():
                        previous_feedback = page.locator("[role='status'], [role='alert']").all_inner_texts()
                        confirm_button.first.click()
                        page.wait_for_timeout(300)
                        check(page.locator("#moderation-list [data-reject]").count() == queue_before_reject - 1, "confirmed rejection removes item from local queue")
                        toast = page.locator("[role='status'], [role='alert']")
                        feedback = toast.last.inner_text() if toast.count() else ""
                        language_ok = ("ปฏิเสธ" in feedback or "ถูกปฏิเสธ" in feedback) if page.locator("html").get_attribute("lang") == "th" else ("reject" in feedback.lower() or "rejected" in feedback.lower())
                        check(bool(feedback.strip()) and (feedback not in previous_feedback or toast.last.is_visible()), "rejection feedback is newly visible after confirmation")
                        check(language_ok and bool(feedback.strip()), "rejection feedback identifies a rejection outcome in the active language")
                    else:
                        check(False, "rejection confirmation has a localized confirm action")
                else:
                    check(False, "rejection confirmation has a localized confirm action")
            else:
                check(False, "rejection confirmation has a localized cancel action")
    else:
        check(False, "moderation queue has a reject action to exercise confirmation")

    # English
    page.click('.lang-btn[data-lang="en"] >> nth=0')
    page.wait_for_timeout(300)
    check(page.locator("#page-title").inner_text() == "Moderation", "English switch updates title")
    check("Phichai School" in page.locator("#page-eyebrow").inner_text(), "English school name is Phichai School")
    check(page.get_by_role("switch", name="Dark mode").count() == 1, "theme switch accessible name updates to English")
    page.screenshot(path=str(SHOTS / "desktop-moderation-en.png"))
    page.click('.lang-btn[data-lang="th"] >> nth=0')

    # Settings
    page.click('[data-view="settings"] >> nth=0')
    page.wait_for_timeout(200)
    safe_visible(page, "label[for='new-location']", "settings location field has a visible localized label")
    role_selectors = page.locator("#view-settings select")
    check(role_selectors.count() >= 2, "member role selectors are present")
    for language, expected_labels in (("th", ("สิทธิ์", "บทบาท")), ("en", ("Role", "role"))):
        page.click(f'.lang-btn[data-lang="{language}"] >> nth=0')
        page.wait_for_timeout(180)
        controls = page.locator("#view-settings select")
        for index in range(controls.count()):
            control = controls.nth(index)
            visible_labels = [label.inner_text().strip() for label in control.locator("xpath=following-sibling::label|preceding-sibling::label").all() if label.is_visible()]
            visible_labels += [label.inner_text().strip() for label in page.locator(f'label[for="{control.get_attribute("id")}"]').all() if label.is_visible()]
            label_geometry = page.locator(f'label[for="{control.get_attribute("id")}"]').evaluate_all("els => els.map(el => { const r = el.getBoundingClientRect(); return {width: r.width, height: r.height, srOnly: el.classList.contains('sr-only')}; })")
            accessible_name = control.evaluate("el => (el.getAttribute('aria-label') || (el.labels ? [...el.labels].map(x => x.innerText.trim()).join(' ') : '')).trim()")
            valid_label = any(any(token.casefold() in text.casefold() for token in expected_labels) for text in visible_labels)
            visible_geometry = any(item["width"] > 0 and item["height"] > 0 and not item["srOnly"] for item in label_geometry)
            meaningful_name = any(token.casefold() in accessible_name.casefold() for token in expected_labels)
            check(control.is_visible() and valid_label and visible_geometry, f"{language} member role selector {index + 1} has an actual visible localized label")
            check(meaningful_name, f"{language} member role selector {index + 1} has a meaningful localized accessible name")
        hint = page.locator("#view-settings [data-i18n='settings.membersHint']").inner_text().strip()
        expected_hint = "การเปลี่ยนบทบาทเป็นเพียงตัวอย่างในหน้านี้ ไม่มีการเชื่อมต่อการกำหนดสิทธิ์ฝั่งเซิร์ฟเวอร์" if language == "th" else "Role changes are demo-only local page state; no backend authorization is connected."
        check(hint == expected_hint, f"{language} member access hint accurately describes local demo-only state")
    page.click('.lang-btn[data-lang="th"] >> nth=0')
    page.wait_for_timeout(150)
    page.fill("#new-location", "ห้องพยาบาล")
    page.click("#add-location-form button[type=submit]")
    page.wait_for_timeout(300)
    check("ห้องพยาบาล" in page.locator("#location-list").inner_text(), "new location appears")

    # Localized actor/timestamp history; never assert server persistence.
    page.click('[data-view="history"] >> nth=0')
    page.wait_for_timeout(250)
    history_rows = page.locator("#history-list li")
    check(history_rows.count() > 0, "activity history has entries")
    if history_rows.count():
        row_text = history_rows.first.inner_text()
        times = history_rows.first.locator("time")
        check("อรทัย ว." in row_text, "activity history identifies the controlled fixture decision-maker")
        thai_time = times.first.inner_text() if times.count() else ""
        check(times.count() > 0 and times.first.is_visible() and bool(__import__("re").search(r"\d{1,2}:\d{2}", thai_time)), "activity history exposes a Thai-localized time")
        page.click('.lang-btn[data-lang="en"] >> nth=0')
        page.wait_for_timeout(180)
        english_time = history_rows.first.locator("time").first.inner_text() if history_rows.first.locator("time").count() else ""
        check(bool(__import__("re").search(r"\d{1,2} [A-Za-z]{3},?", english_time)) and bool(__import__("re").search(r"\d{1,2}:\d{2}", english_time)), "activity history uses English month/day timestamp format in English locale")
        page.click('.lang-btn[data-lang="th"] >> nth=0')
    # Closed report detail must distinguish generic Closed from explicit Returned.
    page.click('[data-view="board"] >> nth=0')
    page.wait_for_timeout(200)
    explicit_returned = page.locator('#board-grid .report-card[data-report="RPT-1037"]')
    if explicit_returned.count():
        explicit_returned.first.click()
        page.wait_for_timeout(200)
        explicit_status = safe_text(page, "#rd-status").lower()
        check(page.locator("#rd-status").is_visible() and any(word in explicit_status for word in ("returned", "คืนแล้ว")), "explicitly returned fixture shows Returned")
        page.click("#report-dialog [data-close-dialog]")
    else:
        check(False, "explicitly returned fixture is visible for status-label regression")
    generic_closed = page.locator('#board-grid .report-card[data-report="RPT-1035"]')
    if generic_closed.count():
        generic_closed.first.click()
        page.wait_for_timeout(200)
        status_text = safe_text(page, "#rd-status").lower()
        check(page.locator("#rd-status").is_visible() and ("closed" in status_text or "ปิดแล้ว" in status_text), "RPT-1035 without closeReason displays generic Closed")
        check("returned" not in status_text and "คืนแล้ว" not in status_text, "RPT-1035 generic Closed is not mislabeled Returned")
        page.click("#report-dialog [data-close-dialog]")
    else:
        check(False, "RPT-1035 pale green lunch box fixture is visible for generic Closed regression")

    # Mobile
    mobile = browser.new_page(viewport={"width": 390, "height": 844}, device_scale_factor=2, is_mobile=True, has_touch=True)
    mobile.on("console", lambda m: console_errors.append(m.text) if m.type == "error" else None)
    mobile.on("pageerror", lambda e: console_errors.append(str(e)))
    mobile.goto(URL, wait_until="networkidle")
    mobile.wait_for_timeout(400)
    check(mobile.evaluate("document.documentElement.scrollWidth <= window.innerWidth"), "no horizontal overflow at 390")
    check(mobile.locator("nav[aria-label='เมนูมือถือ']").is_visible(), "mobile bottom nav visible")
    mobile.screenshot(path=str(SHOTS / "mobile-board.png"), full_page=False)
    mobile.click("#open-filters")
    mobile.wait_for_timeout(400)
    check(mobile.locator("#filter-sheet").evaluate("d => d.open"), "mobile filter sheet opens")
    mobile.click('[data-filter-group="type"] .radio-row[data-value="found"]')
    mobile.wait_for_timeout(250)
    mobile.screenshot(path=str(SHOTS / "mobile-filters.png"))
    mobile.click("#filter-sheet [data-close-dialog] >> nth=-1")
    mobile.wait_for_timeout(300)
    check(mobile.locator("#board-grid .report-card").count() == 5, "mobile found filter shows 5 cards")

    check(not console_errors, f"browser console/page errors are absent: {console_errors}")
    print("\nconsole errors:", console_errors or "none")
    print("problems:", problems or "none")
    browser.close()

if problems:
    raise SystemExit(1)
