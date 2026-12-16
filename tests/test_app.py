"""Smoke tests: open the app in a headless browser and check that it works.

Run them with `pytest`. They serve the web/ folder locally, so they test the same files
GitHub Pages publishes.
"""

import functools
import http.server
import threading
from pathlib import Path

import pytest
from playwright.sync_api import expect

WEB = Path(__file__).parent.parent / "web"


@pytest.fixture(scope="session")
def url():
    handler = functools.partial(http.server.SimpleHTTPRequestHandler, directory=WEB)
    server = http.server.ThreadingHTTPServer(("127.0.0.1", 0), handler)
    threading.Thread(target=server.serve_forever, daemon=True).start()
    yield f"http://127.0.0.1:{server.server_port}/"
    server.shutdown()


# Opens the app, waits for the first chart, and fails the test if the browser console shows
# any error.
@pytest.fixture
def app(page, url):
    errors = []
    page.on("pageerror", lambda error: errors.append(str(error)))
    page.on("console", lambda msg: msg.type == "error" and errors.append(msg.text))
    page.goto(url)
    expect(page.locator("#chart svg")).to_be_visible(timeout=60_000)
    yield page
    assert errors == []



def test_chart_draws(app):
    expect(app.locator("#chart svg")).to_be_visible()
    expect(app.locator("#status")).to_contain_text("fire records")


def test_year_filters(app):
    app.select_option("#start-year", "2000")
    app.select_option("#end-year", "2000")
    expect(app.locator("#fire-count")).to_have_text("8")
    expect(app.locator("#total-acres")).to_have_text("183,771.19")


def test_acreage_filter(app):
    app.select_option("#start-year", "2000")
    app.select_option("#end-year", "2000")
    app.locator("#min-acres").fill("50000")
    expect(app.locator("#fire-count")).to_have_text("2")
    expect(app.locator("#total-acres")).to_have_text("135,299.76")


def test_reset_filters(app):
    app.select_option("#end-year", "2000")
    app.locator("#min-acres").fill("50000")
    app.locator("#reset").click()
    expect(app.locator("#start-year")).to_have_value("2000")
    expect(app.locator("#end-year")).to_have_value("2024")
    expect(app.locator("#min-acres")).to_have_value("5000")


def test_empty_results(app):
    app.select_option("#start-year", "2000")
    app.select_option("#end-year", "2000")
    app.locator("#min-acres").fill("100000")
    expect(app.locator("#fire-count")).to_have_text("0")
    expect(app.locator("#total-acres")).to_have_text("0")


def test_fits_a_phone_screen(app):
    app.set_viewport_size({"width": 390, "height": 844})
    overflow = app.evaluate(
        "document.documentElement.scrollWidth > window.innerWidth"
    )
    assert not overflow


def test_keyboard_controls(app):
    slider = app.locator("#min-acres")
    slider.focus()
    before = slider.input_value()
    slider.press("ArrowRight")
    assert slider.input_value() != before
    app.locator("#reset").focus()
    app.locator("#reset").press("Enter")
    expect(slider).to_have_value("5000")


def test_failed_data_load(page, url):
    page.route(
        "https://services2.arcgis.com/**",
        lambda route: route.abort()
    )
    page.goto(url)
    expect(page.locator("#retry")).to_be_visible(timeout=60000)
    expect(page.locator("#chart svg")).to_have_count(0)
