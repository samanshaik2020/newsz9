import { SITE_URL, publisher } from "./site-config";

const socialProfiles = (process.env.NEWSZ9_SOCIAL_PROFILES ?? "").split(",").flatMap((profile) => {
  try {
    const url = new URL(profile.trim());
    return url.protocol === "https:" && !url.username && !url.password ? [url.href] : [];
  } catch {
    return [];
  }
});

export const publisherSchema = {
  "@type": "Organization",
  "@id": `${SITE_URL}/#organization`,
  name: publisher.brand,
  url: `${SITE_URL}/`,
  logo: {
    "@type": "ImageObject",
    url: `${SITE_URL}/branding/newsz9-publisher.png`,
    width: 196,
    height: 196,
  },
  ...(socialProfiles.length ? { sameAs: [...new Set(socialProfiles)] } : {}),
};

export const websiteSchema = {
  "@type": "WebSite",
  "@id": `${SITE_URL}/#website`,
  name: publisher.brand,
  url: `${SITE_URL}/`,
  inLanguage: "te",
  publisher: { "@id": publisherSchema["@id"] },
};
