'use client';

import {
	useAnimationFrame,
	useMotionValue,
	type MotionValue,
} from 'motion/react';
import { useEffect, useRef, useState } from 'react';

import type { Beat } from '@/lib/beats';

export type Player = {
	/** The loaded beat, playing or paused. */
	beat: Beat | null;
	playing: boolean;
	/** Seconds. */
	time: number;
	/** Seconds; 0 while the file is still loading. */
	duration: number;
	/** 0–1, updated every frame. */
	progress: MotionValue<number>;
	/** Play a beat, or pause/resume it if it is the loaded one. */
	select: (beat: Beat) => void;
	toggle: () => void;
	/** Jump to a fraction (0–1) of the track. */
	seek: (fraction: number) => void;
	close: () => void;
};

/**
 * Fetches the whole file. The host answers range requests with all of it, and
 * without ranges Chrome cannot seek and Safari will not play at all; a blob
 * URL always supports them.
 */
async function download(src: string) {
	const res = await fetch(src);
	if (!res.ok) throw new Error(`${src}: ${res.status}`);
	return res.blob();
}

/** Silences an element for good. */
function release(el: HTMLAudioElement) {
	el.onplay = el.onpause = el.onended = null;
	el.ontimeupdate = el.onloadedmetadata = null;
	el.pause();
}

/**
 * One beat at a time. `playing` follows the audio element itself, so media
 * keys and unplugged headphones stay in sync. Nothing loads until a beat is
 * selected.
 */
export function usePlayer(): Player {
	const audio = useRef<HTMLAudioElement | null>(null);
	/** The loaded file; freed when the beat changes or the player closes. */
	const blobUrl = useRef<string | null>(null);
	/** Play/pause pressed while still loading, applied once it is ready. */
	const wantsPlay = useRef(false);
	const [beat, setBeat] = useState<Beat | null>(null);
	const [playing, setPlaying] = useState(false);
	const [time, setTime] = useState(0);
	const [duration, setDuration] = useState(0);
	const progress = useMotionValue(0);

	useEffect(
		() => () => {
			if (audio.current) release(audio.current);
			if (blobUrl.current) URL.revokeObjectURL(blobUrl.current);
			audio.current = blobUrl.current = null;
		},
		[]
	);

	useAnimationFrame(() => {
		const el = audio.current;
		if (el?.duration) progress.set(el.currentTime / el.duration);
	});

	function unload() {
		if (audio.current) release(audio.current);
		if (blobUrl.current) URL.revokeObjectURL(blobUrl.current);
		audio.current = blobUrl.current = null;
	}

	function close() {
		unload();
		setPlaying(false);
		setBeat(null);
	}

	function load(next: Beat) {
		unload();
		const el = new Audio();
		// Claims the click for this element, so Safari still lets it play once
		// the download is done.
		el.load();
		el.onplay = () => setPlaying(true);
		el.onpause = () => setPlaying(false);
		el.onended = close;
		el.ontimeupdate = () => setTime(el.currentTime);
		el.onloadedmetadata = () => setDuration(el.duration);
		audio.current = el;
		wantsPlay.current = true;

		progress.set(0);
		setTime(0);
		setDuration(0);
		setBeat(next);
		setPlaying(true);

		download(next.src).then(
			(blob) => {
				if (audio.current !== el) return;
				const url = URL.createObjectURL(blob);
				blobUrl.current = url;
				el.src = url;
				if (wantsPlay.current) play(el);
			},
			() => {
				if (audio.current === el) close();
			}
		);
	}

	function play(el: HTMLAudioElement) {
		el.play().catch(() => {
			if (audio.current === el) setPlaying(!el.paused);
		});
	}

	function toggle() {
		const el = audio.current;
		if (!el) return;
		wantsPlay.current = !playing;
		if (!el.src) setPlaying(!playing);
		else if (playing) el.pause();
		else play(el);
	}

	function seek(fraction: number) {
		const el = audio.current;
		if (!el?.duration) return;
		el.currentTime = Math.min(1, Math.max(0, fraction)) * el.duration;
		setTime(el.currentTime);
	}

	return {
		beat,
		playing,
		time,
		duration,
		progress,
		select: (next) => (next === beat ? toggle() : load(next)),
		toggle,
		seek,
		close,
	};
}
