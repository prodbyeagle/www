import type { Metadata } from 'next';

import { LANGS, META, type Lang } from './meta';

export function articleMetadata(lang: Lang): Metadata {
	const { path, title, description } = META[lang];
	return {
		title,
		description,
		alternates: {
			canonical: path,
			languages: Object.fromEntries(
				LANGS.map((other) => [other, META[other].path])
			),
		},
		openGraph: {
			type: 'article',
			title,
			description,
			url: path,
			siteName: 'prodbyeagle',
			locale: { en: 'en_US', de: 'de_DE' }[lang],
			images: '/opengraph-image',
		},
		twitter: {
			card: 'summary_large_image',
			title,
			description,
			creator: '@prodbyeagle',
		},
	};
}
