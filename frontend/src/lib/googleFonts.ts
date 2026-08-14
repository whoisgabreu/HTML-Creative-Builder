export const GOOGLE_FONTS = [
  // Sans-serif
  'Inter', 'Poppins', 'Roboto', 'Montserrat', 'Open Sans',
  'Arial', 'Helvetica', 'Lato', 'Raleway', 'Nunito',
  'Work Sans', 'DM Sans', 'Plus Jakarta Sans', 'Manrope', 'Figtree',
  // Serif
  'Georgia', 'Merriweather', 'Playfair Display', 'Lora', 'DM Serif Display',
  'PT Serif', 'Bitter',
  // Display / Decorative
  'Anton', 'Bebas Neue', 'Oswald', 'Righteous', 'Archivo Black',
  'Teko', 'Kanit',
  // Handwriting
  'Caveat', 'Dancing Script', 'Pacifico', 'Kaushan Script',
  'Satisfy',
  // Monospace
  'JetBrains Mono', 'Fira Code', 'IBM Plex Mono', 'Source Code Pro',
  'Space Mono',
]

export const SYSTEM_FONTS = new Set(['Arial', 'Helvetica', 'Georgia'])

export const WEB_FONTS = GOOGLE_FONTS.filter((f) => !SYSTEM_FONTS.has(f))

export function isSystemFont(name: string): boolean {
  return SYSTEM_FONTS.has(name)
}

export function fontFamilyCSS(name: string): string {
  return `'${name}', sans-serif`
}

export function googleFontURL(name: string): string {
  const family = name.replace(/\s+/g, '+')
  return `https://fonts.googleapis.com/css2?family=${family}:wght@300;400;500;600;700;800&display=swap`
}

export const FONT_FORMAT_MAP: Record<string, string> = {
  ttf: 'truetype',
  otf: 'opentype',
  woff: 'woff',
  woff2: 'woff2',
}

const loadedFonts = new Set<string>()

export function ensureFontsLoaded(names: string[]): void {
  for (const name of names) {
    if (!name || isSystemFont(name) || loadedFonts.has(name)) continue
    loadedFonts.add(name)
    const link = document.createElement('link')
    link.rel = 'stylesheet'
    link.href = googleFontURL(name)
    document.head.appendChild(link)
  }
}

const CHUNK_SIZE = 13

export function loadAllWebFonts(): void {
  for (let i = 0; i < WEB_FONTS.length; i += CHUNK_SIZE) {
    ensureFontsLoaded(WEB_FONTS.slice(i, i + CHUNK_SIZE))
  }
}
