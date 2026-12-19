"""Run against public/ on port 8517 with Chrome installed."""
from playwright.sync_api import sync_playwright

with sync_playwright() as pw:
    browser = pw.chromium.launch(channel="chrome")
    ctx = browser.new_context()
    ctx.route("https://**/*", lambda route: route.abort())
    page = ctx.new_page()
    page.set_default_timeout(6000)
    errors = []
    page.on("pageerror", lambda error: errors.append(str(error)))
    root = "http://127.0.0.1:8517/"
    page.goto(root + "artifact/long-division/")
    page.evaluate("navigator.serviceWorker.ready.then(() => true)")
    ctx.set_offline(True)
    page.reload()
    stage = page.locator("#pgArtifact .ma-stage-viewport")
    def check_73(container):
        for action in [None, "next", "replay", "prev"]:
            if action:
                container.locator(f'[data-ma-action="{action}"]').click()
            row = container.locator(".da-original")
            assert row.locator(".is-focus").all_text_contents() == ["7", "3"]
            assert row.locator(".da-focus-band").evaluate("""band => {
                const [seven, three] = band.parentElement.querySelectorAll('.da-digit');
                const box = band.getBoundingClientRect();
                return Math.abs(box.left - seven.getBoundingClientRect().left) < 1 &&
                       Math.abs(box.right - three.getBoundingClientRect().right) < 1 &&
                       getComputedStyle(band).borderStyle === 'solid';
            }""")

    for width in [320, 360, 390, 768, 1200]:
        page.set_viewport_size({"width": width, "height": 800})
        page.select_option("#pgExamples", "73,8,0")
        check_73(page.locator("#pgArtifact"))
        for value in ["73,8,0", "1005,5,0", "999999,999,0", "3,8,3", "999999,1,6"]:
            for key, number in zip("ABP", value.split(",")):
                page.fill("#pg" + key, number)
            page.click("#pgApply")
            page.click("#pgArtifact [data-ma-action=toggle-mode]")
            overflow = stage.evaluate("""e => [document.body.scrollWidth-innerWidth,
                e.scrollWidth-e.clientWidth, ...['.da-answer-house','.da-work'].map(s=>{
                  const el=e.querySelector(s);return el.scrollWidth-el.clientWidth;
                })]""")
            print(width, value, overflow)
            assert max(overflow) <= 1
            assert stage.evaluate("""e => Math.abs(e.querySelector('.da-original').getBoundingClientRect().top
              - e.querySelector('.da-divisor').getBoundingClientRect().top) < 1""")
    page.select_option("#pgExamples", "1005,5,0")
    for digit in "201":
        page.click("#pgArtifact [data-ma-action=next]")
        assert stage.locator(".is-new").inner_text() == digit
        assert stage.locator(".da-subtract.is-active").evaluate(
            "e=>getComputedStyle(e).animationName") == "daReveal"
    page.goto(root + "lessons/division/")
    page.click("[data-view=line]")
    for width in [320, 390, 1024]:
        page.set_viewport_size({"width": width, "height": 800})
        for a, b in [(73, 8), (3, 8), (96, 12), (999, 1), (999, 99), (82, 6)]:
            page.fill("#labA", str(a))
            page.fill("#labB", str(b))
            line = page.locator("#labVisual .nl-svg")
            assert line.evaluate("e=>getComputedStyle(e).direction") == "ltr"
            assert line.evaluate("""e=>Array.from(e.querySelectorAll('text')).every(t=>{
              const r=t.getBBox();return r.x>=0 && r.x+r.width<=e.viewBox.baseVal.width
            })"""), (a, b)
            if a == 73:
                assert line.locator("path").count() == 9
                assert "9 × 8 + 1 = 73" in page.inner_text("#labVisual")
    page.click("[data-view=house]")
    lab = page.locator("#labVisual")
    for width in [320, 966, 1200]:
        page.set_viewport_size({"width": width, "height": 800})
        page.fill("#labA", "73")
        page.fill("#labB", "8")
        check_73(lab)
        page.fill("#labA", "999")
        page.fill("#labB", "12")
        assert lab.evaluate("""el => {
            const outer = el.getBoundingClientRect();
            const inner = el.querySelector('.ma-card').getBoundingClientRect();
            return Math.abs(outer.left-inner.left)<=8 && Math.abs(outer.right-inner.right)<=8;
        }""")
        for partial in ["99", "39"]:
            lab.locator('[data-ma-action="next"]').click()
            assert "".join(lab.locator(".da-digit.is-focus").all_text_contents()) == partial
            assert lab.locator(".da-focus-band").count() == 1
            assert lab.locator(".da-focus-band").evaluate("""band => {
                const digits = band.parentElement.querySelectorAll('.is-focus');
                return Math.abs(band.offsetWidth - 2*digits[0].offsetWidth) <= 1;
            }""")
        lab.locator('[data-ma-action="toggle-mode"]').click()
        assert lab.locator(".da-focus-band").count() == 0
    assert not errors, errors
