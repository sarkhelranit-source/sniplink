const isValidUrl = (string) => {
  try {
    const u = new URL(string)
    return u.protocol === 'http:' || u.protocol === 'https:'
  } catch {
    return false
  }
}

/**
 * Checks a pasted URL. Returns { url } when it can be shortened, or { error }.
 * `early` marks errors worth showing while the person is still typing; the
 * rest (an unfinished domain, say) should wait for submit.
 */
export function validateUrl(input) {
  const trimmed = input.trim()
  if (!trimmed) return { error: 'Please enter a URL.' }

  // 1. Length validation (prevent database flooding / standard browser limit)
  if (trimmed.length > 2048) {
    return { error: 'URL is too long (maximum 2048 characters).', early: true }
  }

  // 2. Spaces check
  if (/\s/.test(trimmed)) return { error: 'URL cannot contain spaces.', early: true }

  // 3. Protocol validation
  const protocolMatch = trimmed.match(/^([^/:]+):(?:\/\/)?/)
  if (protocolMatch) {
    const proto = protocolMatch[1].toLowerCase()
    if (proto !== 'http' && proto !== 'https') {
      return { error: 'Only HTTP and HTTPS protocols are supported.', early: true }
    }
  }

  // Auto-prepend https:// if missing
  const url = trimmed.match(/^https?:\/\//) ? trimmed : `https://${trimmed}`
  if (!isValidUrl(url)) {
    return { error: 'Please enter a valid URL (e.g., https://example.com).' }
  }

  const hostname = new URL(url).hostname.toLowerCase()

  // 4. Loop / Self-shortening prevention
  const disallowedHosts = [window.location.hostname.toLowerCase(), 'snip.rsarkhel.com']
  if (disallowedHosts.includes(hostname)) {
    return { error: 'Cannot shorten links pointing to Sniplink itself.', early: true }
  }

  // 5. Basic domain name format validation (must contain a dot unless it is localhost or IP)
  const isIp = /^(\d{1,3}\.){3}\d{1,3}$/.test(hostname) || hostname.includes(':')
  if (hostname !== 'localhost' && !isIp && !hostname.includes('.')) {
    return { error: 'Please enter a valid domain name (e.g., example.com).' }
  }

  return { url, hostname }
}

/** Mirrors the rule in backend/lambdas/CreateShortURL.ts. Empty is fine: aliases are optional. */
export function aliasError(alias) {
  const value = alias.trim()
  if (!value) return ''
  if (!/^[a-zA-Z0-9-_]{3,30}$/.test(value)) {
    return 'Use 3 to 30 letters, numbers, dashes or underscores.'
  }
  // GET /my-urls is an API route, so a link with this name could never open.
  if (value === 'my-urls') return 'That alias is reserved. Please choose another one.'
  return ''
}
