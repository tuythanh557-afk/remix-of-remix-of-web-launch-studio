// The existing public Lovable deployment serves these immutable asset pointers.
// External hosts do not implement the /__l5e asset-serving endpoint.
const ASSET_ORIGIN = "https://shuffled-alibi-mystery.lovable.app";

export function mediaUrl(asset: { url: string }): string {
  return new URL(asset.url, ASSET_ORIGIN).href;
}