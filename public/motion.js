// Landing page and Shop the Look share one explicit pause preference.
export function motionPaused(
  search = location.search,
  read = () => localStorage.getItem('saaj:motion'),
) {
  const override = new URLSearchParams(search).get('motion')
  if (override === 'on' || override === 'off') return override === 'off'
  try {
    return read() === 'off'
  } catch {
    return false
  }
}

export function rememberMotion(paused) {
  try {
    localStorage.setItem('saaj:motion', paused ? 'off' : 'on')
  } catch {}
  const url = new URL(location.href)
  if (url.searchParams.has('motion')) {
    url.searchParams.delete('motion')
    history.replaceState(history.state, '', url)
  }
}
