export type Social = {
	label: string;
	/** Redirect path from next.config.ts. */
	href: string;
	/** Profile picture on that platform: a file under /public or a URL. */
	avatar: string;
	/** The profile's bio, as it reads there. */
	bio?: string;
	/** Optional animated image (gif/webp) shown after the bio, under /public. */
	bioImage?: string;
	/** Asleep: faded in the list, greyed and snoring in the card. */
	inactive?: boolean;
};

export const HANDLE = '@prodbyeagle';

const GITHUB_AVATAR = 'https://github.com/prodbyeagle.png?size=80';
/** The photo used on instagram and threads. */
const PHOTO = '/socials/avatar.jpg';

// TODO: the github bio is a draft.
export const SOCIALS: Social[] = [
	{
		label: 'github',
		href: '/github',
		avatar: GITHUB_AVATAR,
		bio: 'code, mostly small tools',
	},
	{
		label: 'youtube',
		href: '/yt',
		avatar: GITHUB_AVATAR,
		bio: 'inactive. the beats are in a folder somewhere.',
		inactive: true,
	},
	{
		label: 'threads',
		href: '/threads',
		avatar: PHOTO,
		bioImage: '/socials/threads-bio.webp',
	},
	{
		label: 'instagram',
		href: '/instagram',
		avatar: PHOTO,
		bio: 'always grinding',
	},
];
