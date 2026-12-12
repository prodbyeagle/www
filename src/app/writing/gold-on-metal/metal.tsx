const SHADES = {
	gold: 'metal-gold',
	silver: 'metal-silver',
	nickel: 'metal-nickel',
	tin: 'metal-tin',
};

/** A word in its own metal; a glint passes over it now and then. */
export function Metal({
	of,
	children,
}: {
	of: keyof typeof SHADES;
	children: string;
}) {
	return <span className={`metal ${SHADES[of]}`}>{children}</span>;
}
