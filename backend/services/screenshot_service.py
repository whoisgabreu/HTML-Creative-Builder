import os
import tempfile
from typing import Optional


def _resolve_base_url() -> str:
    """Origem usada para resolver caminhos relativos (/uploads/...) no renderizador.

    O Playwright roda no mesmo host do backend, então localhost é o valor padrão
    correto. Pode ser sobrescrito via SCREENSHOT_BASE_URL (ex.: atrás de proxy)."""
    return os.getenv("SCREENSHOT_BASE_URL", "http://localhost:8000").rstrip("/") + "/"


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

    @staticmethod
    def _inject_base(html: str) -> str:
        """Insere <base href=...> no <head> para que caminhos relativos
        (/uploads/...) resolvam para a origem do backend no renderizador."""
        base = _resolve_base_url()
        tag = f'\n  <base href="{base}" />'
        head_end = html.find("</head>")
        if head_end == -1:
            return html.replace("<!DOCTYPE html>", f"<!DOCTYPE html>\n<base href=\"{base}\" />", 1)
        return html[:head_end] + tag + html[head_end:]

    @staticmethod
    async def _wait_for_resources(page):
        """Aguarda fontes e carregamento completo de todas as imagens antes da captura."""
        try:
            await page.evaluate(
                """async () => {
                    // Wait for fonts
                    if (document.fonts && document.fonts.ready) {
                        await document.fonts.ready;
                    }
                    // Wait for all images to finish loading (up to 10s per image)
                    const imgs = [...document.images];
                    await Promise.all(imgs.map(img => {
                        if (img.complete && img.naturalWidth > 0) return Promise.resolve();
                        return new Promise((resolve) => {
                            const timeout = setTimeout(() => resolve(), 10000);
                            img.onload = img.onerror = () => { clearTimeout(timeout); resolve(); };
                        });
                    }));
                    // Then decode all loaded images
                    await Promise.all(imgs.map(img => img.decode().catch(() => {})));
                }"""
            )
        except Exception:
            pass

    @staticmethod
    async def _collect_warnings(page) -> list[str]:
        """Identifica imagens que não carregaram (404/decode falho)."""
        try:
            failed = await page.evaluate(
                """() => [...document.images]
                    .filter(img => img.complete && img.naturalWidth === 0)
                    .map(img => img.currentSrc || img.src || '')"""
            )
        except Exception:
            return []
        return [f"Imagem não carregou: {url}" for url in failed if url]

    async def render(self, html: str, width: int = 1080, height: int = 1080) -> tuple[Optional[bytes], list[str]]:
        """Renderiza o HTML em PNG aguardando fontes/imagens e reportando
        imagens que falharam ao carregar. Retorna (png_bytes, warnings)."""
        if not self.ready or not self.browser:
            return None, []

        page = await self.browser.new_page(
            viewport={"width": width, "height": height},
            device_scale_factor=2,
        )

        try:
            html = self._inject_base(html)
            await page.set_content(html, wait_until="domcontentloaded")
            await self._wait_for_resources(page)
            warnings = await self._collect_warnings(page)
            png_bytes = await page.screenshot(
                full_page=False,
                type="png",
                clip={"x": 0, "y": 0, "width": width, "height": height},
            )
            return png_bytes, warnings
        finally:
            await page.close()

    async def html_to_png(self, html: str, width: int = 1080, height: int = 1080) -> Optional[bytes]:
        png_bytes, _ = await self.render(html, width, height)
        return png_bytes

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
