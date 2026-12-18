/**
 * Production origin. Vercel answers 200 on `www` and 308-redirects the apex
 * here, so this is the only host a canonical, og:url, sitemap entry or
 * generated service page may name.
 *
 * One constant, shared by the tests that guard the crawl contract and the
 * script that builds the service pages: changing the domain is changing this
 * and the literal URLs in `index.html`.
 */
export const SITE_ORIGIN = 'https://www.sanarseconro.com'
