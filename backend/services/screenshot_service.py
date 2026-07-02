import os
import tempfile
from typing import Optional


class ScreenshotService:
    _instance = None

    def __init__(self):
        self.browser = None
        self.ready = False

    async def initialize(self):
        if self.ready:
            return
        try:
            from playwright.async_api import async_playwright
            self.playwright = await async_playwright().start()
            self.browser = await self.playwright.chromium.launch(
                headless=True,
                args=["--no-sandbox", "--disable-setuid-sandbox"],
            )
            self.ready = True
            print("Playwright browser initialized")
        except Exception as e:
            print(f"WARNING: Could not initialize Playwright: {e}")
            self.ready = False

    async def html_to_png(self, html: str, width: int = 1080, height: int = 1080) -> Optional[bytes]:
        if not self.ready or not self.browser:
            return None

        page = await self.browser.new_page(
            viewport={"width": width, "height": height},
            device_scale_factor=2,
        )

        try:
            await page.set_content(html, wait_until="networkidle")
            png_bytes = await page.screenshot(
                full_page=False,
                type="png",
                clip={"x": 0, "y": 0, "width": width, "height": height},
            )
            return png_bytes
        finally:
            await page.close()

    async def close(self):
        if self.browser:
            await self.browser.close()
        if hasattr(self, "playwright"):
            await self.playwright.stop()
        self.ready = False


_service: Optional[ScreenshotService] = None


def get_screenshot_service() -> ScreenshotService:
    global _service
    if _service is None:
        _service = ScreenshotService()
    return _service
