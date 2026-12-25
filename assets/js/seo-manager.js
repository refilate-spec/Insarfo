import { getAbsolutePostUrl } from './utilities.js';

/**
 * Updates client-side title, meta description, canonical link, Open Graph tags, and JSON-LD schema.
 */
export function updatePostSeoMetadata(post) {
  if (!post) return;
  const fullTitle = `${post.title} — INSARFO`;
  const desc = post.shortDescription || `Explore ${post.title} details, dates, eligibility, and official references on INSARFO.`;
  const canonicalUrl = getAbsolutePostUrl(post.id);

  document.title = fullTitle;

  const metaDesc = document.querySelector('meta[name="description"]');
  if (metaDesc) metaDesc.setAttribute('content', desc);

  const canonicalEl = document.getElementById('dynamic-canonical');
  if (canonicalEl) canonicalEl.setAttribute('href', canonicalUrl);

  const ogTitle = document.getElementById('og-title');
  if (ogTitle) ogTitle.setAttribute('content', fullTitle);

  const ogDesc = document.getElementById('og-description');
  if (ogDesc) ogDesc.setAttribute('content', desc);

  // Inject JSON-LD Structured Data
  let ldScript = document.getElementById('insarfo-json-ld');
  if (!ldScript) {
    ldScript = document.createElement('script');
    ldScript.id = 'insarfo-json-ld';
    ldScript.type = 'application/ld+json';
    document.head.appendChild(ldScript);
  }

  const schema = {
    '@context': 'https://schema.org',
    '@type': post.templateType === 'article' ? 'Article' : 'WebPage',
    headline: post.title,
    description: desc,
    datePublished: post.publishedDate,
    dateModified: post.lastUpdatedDate || post.publishedDate,
    url: canonicalUrl,
    publisher: {
      '@type': 'Organization',
      name: 'INSARFO'
    }
  };

  ldScript.textContent = JSON.stringify(schema);
}
