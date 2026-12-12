export type Beat = {
	title: string;
	/** AAC file under /public/beats, made from the lossless master. */
	src: string;
	/** m:ss */
	length: string;
	/** Loudness over the track, 0–100, for the mini player's waveform. */
	peaks: number[];
	bpm?: number;
	/** As it sounds, e.g. 'f minor'. */
	key?: string;
};

/** Plays while it loads; see `app/stream/[file]/route.ts`. */
export const streamUrl = (beat: Beat) =>
	beat.src.replace('/beats/', '/stream/');

// The masters are 24-bit WAVs of 25–40 MB, too big to ship. This encodes a new
// one and prints its entry:
//   node scripts/add-beat.mjs "/path/to/master.wav" "title"
export const BEATS: Beat[] = [
	{
		title: 'babymama',
		src: '/beats/babymama.m4a',
		length: '1:29',
		peaks: [
			29, 28, 72, 81, 100, 68, 97, 75, 93, 81, 82, 100, 68, 97, 75, 93,
			81, 82, 100, 68, 96, 75, 92, 68, 26, 24, 19, 18,
		],
		bpm: 130,
		// Written in e minor, tuned +100 cents.
		key: 'f minor',
	},
	{
		title: 'warteschlange',
		src: '/beats/warteschlange.m4a',
		length: '2:08',
		peaks: [
			18, 18, 18, 90, 84, 86, 94, 85, 87, 100, 77, 93, 94, 73, 96, 77, 21,
			21, 21, 21, 21, 21, 21, 21, 21, 21, 21, 21,
		],
	},
	{
		title: 'crisis',
		src: '/beats/crisis.m4a',
		length: '2:06',
		peaks: [
			18, 18, 18, 92, 100, 97, 88, 100, 99, 92, 94, 100, 97, 89, 100, 99,
			93, 93, 100, 97, 89, 100, 99, 93, 93, 100, 97, 88,
		],
		bpm: 137,
		key: 'c minor',
	},
];
