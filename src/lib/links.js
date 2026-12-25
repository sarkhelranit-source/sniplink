export const shortUrlFor = (shortcode) => `${window.location.origin}/${shortcode}`

export const withoutProtocol = (url) => url.replace(/^https?:\/\//, '')

export const formatDate = (value) =>
  new Date(value).toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' })
