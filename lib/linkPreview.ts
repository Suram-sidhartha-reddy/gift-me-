import { load } from "cheerio";

type LinkPreview = {
  previewTitle: string | null;
  previewImage: string | null;
  previewPrice: string | null;
};

function normalizeValue(value: string | null | undefined, maxLength: number): string | null {
  if (!value) {
    return null;
  }

  const normalized = value.trim();

  if (!normalized) {
    return null;
  }

  return normalized.slice(0, maxLength);
}

function pickFirstNonEmpty(
  values: Array<string | null | undefined>,
  maxLength: number,
): string | null {
  for (const value of values) {
    const normalized = normalizeValue(value, maxLength);

    if (normalized) {
      return normalized;
    }
  }

  return null;
}

function makeAbsoluteUrl(url: string, baseUrl: string): string {
  try {
    return new URL(url, baseUrl).toString();
  } catch {
    return url;
  }
}

function extractPriceFromText(content: string): string | null {
  const compactText = content.replace(/\s+/g, " ");
  const priceMatch = compactText.match(/(?:₹|Rs\.?|INR|\$|USD|€|EUR|£)\s?\d[\d,.]*/i);

  return priceMatch ? normalizeValue(priceMatch[0], 60) : null;
}

// Metadata fetching is intentionally best-effort. Failures should never block wishlist CRUD.
export async function fetchLinkPreview(
  purchaseLink: string | null | undefined,
): Promise<LinkPreview> {
  if (!purchaseLink) {
    return {
      previewTitle: null,
      previewImage: null,
      previewPrice: null,
    };
  }

  try {
    const response = await fetch(purchaseLink, {
      headers: {
        "User-Agent": "GiftMeBot/1.0 (+https://giftme.app)",
        Accept: "text/html,application/xhtml+xml",
      },
      cache: "no-store",
    });

    if (!response.ok) {
      return {
        previewTitle: null,
        previewImage: null,
        previewPrice: null,
      };
    }

    const contentType = response.headers.get("content-type") || "";

    if (!contentType.includes("text/html")) {
      return {
        previewTitle: null,
        previewImage: null,
        previewPrice: null,
      };
    }

    const html = await response.text();
    const $ = load(html);

    const previewTitle = pickFirstNonEmpty(
      [
        $("meta[property='og:title']").attr("content"),
        $("meta[name='twitter:title']").attr("content"),
        $("meta[name='title']").attr("content"),
        $("title").text(),
      ],
      200,
    );

    const rawImage = pickFirstNonEmpty(
      [
        $("meta[property='og:image']").attr("content"),
        $("meta[name='twitter:image']").attr("content"),
        $("img").first().attr("src"),
      ],
      1000,
    );

    const previewImage = rawImage ? makeAbsoluteUrl(rawImage, purchaseLink) : null;

    const previewPrice = pickFirstNonEmpty(
      [
        $("meta[property='product:price:amount']").attr("content"),
        $("meta[property='og:price:amount']").attr("content"),
        $("meta[itemprop='price']").attr("content"),
        extractPriceFromText($.text()),
      ],
      60,
    );

    return {
      previewTitle,
      previewImage,
      previewPrice,
    };
  } catch {
    return {
      previewTitle: null,
      previewImage: null,
      previewPrice: null,
    };
  }
}