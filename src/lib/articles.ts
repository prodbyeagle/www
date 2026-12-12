import { LANGS, META } from '@/app/writing/gold-on-metal/meta';

/** Newest first, as listed on the home page (in english, like the rest). */
export const ARTICLES = [META.en];

/** Every language version, for the sitemap. */
export const ARTICLE_PATHS = LANGS.map((lang) => META[lang].path);
