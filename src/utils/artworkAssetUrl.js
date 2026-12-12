const DEFAULT_ARTWORKS_BASE_URL = 'https://pub-cb88def891784611bdf4ff11b3ff0775.r2.dev'

const artworksBaseUrl = (import.meta.env.VITE_ARTWORKS_BASE_URL || DEFAULT_ARTWORKS_BASE_URL)
  .replace(/\/+$/, '')

export function resolveArtworkAssetUrl(source) {
  if (typeof source !== 'string' || !source.startsWith('/images/artworks/')) return source
  return `${artworksBaseUrl}${source}`
}
