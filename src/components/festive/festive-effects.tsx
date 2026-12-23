import { cache } from "react";
import { getSettings } from "@/lib/settings";
import { nowIst } from "@/lib/time";
import { ChristmasEffects } from "./christmas-effects";
import { ChristmasIntro, INTRO_PRE_PAINT_SCRIPT } from "./christmas-intro";

/** Christmas season for "Automatic": 1 December to 6 January (IST). */
export function isChristmasSeason(date = nowIst().date): boolean {
  const md = date.slice(5); // MM-DD
  return md >= "12-01" || md <= "01-06";
}

/** Festive settings for this request (one DB read shared by header, footer and effects). */
export const getFestive = cache(async () => {
  const { festiveTheme, festiveIntro } = await getSettings(["festiveTheme", "festiveIntro"]);
  const active = festiveTheme === "on" || (festiveTheme === "auto" && isChristmasSeason());
  return { active, intro: active && festiveIntro === "1" };
});

/**
 * Storefront seasonal decoration, switched in Admin → Settings → Festive decoration.
 * auto = only during the Christmas season, on = always, off = never.
 * The home-page welcome animation has its own switch and only runs while the decoration shows.
 */
export async function FestiveEffects() {
  const { active, intro } = await getFestive();
  if (!active) return null;
  return (
    <>
      {/* Must run before the header is parsed, so a first-time home visitor never sees the shop flash. */}
      {intro && <script dangerouslySetInnerHTML={{ __html: INTRO_PRE_PAINT_SCRIPT }} />}
      {intro && <ChristmasIntro />}
      <ChristmasEffects />
    </>
  );
}
