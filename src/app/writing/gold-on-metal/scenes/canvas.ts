export type Frame = {
	ctx: CanvasRenderingContext2D;
	width: number;
	height: number;
	/** Seconds since the last frame, capped so a paused tab does not jump. */
	dt: number;
	/** Seconds since the scene started. */
	time: number;
	/** The text color and font of the page, for outlines and labels. */
	ink: string;
	font: string;
};

/** Runs `draw` every frame while the canvas is on screen. */
export function runCanvas(
	canvas: HTMLCanvasElement,
	draw: (frame: Frame) => void
) {
	const ctx = canvas.getContext('2d');
	if (!ctx) return () => {};

	const style = getComputedStyle(canvas);
	let request = 0;
	let last = 0;
	let time = 0;

	function tick(now: number) {
		request = requestAnimationFrame(tick);
		if (!ctx) return;

		const { clientWidth: width, clientHeight: height } = canvas;
		const ratio = Math.min(window.devicePixelRatio || 1, 3);
		if (canvas.width !== Math.round(width * ratio)) {
			canvas.width = Math.round(width * ratio);
			canvas.height = Math.round(height * ratio);
		}

		const dt = Math.min((now - last) / 1000, 0.05);
		last = now;
		time += dt;

		ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
		ctx.clearRect(0, 0, width, height);
		draw({
			ctx,
			width,
			height,
			dt,
			time,
			ink: style.color,
			font: style.fontFamily,
		});
	}

	const onScreen = new IntersectionObserver(([entry]) => {
		cancelAnimationFrame(request);
		last = performance.now();
		if (entry.isIntersecting) request = requestAnimationFrame(tick);
	});
	onScreen.observe(canvas);

	return () => {
		onScreen.disconnect();
		cancelAnimationFrame(request);
	};
}

type Rgb = [number, number, number];

/** Each from its shaded side to where the light hits it. */
const METALS = {
	copper: [
		[188, 108, 70],
		[243, 186, 150],
	],
	nickel: [
		[160, 162, 159],
		[222, 224, 222],
	],
	gold: [
		[226, 168, 44],
		[250, 218, 122],
	],
} satisfies Record<string, [Rgb, Rgb]>;

type Metal = keyof typeof METALS;

const blend = (a: number[], b: number[], t: number) =>
	a.map((c, i) => c + (b[i] - c) * t);

/**
 * A metal's color; `light` (0–1) is how much lamp it catches right now.
 * `over` and `amount` are for a layer that is still growing on top of it.
 */
export function metal(name: Metal, light: number, over?: Metal, amount = 0) {
	let color = blend(...METALS[name], light);
	if (over) color = blend(color, blend(...METALS[over], light), amount);
	return `rgb(${color.map(Math.round).join(' ')})`;
}

/** Light from a few fixed lamps, so metal glints as it moves past them. */
export function lampAt(x: number) {
	return 0.25 + 0.75 * Math.max(0, Math.sin(x / 46)) ** 8;
}

export const PITCH = 26;
export const CARRIER = 16;
/** Radius of the feed holes in the carrier. */
export const HOLE = 4.4;
export const PIN = 92;

/** One made-up pin, hanging from the carrier strip at (x, y). */
export function pinPath(ctx: CanvasRenderingContext2D, x: number, y: number) {
	ctx.beginPath();
	ctx.rect(x - 2, y - 1, 4, 40);
	ctx.roundRect(x - 6, y + 34, 12, 18, 3);
	ctx.roundRect(x - 3.5, y + 50, 7, PIN - 50, [0, 0, 3.5, 3.5]);
}
