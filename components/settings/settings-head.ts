export function settingsHead(title: string, description: string) {
  return { meta: [
    { title: `${title} – FS GUIDE PRO` },
    { name: "description", content: description },
    { property: "og:title", content: `${title} – FS GUIDE PRO` },
    { property: "og:description", content: description },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary" },
    { name: "robots", content: "noindex" },
  ] };
}
