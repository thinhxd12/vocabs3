import {
  DEFAULT_ART,
  toArtImage,
  type ArtImage,
  type RandomArtwork,
} from "#lib/art.ts";
import { addToast } from "#lib/toast.svelte.ts";

const RANDOM_URL = "https://api.getdailyart.com/api/artworks/random";

/**
 * The walk starts on the built-in painting, then follows DailyArt's random
 * artwork API. Every visit starts over, so going back is instant.
 */
export const art = $state<{
  image: ArtImage;
  loading: boolean;
  hasPrevious: boolean;
}>({
  image: DEFAULT_ART,
  loading: false,
  hasPrevious: false,
});

const history: ArtImage[] = [];
let index = -1;
/** Bumped by every visit, so a request from the last one cannot land here. */
let generation = 0;

async function step(direction: 1 | -1) {
  const target = index + direction;

  if (target >= -1 && target < history.length) {
    index = target;
    art.image = index === -1 ? DEFAULT_ART : history[index];
    art.hasPrevious = index > -1;
    return;
  }

  if (direction < 0 || art.loading) return;

  const from = index;
  const visit = generation;
  art.loading = true;
  try {
    const response = await fetch(RANDOM_URL, {
      signal: AbortSignal.timeout(8_000),
    });
    if (!response.ok) throw new Error(`DailyArt answered ${response.status}`);

    const image = toArtImage((await response.json()) as RandomArtwork);
    if (!image.mainImage || !image.title) {
      throw new Error("DailyArt sent no painting");
    }
    if (visit !== generation) return;

    history.push(image);

    // The reader may have walked back while the request was in flight.
    if (index === from) {
      index = history.length - 1;
      art.image = image;
      art.hasPrevious = true;
    }
  } catch {
    // Offline or the API is down: the painting on the wall stays put.
    if (visit === generation) {
      addToast({
        type: "error",
        title: "Could not reach DailyArt",
        message: "Showing the painting already on the wall.",
      });
    }
  } finally {
    if (visit === generation) art.loading = false;
  }
}

/** Opens the walk on the built-in painting, whatever was read last visit. */
export function showArt() {
  generation += 1;
  history.length = 0;
  index = -1;
  art.image = DEFAULT_ART;
  art.hasPrevious = false;
  art.loading = false;
}

export function nextArt() {
  void step(1);
}

export function prevArt() {
  void step(-1);
}
