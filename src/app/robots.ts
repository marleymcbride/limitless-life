import type { MetadataRoute } from 'next';

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: '*',
        allow: '/',
        disallow: [
          '/admin/',
          '/api/',
          '/test/',
          '/test-video-quality/',
          '/temp-senja/',
          '/beta-draft/',
          '/waitlist-thank-you/',
          '/waitlist-variant-c-form-success/',
          '/energy-audit-scorecard-success/',
          '/success/',
          '/waitlist/confirmed/',
          '/beta-access/confirmed/',
        ],
      },
    ],
    sitemap: 'https://www.limitless-life.co/sitemap.xml',
  };
}
