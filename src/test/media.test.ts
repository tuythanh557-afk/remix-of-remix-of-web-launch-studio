import { describe, expect, it } from "vitest";
import { mediaUrl } from "@/lib/media";
import cover from "@/assets/share-cover.jpg.asset.json";
import chorus from "@/assets/dai-mong-quy-chorus.mp3.asset.json";

describe("portable existing media", () => {
  it.each([cover, chorus])("keeps $original_filename on its existing public asset host", (asset) => {
    const url = new URL(mediaUrl(asset));
    expect(url.origin).toBe("https://shuffled-alibi-mystery.lovable.app");
    expect(url.pathname).toBe(asset.url);
  });
});