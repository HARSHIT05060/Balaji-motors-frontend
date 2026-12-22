import { SITE_URL } from '@/lib/seo';

// Search engines and AI/answer engines (GPTBot, ClaudeBot, PerplexityBot, Google-Extended…)
// may read the whole public site; Admin and internal endpoints stay private.
const AI_BOTS = ['GPTBot', 'OAI-SearchBot', 'ChatGPT-User', 'ClaudeBot', 'Claude-SearchBot', 'PerplexityBot', 'Google-Extended', 'Applebot-Extended', 'Bingbot', 'CCBot'];
const PRIVATE = ['/admin', '/admin/', '/api/'];

export default function robots() {
  return {
    rules: [
      { userAgent: '*', allow: '/', disallow: PRIVATE },
      { userAgent: AI_BOTS, allow: ['/', '/llms.txt'], disallow: PRIVATE }
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
    host: SITE_URL
  };
}
