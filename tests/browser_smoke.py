"""Exercise the built starter at a project subpath in Chromium."""
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
import shutil
import json
import os
import csv
import tempfile
import threading
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]


class QuietHandler(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


def main():
    screenshots = ROOT / "browser-checks"
    screenshots.mkdir(exist_ok=True)
    with tempfile.TemporaryDirectory() as temporary:
        shutil.copytree(ROOT / "dist", Path(temporary) / "example-tool")
        server = ThreadingHTTPServer(("127.0.0.1", 0), partial(QuietHandler, directory=temporary))
        threading.Thread(target=server.serve_forever, daemon=True).start()
        try:
            with sync_playwright() as p:
                browser = p.chromium.launch(executable_path=os.environ.get("CHROMIUM_PATH"))
                page = browser.new_page(viewport={"width": 1280, "height": 1000})
                errors = []
                page.on("pageerror", lambda error: errors.append(str(error)))
                page.goto(f"http://127.0.0.1:{server.server_port}/example-tool/")
                config = json.loads((ROOT / 'web/config.json').read_text())
                index = json.loads((ROOT / 'web/data/index.json').read_text())
                data = json.loads((ROOT / 'web/data' / index['captures'][0]['file']).read_text())
                sample = max(data['records'], key=lambda r: float(r['impact-e']))
                page.wait_for_function("document.querySelector('#count').textContent !== '—'")
                assert page.locator("#rows tr").count() == min(max(5,min(100,config["pageSize"])),len(data["records"]))
                page.get_by_role("button",name="Missing coordinates",exact=True).click()
                assert page.locator("#mapped").inner_text() == "0"
                assert page.locator("#points circle").count() == 0
                assert int(page.locator("#count").inner_text().replace(",","")) == sum(r["lat"] is None for r in data["records"])
                page.get_by_role("button",name="Reset filters",exact=True).click()
                page.locator("#search").fill(sample["date"])
                assert page.locator("#count").inner_text() == "1"
                page.locator("#rows button").first.click()
                assert sample["date"] in page.locator("#event-title").inner_text()
                assert sample["impact-e"] in page.locator("#event-raw").text_content()
                with page.expect_download() as download:
                    page.locator("#csv").click()
                assert download.value.suggested_filename.endswith(".csv")
                page.locator("#search").fill("<img src=x>")
                assert page.locator("#count").inner_text() == "0"
                assert page.locator("#empty").is_visible()
                assert page.locator("img").count() == 0
                page.get_by_role("button",name="Reset filters",exact=True).click()
                page.get_by_role("link",name="Compare Canada’s 13 provincial and territorial capitals").click()
                assert page.locator("tbody tr").count() == 13
                city = page.get_by_role("row").filter(has_text="Whitehorse, YT")
                first_date = city.locator("td").nth(1).inner_text()
                first_distance = city.locator("td").first.inner_text()
                city.locator("a").first.click()
                page.wait_for_function("document.querySelector('#count').textContent !== '—'")
                assert page.locator("#rows tr").first.locator("td").first.inner_text() == first_date
                assert page.locator("#rows tr").first.locator("td").last.inner_text() == first_distance
                assert page.locator("#sort").input_value() == "distance"
                with page.expect_download() as download: page.locator("#csv").click()
                with Path(download.value.path()).open(newline="") as stream:
                    exported = list(csv.DictReader(stream))
                assert exported and exported[0]["surface_distance_km"] + " km" == first_distance
                page.locator("#centre-lat").fill("0")
                page.locator("#centre-lon").fill("179")
                assert page.locator("#centre").input_value() == "custom"
                page.locator("#radius").fill("20040")
                page.get_by_role("button",name="Apply radius").click()
                assert int(page.locator("#count").inner_text().replace(",","")) == index['captures'][0]['located']
                page.get_by_role("button",name="Clear radius").click()
                assert int(page.locator("#count").inner_text().replace(",","")) == len(data['records'])
                assert page.locator("#distance-heading").is_hidden()
                page.goto(f"http://127.0.0.1:{server.server_port}/example-tool/?day=2024-07-25#explore")
                page.wait_for_function("document.querySelector('#count').textContent !== '—'")
                assert page.locator("#from").input_value() == page.locator("#to").input_value() == '2024-07-25'
                assert int(page.locator("#count").inner_text().replace(",","")) == sum(r['date'].startswith('2024-07-25') for r in data['records'])
                page.get_by_role("button",name="Reset filters",exact=True).click()
                page.screenshot(path=str(screenshots / "desktop.png"), full_page=True)
                page.set_viewport_size({"width": 390, "height": 844})
                assert page.evaluate("document.documentElement.scrollWidth <= window.innerWidth")
                page.screenshot(path=str(screenshots / "mobile.png"), full_page=True)
                for w in (320,1280):
                    page.set_viewport_size({"width":w,"height":920})
                    page.goto("about:blank")
                    page.goto(f"http://127.0.0.1:{server.server_port}/example-tool/?flash=20260911011211&match=20091121205329&measure=impact#height")
                    page.wait_for_selector("#sky-answer")
                    assert "29.9 times" in page.inner_text("#sky-answer")
                    assert "Manitoba" in page.inner_text("#sky-pair")
                    page.locator("#light-mode").press("Enter")
                    assert "45.5 times" in page.inner_text("#sky-answer")
                    assert "measure=light" in page.get_attribute("#sky-link","href")
                    page.select_option("#sky-a","20091121205329")
                    assert page.input_value("#sky-b")=="20260911011211"
                    page.select_option("#sky-height","28.2")
                    assert page.inner_text("#sky-tick")=="28.2 km"
                    assert page.input_value("#sky-a")!=page.input_value("#sky-b")
                    page.click("#sky-reset")
                    page.locator("#sky-pair button").first.click()
                    assert page.inner_text("#count")=="1"
                    assert "2026-09-11 01:12:11" in page.inner_text("#event-title")
                    assert "0.67" in page.inner_text("#event-raw")
                    assert page.evaluate("document.documentElement.scrollWidth<=innerWidth")
                for w,h in ((320,568),(390,844),(1280,900)):
                    page.set_viewport_size({"width":w,"height":h})
                    page.goto("about:blank")
                    base = f"http://127.0.0.1:{server.server_port}/example-tool/"
                    page.goto(base+"#shutter=2026-01-30&view=play")
                    page.wait_for_selector("#shutter-picks button")
                    assert page.locator("#shutter-picks button").all_text_contents()==["12 m","119 m","1,185 m"]
                    def fits(selector):
                        box = page.locator(selector).bounding_box()
                        assert 0<=box["y"] and box["y"]+box["height"]<=h-44, box
                        assert page.evaluate("scrollY===0 && document.documentElement.scrollWidth<=innerWidth")
                    fits("#shutter-picks")
                    page.locator("#shutter-picks button").first.press("Enter")
                    assert "You picked 12 m" in page.inner_text("#shutter-caption")
                    fits("#shutter-control")
                    page.click("#shutter-again")
                    page.locator("#shutter-picks button").last.click()
                    assert page.url==base+"#shutter=2026-01-30&view=answer"
                    assert page.inner_text("#shutter-result")=="1,185 m in 1/60 s"
                    assert "Correct!" in page.inner_text("#shutter-caption")
                    fits("#shutter-control")
                    page.click("#shutter-pair summary")
                    assert page.inner_text("#shutter-second") == "888.8 m"
                    page.locator("#shutter-gap").press("End")
                    assert page.inner_text("#shutter-second") == "0 m"
                    assert page.inner_text("#shutter-missed") == "888.8 m"
                    assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")
                    page.click("#shutter-pair summary")
                    page.locator("#shutter-dial").press("Home")
                    assert page.inner_text("#shutter-result")=="36 m in 1/2000 s"
                    page.locator("#shutter-dial").press("End")
                    assert page.url.endswith("&speed=30")
                    page.reload()
                    page.wait_for_selector("#shutter-control")
                    assert page.inner_text("#shutter-result")=="2,370 m in 1/30 s"
                    page.click("#shutter-inspect")
                    assert page.inner_text("#count")=="1"
                    assert "2026-01-30 10:25:37" in page.inner_text("#event-title")
                    assert "71.1" in page.inner_text("#event-raw")
                    page.click("#shutter-next")
                    assert page.locator("#shutter-picks button").count()==3
                    assert page.input_value("#shutter-select")!="2026-01-30 10:25:37"
                    assert page.evaluate("document.documentElement.scrollWidth<=innerWidth")
                assert not errors, errors
                browser.close()
            print("Browser checks passed: project subpath, real catalogue, missing locations, event inspection, CSV, safe filters and mobile layout")
        finally:
            server.shutdown()


if __name__ == "__main__":
    main()
