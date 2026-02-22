import { browser } from '$app/environment';
import { writable } from 'svelte/store';

const storageKey = 'arcade-high-scores';

function readInitialScores() {
	if (!browser) {
		return {};
	}
	try {
		const raw = localStorage.getItem(storageKey);
		if (!raw) {
			return {};
		}
		const parsed = JSON.parse(raw);
		return typeof parsed === 'object' && parsed !== null ? parsed : {};
	} catch {
		return {};
	}
}

const initialScores = readInitialScores();

export const highScores = writable(initialScores);

if (browser) {
	highScores.subscribe((scores) => {
		localStorage.setItem(storageKey, JSON.stringify(scores));
	});
}

export function updateHighScore(game, score) {
	highScores.update((scores) => {
		const current = scores[game] ?? 0;
		if (score <= current) {
			return scores;
		}
		return { ...scores, [game]: score };
	});
}
