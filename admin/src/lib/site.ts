/** Public reader site (Next.js on Vercel) — QR codes and shared links must use this origin */
export const PUBLIC_BOOK_SITE_URL = (
  import.meta.env.VITE_PUBLIC_BOOK_URL || 'https://social-offer.vercel.app'
).replace(/\/$/, '');

export function publicBookUrl(project: {
  slug?: string;
  id?: string;
  _id?: string;
}): string {
  const path = String(project.slug ?? project.id ?? project._id ?? '')
    .trim()
    .replace(/^\/+/, '');
  if (!path) return PUBLIC_BOOK_SITE_URL;
  return `${PUBLIC_BOOK_SITE_URL}/${path}`;
}
