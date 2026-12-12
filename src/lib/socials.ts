export type Social = {
	label: string;
	/** Redirect path from next.config.ts. */
	href: string;
	/** Still linked, but faded: nothing new happens there. */
	inactive?: boolean;
};

export const SOCIALS: Social[] = [
	{ label: 'github', href: '/github' },
	{ label: 'youtube', href: '/yt', inactive: true },
	{ label: 'threads', href: '/threads' },
	{ label: 'instagram', href: '/instagram' },
];
