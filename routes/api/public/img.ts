import { createFileRoute } from "@tanstack/react-router";

const SOURCES: Array<[RegExp, string]> = [
  [/^https:\/\/(www\.)?farming-simulator\.com\/img\//, "https://www.farming-simulator.com/"],
  [/^https:\/\/cdn\d*\.giants-software\.com\/modHub\//, "https://www.farming-simulator.com/"],
  [/^https:\/\/farmingsimulator\.wiki\.gg\/images\//, "https://farmingsimulator.wiki.gg/"],
  [/^https:\/\/static\.wikia\.nocookie\.net\//, ""],
];

export const Route = createFileRoute("/api/public/img")({
  server: {
    handlers: {
      GET: async ({ request }) => {
        const u = new URL(request.url).searchParams.get("u") ?? "";
        const src = SOURCES.find(([re]) => re.test(u));
        if (!src || /[\s<>"]/.test(u)) return new Response("Bad image", { status: 400 });
        const headers: Record<string, string> = { "User-Agent": "Mozilla/5.0 (compatible; FSGuidePro)" };
        if (src[1]) headers["Referer"] = src[1];
        const res = await fetch(u, { headers });
        const type = res.headers.get("content-type") ?? "";
        if (!res.ok || !type.startsWith("image/")) return new Response("Not found", { status: 404 });
        return new Response(res.body, { headers: { "Content-Type": type, "Cache-Control": "public, max-age=604800, immutable" } });
      },
    },
  },
});
