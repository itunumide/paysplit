export interface TokenStorage {
  get: () => string | null
  set: (token: string, remember: boolean) => void
  clear: () => void
  remember: () => boolean
}

export function createTokenStorage(key: string): TokenStorage {
  const get = () => localStorage.getItem(key) ?? sessionStorage.getItem(key)
  const set = (token: string, remember: boolean) => {
    clear()
    ;(remember ? localStorage : sessionStorage).setItem(key, token)
  }
  const clear = () => {
    localStorage.removeItem(key)
    sessionStorage.removeItem(key)
  }
  const isRemembered = () => !!localStorage.getItem(key)
  return { get, set, clear, remember: isRemembered }
}
