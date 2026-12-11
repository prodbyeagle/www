export type ProjectLayout = 'window' | 'grid' | 'phone';

export type Project = {
	name: string;
	kind: string;
	/** Where the name links to. Without it the name is plain text. */
	href?: string;
	/** Screenshot under /public, 16:10. Until one exists a drawn placeholder is shown. */
	image?: string;
	/** Placeholder backdrop hue (oklch) and shape. */
	hue: number;
	layout: ProjectLayout;
};

// TODO: only psychiatrie is real. Replace the rest before deploying.
export const PROJECTS: Project[] = [
	{ name: 'psychiatrie', kind: 'ios app', hue: 300, layout: 'phone' },
	{ name: 'menubar thing', kind: 'mac utility', hue: 200, layout: 'window' },
	{ name: 'clip', kind: 'mac app', hue: 150, layout: 'grid' },
	{ name: 'tiny fix', kind: 'script', hue: 40, layout: 'window' },
];
