export const NEWSZ9_URL = "https://www.newsz9.com";
const configuredUrl = new URL(process.env.NEXT_PUBLIC_SITE_URL || NEWSZ9_URL);
export const SITE_URL = ["newsz9.com", "www.newsz9.com"].includes(configuredUrl.hostname)
  ? NEWSZ9_URL
  : configuredUrl.origin;

export function articleUrl(slug: string) {
  return `${SITE_URL}/article/${encodeURIComponent(slug)}`;
}
export const publisher = {
  name: "Azad", brand: "NEWSZ9", location: "Nellore, Andhra Pradesh, India",
  email: "goldyajit@gmail.com", phone: "9032442428", authorName: "Goldy Ajit",
};
export const POLICY_DATE = "2026-10-27";
export const publisherEnglish = {
  ...publisher, name: "Azad", brand: "NEWSZ9", location: "Nellore, Andhra Pradesh, India", authorName: "Goldy Ajit",
};
export const trustLinks = [
  { href: "/about-us", label: "About Us" },
  { href: "/contact-us", label: "Contact Us" },
  { href: "/privacy-policy", label: "Privacy Policy" },
  { href: "/terms-and-conditions", label: "Terms and Conditions" },
  { href: "/disclaimer", label: "Disclaimer" },
  { href: "/editorial-policy", label: "Editorial Policy" },
  { href: "/corrections-policy", label: "Corrections Policy" },
  { href: "/grievance", label: "Grievances" },
];
