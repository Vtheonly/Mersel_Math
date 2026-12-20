"""Serve dist/ at 127.0.0.1:8517 before running with Playwright."""
import os
from playwright.sync_api import sync_playwright

root = "http://127.0.0.1:8517/"
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv("CHROME") or None)
    ctx = browser.new_context(viewport={"width": 360, "height": 760}, reduced_motion="reduce")
    ctx.route("https://**/*", lambda r: r.abort())
    page = ctx.new_page()
    page.set_default_timeout(4000)
    errors = []
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.goto(root)
    page.evaluate("navigator.serviceWorker.ready.then(()=>true)")
    ctx.set_offline(True)
    page.reload()
    page.wait_for_selector(".mm-pill-brand")
    assert page.locator(".mm-pill-brand .mm-pill-label").is_visible()
    page.evaluate("""() => {
      const e = new Event('beforeinstallprompt');
      e.prompt = async () => { throw new Error('unavailable') };
      dispatchEvent(e);
    }""")
    page.click(".mm-pill-brand")
    assert "ماسنجر" in page.inner_text("dialog")
    page.keyboard.press("Escape")
    page.evaluate("""() => {
      const e = new Event('beforeinstallprompt');
      e.prompt = async () => {window.prompted=true};
      dispatchEvent(e);
    }""")
    page.click(".mm-pill-brand")
    assert page.evaluate("window.prompted")
    page.evaluate("dispatchEvent(new Event('appinstalled'))")
    page.wait_for_selector(".mm-pill-brand",state="hidden")
    page.click('a[href="/lessons/fractions/"]')
    page.wait_for_selector("figure")
    assert not page.is_visible("#installBtn")
    assert page.evaluate("window.fractionPath.length") == 17
    for i in range(17):
        assert page.input_value("#topic") == str(i)
        for step in range(3):
            assert page.evaluate("document.documentElement.scrollWidth <= innerWidth"), (i,step)
            assert page.locator(".ma-stage-viewport").evaluate("e=>e.scrollWidth<=e.clientWidth+1"), (i,step)
            if step<2:
                page.locator('[data-ma-action=next]').click()
        correct = page.evaluate("i=>fractionPath[i].answer",i)
        buttons = page.locator(".answers button")
        buttons.nth((correct+1)%3).click()
        assert "حاول" in page.inner_text("#practice [role=status]")
        buttons.nth(correct).click()
        assert page.evaluate("MerselProgress.getTopicLessons('fractions').length") == i+1
        page.click("#continue")
    page.wait_for_selector("#topics")
    page.goto(root+"lessons/division/")
    page.wait_for_selector("#stepHeading")
    assert not page.is_visible("#installBtn")
    seen = set()
    for _ in range(55):
        state = page.evaluate("""() => [
          document.querySelector('#exampleTabs .active').dataset.id,
          document.querySelector('#stepStage .mw-tab.active')?.dataset.mwView,
          !!document.querySelector('#stepStage .mw-paint-grid'),
          document.querySelectorAll('#stepStage .mw-obasket-dots span').length
        ]""")
        example,view,paint,count = state
        if view or paint:
            seen.add("paint" if paint else view)
        if count == 42:
            page.click("#nextBtn")
            assert "6 × 7 + 5 = 47" in page.inner_text("#stepDesc")
            break
        page.locator("#nextBtn").evaluate("e=>e.click()")
    else:
        raise AssertionError((seen, state,errors))
    assert seen == {"iso","front","paint"}, seen
    assert page.evaluate("document.querySelector('#stepStage use').getBBox().width>0")
    assert not errors, errors
    print("Offline journey passed")
