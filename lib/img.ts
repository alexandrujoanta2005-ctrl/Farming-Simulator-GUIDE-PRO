const PROXIED = /^https:\/\/((www\.)?farming-simulator\.com\/img\/|cdn\d*\.giants-software\.com\/modHub\/|farmingsimulator\.wiki\.gg\/images\/)/;
/** External game-wiki/official images block foreign Referers (esp. iOS), so they go through our image proxy. */
export function imgSrc(url: string | null | undefined): string | undefined {
  if (!url) return undefined;
  return PROXIED.test(url) ? `/api/public/img?u=${encodeURIComponent(url)}` : url;
}
