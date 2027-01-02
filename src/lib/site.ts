/** Canonical origin for the production site. */
export const SITE_URL = "https://www.buildwithfabrice.io";
/** Public images are cached as immutable: bump `?v=` whenever the file changes. */
export const OG_IMAGE_PATH = "/og-image.png?v=69431e5c";
export const OG_IMAGE_URL = `${SITE_URL}${OG_IMAGE_PATH}`;

export const DEFAULT_TITLE = "Fabrice Fidel — Product Designer";
export const DEFAULT_DESCRIPTION = "Career operating system for Fabrice Fidel.";

export function canonicalUrl(path: string): string {
  if (path === "/" || path === "") return `${SITE_URL}/`;
  return `${SITE_URL}${path.startsWith("/") ? path : `/${path}`}`;
}

export function pageHead({
  title,
  description,
  path,
}: {
  title: string;
  description: string;
  path: string;
}) {
  const url = canonicalUrl(path);
  return {
    meta: [
      { title },
      { name: "description", content: description },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
      { property: "og:type", content: "website" },
      { property: "og:url", content: url },
      { property: "og:image", content: OG_IMAGE_URL },
      { property: "og:image:width", content: "1200" },
      { property: "og:image:height", content: "630" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:title", content: title },
      { name: "twitter:description", content: description },
      { name: "twitter:image", content: OG_IMAGE_URL },
    ],
    links: [{ rel: "canonical", href: url }],
  };
}

export const JSON_LD = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebSite",
      "@id": `${SITE_URL}/#website`,
      name: "Fabrice Fidel",
      url: `${SITE_URL}/`,
      description: DEFAULT_DESCRIPTION,
      publisher: { "@id": `${SITE_URL}/#person` },
    },
    {
      "@type": "Person",
      "@id": `${SITE_URL}/#person`,
      name: "Fabrice Fidel",
      url: `${SITE_URL}/`,
      jobTitle: "Product Designer",
      sameAs: ["https://x.com/4TechX", "https://github.com/FOFMAKER"],
    },
  ],
};
