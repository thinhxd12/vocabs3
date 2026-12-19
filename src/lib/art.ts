export type ArtImage = {
  mainImage: string;
  /** `srcset` built from the API conversions; empty for the local fallback. */
  mainImageSrcSet: string;
  /** The small conversion, blurred behind the painting so a 3000px file is not fetched twice. */
  backgroundImage: string;
  shareDate: string;
  title: string;
  attr: string;
  meta: string;
  authorImage: string;
  author: string;
  authorYears: string;
  content: string[];
};

/** The painting shown before DailyArt answers, and when it cannot be read. */
// export const URL_IMAGE_MAIN_PAGE =
//   "https://www.getdailyart.com/en/21/paul-signac/the-red-buoy-saint-tropez";
export const DEFAULT_ART: ArtImage = {
  mainImage: "/images/main-image.webp",
  mainImageSrcSet: "",
  backgroundImage: "/images/main-image.webp",
  shareDate: "Saturday, 01 July 2023",
  title: "The Red Buoy, Saint-Tropez",
  attr: "Oil on canvas • 81 × 65 cm • 1895",
  meta: "Musée d'Orsay • Pointillism",
  authorImage: "/images/main-author.webp",
  author: "Paul Signac",
  authorYears: "11 November 1863 - 15 August 1935",
  content: [
    "Hello July!",
    "Time for an artist who in my opinion, created one of the best images of Summer ... the French Pointillist, Paul Signac!",
    "Signac was a painter and an avid sailor. He created several marine paintings, including a series of views over the port of Saint-Tropez, where he settled in 1892.",
    "In this vertical painting, the eye initially fixes on the vibrant red-orange buoy, which contrasts with the water's deep blue. The reflections of the buildings then lead the viewer's eye to the background, with lighter tones. The divisionist technique and the combination of pure colors allowed Signac to depict a glittering sea, and the glimmering light of the Midi.",
    "The Pointillist painters differ from the Impressionists, most notably in the scientific dimension of their work. Regarding the rigor of his initial work, Signac's strokes have widened for this series; the division of tones is more relaxed.",
    "P.S. Our sale is on! Save 20% on our Prints Collection and order a high-quality reproduction of the greatest masterpieces.",
  ],
};

/** The subset of https://api.getdailyart.com/api/artworks/random the page uses. */
export type RandomArtwork = {
  name: string;
  image?: string;
  imageObject?: {
    url?: string;
    medium?: string;
    small?: string;
    thumb?: string;
    width?: number;
    height?: number;
  };
  date?: string | null;
  size?: string | null;
  technique?: string | null;
  publish_date?: string | null;
  description?: string | null;
  museum?: { name?: string } | null;
  genre?: { name?: string } | null;
  like_count?: number | null;
  authors?: Array<{
    name?: string;
    image?: string;
    imageObject?: { url?: string };
    date_of_birth?: string | null;
    date_of_death?: string | null;
  }>;
};

const MONTHS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

const WEEKDAYS = [
  "Sunday",
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
];

/** `2013-01-15T00:00:00.000000Z` → `Tuesday, 15 January 2013`. */
function formatShareDate(value: string | null | undefined): string {
  if (!value) return "";
  // Some payloads carry 6 fractional digits; keep the 3 every engine parses.
  const date = new Date(value.replace(/(\.\d{3})\d+/, "$1"));
  if (Number.isNaN(date.getTime())) return value;
  return `${WEEKDAYS[date.getUTCDay()]}, ${String(date.getUTCDate()).padStart(2, "0")} ${MONTHS[date.getUTCMonth()]} ${date.getUTCFullYear()}`;
}

/** `April 6, 1849` → `6 April 1849`; unknown formats are left alone. */
function formatLifeDate(value: string | null | undefined): string {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return `${date.getDate()} ${MONTHS[date.getMonth()]} ${date.getFullYear()}`;
}

/** The API sends markdown; the wall label renders plain text. */
function plainText(value: string): string {
  return value
    .replace(/\[([^\]]*)\]\([^)]*\)/g, "$1")
    .replace(/\*{1,2}([^*]+)\*{1,2}/g, "$1");
}

export function toArtImage(artwork: RandomArtwork): ArtImage {
  const author = artwork.authors?.[0];
  const technique = artwork.technique?.trim() ?? "";
  const life = [
    formatLifeDate(author?.date_of_birth),
    formatLifeDate(author?.date_of_death),
  ].filter(Boolean);
  const image = artwork.imageObject;
  // small/thumb fit inside 500/800 boxes; medium and big are pinned to 1250/4096 wide.
  const fitWidth = (box: number) => {
    if (!image?.width || !image.height) return 0;
    return Math.round(
      image.width >= image.height ? box : (box * image.width) / image.height,
    );
  };
  const smallWidth = fitWidth(500);
  const thumbWidth = fitWidth(800);
  // The slider conversion is a 1500×682 crop, so it cannot join the painting's srcset.
  const srcSet = [
    image?.small && smallWidth ? `${image.small} ${smallWidth}w` : "",
    image?.thumb && thumbWidth ? `${image.thumb} ${thumbWidth}w` : "",
    image?.medium ? `${image.medium} 1250w` : "",
    image?.url ? `${image.url} 4096w` : "",
  ]
    .filter(Boolean)
    .join(", ");
  return {
    mainImage: image?.url ?? artwork.image ?? "",
    mainImageSrcSet: srcSet,
    backgroundImage:
      image?.small ?? image?.thumb ?? image?.url ?? artwork.image ?? "",
    shareDate: formatShareDate(artwork.publish_date),
    title: artwork.name,
    attr: [
      technique ? technique[0].toUpperCase() + technique.slice(1) : "",
      artwork.size?.trim() ?? "",
      artwork.date ?? "",
    ]
      .filter(Boolean)
      .join(" • "),
    meta: [
      artwork.like_count != null
        ? `${artwork.like_count.toLocaleString("en-US")} likes`
        : "",
      artwork.museum?.name,
      artwork.genre?.name,
    ]
      .filter(Boolean)
      .join(" • "),
    authorImage: author?.imageObject?.url ?? author?.image ?? "",
    author: author?.name ?? "",
    authorYears: life.length ? `${life.join(" - ")}` : "",
    content: (artwork.description ?? "")
      .split(/\n{2,}/)
      .map((paragraph) => plainText(paragraph).trim())
      .filter(Boolean),
  };
}
