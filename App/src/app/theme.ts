export type Theme = 'light' | 'dark'

const themeKey = 'prozrachno-theme'

export function getInitialTheme(): Theme {
  try {
    const saved = localStorage.getItem(themeKey)
    if (saved === 'light' || saved === 'dark') return saved
  } catch {
    // Браузер может запретить доступ к хранилищу.
  }
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
}

export function applyTheme(theme: Theme) {
  document.documentElement.dataset.theme = theme
  document.querySelector('meta[name="theme-color"]')
    ?.setAttribute('content', theme === 'dark' ? '#141f35' : '#ffffff')
}

export function saveTheme(theme: Theme) {
  applyTheme(theme)
  try {
    localStorage.setItem(themeKey, theme)
  } catch {
    // Тема остаётся активной до перезагрузки страницы.
  }
}
