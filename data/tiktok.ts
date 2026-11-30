import raw from "@/content/tiktok.json";
import { list, rec, str } from "@/lib/content";
import type { TikTokStats } from "@/types";

const content = rec(raw);
const count = (value: unknown): number | null => typeof value === "number" && Number.isSafeInteger(value) && value >= 0 ? value : null;

export type TikTokDesign = "institucional" | "campus" | "energia" | "editorial";
const designs: TikTokDesign[] = ["institucional", "campus", "energia", "editorial"];
export const tiktokDesign: TikTokDesign = designs.includes(content.design as TikTokDesign) ? content.design as TikTokDesign : "institucional";

export const tiktokStats: TikTokStats = { followers: count(content.followers), likes: count(content.likes) };

/** Solo se admiten enlaces completos a publicaciones de la cuenta oficial. */
export const tiktokVideos = list(content.items).flatMap((item) => {
  const url = str(item.url).trim();
  const match = /^https:\/\/(?:www\.)?tiktok\.com\/@colegio\.tesla\.canete\/video\/(\d+)(?:[/?#].*)?$/i.exec(url);
  if (!match) return [];
  return [{ id: match[1], url: `https://www.tiktok.com/@colegio.tesla.canete/video/${match[1]}` }];
});
