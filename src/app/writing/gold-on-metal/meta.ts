const PATH = '/writing/gold-on-metal';

export const META = {
	en: {
		path: PATH,
		title: 'learning to put gold on metal',
		description:
			'a lot of gold on my trial day, a strip that tore fifteen times, and what an apprentice surface coater actually does.',
		date: 'dec 2026',
	},
	de: {
		path: `${PATH}/de`,
		title: 'wie das gold aufs metall kommt',
		description:
			'ein probetag mit sehr viel gold, ein band, das fünfzehnmal reißt, und was man als azubi zum oberflächenbeschichter eigentlich macht.',
		date: 'dez 2026',
	},
};

export type Lang = keyof typeof META;

export const LANGS = Object.keys(META) as Lang[];

export const chapterNumber = (index: number) =>
	String(index + 1).padStart(2, '0');
