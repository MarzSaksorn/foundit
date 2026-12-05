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


with sync_playwright() as p:
    browser = p.chromium.launch()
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
    page.screenshot(path=str(SHOTS / "desktop-detail.png"))
    page.click("#rd-claim-btn")
    page.wait_for_timeout(300)
    check(page.locator("#claim-dialog").evaluate("d => d.open"), "claim dialog opens")
    page.fill("#claim-text", "มีสติกเกอร์สีฟ้าที่ก้นขวดและรอยบุบด้านข้าง")
    page.click("#claim-form button[type=submit]")
    page.wait_for_timeout(400)
    check(page.locator("#rd-claim-alert").is_visible(), "claim confirmation appears in detail")
    page.screenshot(path=str(SHOTS / "desktop-claim.png"))
    page.click("#report-dialog [data-close-dialog]")

    # Composer
    page.click('[data-compose="found"]')
    page.wait_for_timeout(300)
    check(page.locator("#composer-dialog").evaluate("d => d.open"), "composer opens")
    page.click("#composer-submit")
    page.wait_for_timeout(200)
    check(page.locator("#c-title").get_attribute("aria-invalid") == "true", "composer validates required title")
    page.fill("#c-title", "ถุงผ้าสีกรมท่า")
    page.fill("#c-desc", "ถุงผ้าใบสีกรมท่ามีลายดาวเล็ก ๆ พบที่ม้านั่งหน้าห้องสมุด")
    page.click("#composer-submit")
    page.wait_for_timeout(400)
    check(page.locator("#composer-dialog").evaluate("d => !d.open"), "composer closes after submit")
    check(page.locator("#board-grid .report-card").count() == 9, "submitted report appears on board")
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
    page.fill("#new-location", "ห้องพยาบาล")
    page.click("#add-location-form button[type=submit]")
    page.wait_for_timeout(300)
    check("ห้องพยาบาล" in page.locator("#location-list").inner_text(), "new location appears")

    # Mobile
    mobile = browser.new_page(viewport={"width": 390, "height": 844}, device_scale_factor=2, is_mobile=True, has_touch=True)
    mobile.on("console", lambda m: console_errors.append(m.text) if m.type == "error" else None)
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

    print("\nconsole errors:", console_errors or "none")
    print("problems:", problems or "none")
    browser.close()
