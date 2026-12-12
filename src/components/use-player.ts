'use client';

import {
	useAnimationFrame,
	useMotionValue,
	type MotionValue,
} from 'motion/react';
import { useEffect, useRef, useState } from 'react';

import { streamUrl, type Beat } from '@/lib/beats';

export type Player = {
	/** The loaded beat, playing or paused. */
	beat: Beat | null;
	playing: boolean;
	/** Seconds. */
	time: number;
	/** Seconds; 0 until the first part of the file is in. */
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

/** Starts an element; if the browser refuses, reports what it really does. */
function play(el: HTMLAudioElement, onRefused: (playing: boolean) => void) {
	el.play().catch(() => {
		// A closed element has no handlers left and nothing to report.
		if (el.onplay) onRefused(!el.paused);
	});
}

/** Silences an element for good. */
function release(el: HTMLAudioElement) {
	el.onplay = el.onpause = el.onended = null;
	el.ontimeupdate = el.onloadedmetadata = el.onerror = null;
	el.pause();
	// Stops the download too.
	el.removeAttribute('src');
	el.load();
}

/**
 * One beat at a time. `playing` follows the audio element itself, so media
 * keys and unplugged headphones stay in sync. Nothing loads until a beat is
 * selected.
 */
export function usePlayer(): Player {
	const audio = useRef<HTMLAudioElement | null>(null);
	const [beat, setBeat] = useState<Beat | null>(null);
	const [playing, setPlaying] = useState(false);
	const [time, setTime] = useState(0);
	const [duration, setDuration] = useState(0);
	const progress = useMotionValue(0);

	useEffect(
		() => () => {
			if (audio.current) release(audio.current);
			audio.current = null;
		},
		[]
	);

	useAnimationFrame(() => {
		const el = audio.current;
		if (el?.duration) progress.set(el.currentTime / el.duration);
	});

	function unload() {
		if (audio.current) release(audio.current);
		audio.current = null;
	}

	function close() {
		unload();
		setPlaying(false);
		setBeat(null);
	}

	function load(next: Beat) {
		unload();
		const el = new Audio(streamUrl(next));
		el.onplay = () => setPlaying(true);
		el.onpause = () => setPlaying(false);
		el.onended = close;
		el.onerror = close;
		el.ontimeupdate = () => setTime(el.currentTime);
		el.onloadedmetadata = () => setDuration(el.duration);
		audio.current = el;

		progress.set(0);
		setTime(0);
		setDuration(0);
		setBeat(next);
		setPlaying(true);

		play(el, setPlaying);
	}

	function toggle() {
		const el = audio.current;
		if (!el) return;
		if (playing) el.pause();
		else play(el, setPlaying);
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
