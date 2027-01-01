/** Where it's served, as shared links and site maps need whole addresses. */
export const SITE = process.env.VERCEL
  ? "https://playstramash.vercel.app"
  : "http://localhost:3000";
