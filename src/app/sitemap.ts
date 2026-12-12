import type { MetadataRoute } from 'next';

import { ARTICLE_PATHS } from '@/lib/articles';

export default function sitemap(): MetadataRoute.Sitemap {
	return [
		{
			url: 'https://prodbyeagle.dev',
			lastModified: new Date(),
			changeFrequency: 'monthly',
			priority: 1,
		},
		...ARTICLE_PATHS.map((path) => ({
			url: `https://prodbyeagle.dev${path}`,
		})),
	];
}
