<script lang="ts">
	import { onMount } from 'svelte';
	import { highScores, updateHighScore } from '$lib/stores.js';

	export const ssr = false;

	let canvasEl = $state<HTMLCanvasElement | null>(null);

	let score = $state(0);
	let highScore = $state(0);
	let timeLeft = $state(10);
	let isPlaying = $state(false);
	let godMode = $state(false);
	let konamiIndex = 0;
	let canvasWidth = 640;
	let canvasHeight = 320;
	let target = { x: 120, y: 120, r: 18 };
	let timerInterval: ReturnType<typeof setInterval> | null = null;

	const KONAMI = [
		'ArrowUp',
		'ArrowUp',
		'ArrowDown',
		'ArrowDown',
		'ArrowLeft',
		'ArrowRight',
		'ArrowLeft',
		'ArrowRight',
		'KeyB',
		'KeyA'
	];

	function startTimer() {
		if (godMode) {
			return; // No timer in god mode
		}
		if (timerInterval) {
			clearInterval(timerInterval);
		}
		timeLeft = 10;
		timerInterval = setInterval(() => {
			if (godMode) {
				return; // Don't tick in god mode
			}
			timeLeft -= 1;
			if (timeLeft <= 0) {
				endGame();
			}
		}, 1000);
	}

	function endGame() {
		if (timerInterval) {
			clearInterval(timerInterval);
			timerInterval = null;
		}
		isPlaying = false;
		if (score > highScore) {
			highScore = score;
			updateHighScore('clicker', score);
		}
	}

	function startGame() {
		score = 0;
		isPlaying = true;
		placeTarget();
		startTimer();
	}

	function readColors() {
		const styles = getComputedStyle(document.documentElement);
		return {
			bg: styles.getPropertyValue('--color-bg').trim(),
			border: styles.getPropertyValue('--color-border').trim(),
			accent: styles.getPropertyValue('--color-accent').trim(),
			accentDark: styles.getPropertyValue('--color-accent-dark').trim(),
			gray: styles.getPropertyValue('--color-gray').trim(),
			grayDark: styles.getPropertyValue('--color-gray-dark').trim()
		};
	}

	function handleKonami(event: KeyboardEvent) {
		if (event.code === KONAMI[konamiIndex]) {
			konamiIndex += 1;
			if (konamiIndex === KONAMI.length) {
				konamiIndex = 0;
				godMode = !godMode;
				
				if (godMode && timerInterval) {
					// Remove timer when entering god mode
					clearInterval(timerInterval);
					timerInterval = null;
				} else if (!godMode && isPlaying) {
					// Restart timer when exiting god mode
					startTimer();
				}
			}
			return;
		}
		konamiIndex = event.code === KONAMI[0] ? 1 : 0;
	}

	function placeTarget() {
		target.x = 24 + Math.random() * (canvasWidth - 48);
		target.y = 24 + Math.random() * (canvasHeight - 48);
	}

	function handleCanvasClick(event: MouseEvent) {
		if (!canvasEl) {
			return;
		}

		if (!isPlaying) {
			startGame();
			return;
		}

		const rect = canvasEl.getBoundingClientRect();
		const clickX = event.clientX - rect.left;
		const clickY = event.clientY - rect.top;
		const dx = clickX - target.x;
		const dy = clickY - target.y;
		if (Math.hypot(dx, dy) <= target.r) {
			score += 1;
			if (score > highScore) {
				highScore = score;
				updateHighScore('clicker', score);
			}
			placeTarget();
		}
	}

	onMount(() => {
		const unsubscribe = highScores.subscribe((scores) => {
			highScore = scores.clicker ?? 0;
		});

		if (!canvasEl) {
			return () => {
				unsubscribe();
			};
		}

		const canvas = canvasEl;
		const context = canvas.getContext('2d');
		if (!context) {
			return () => {
				unsubscribe();
			};
		}

		let colors = readColors();

		const observer = new MutationObserver(() => {
			colors = readColors();
		});
		observer.observe(document.documentElement, {
			attributes: true,
			attributeFilter: ['data-theme']
		});

		const resizeCanvas = () => {
			const rect = canvas.getBoundingClientRect();
			const dpr = window.devicePixelRatio || 1;
			canvasWidth = rect.width;
			canvasHeight = rect.height;
			canvas.width = Math.floor(rect.width * dpr);
			canvas.height = Math.floor(rect.height * dpr);
			context.setTransform(dpr, 0, 0, dpr, 0, 0);
			placeTarget();
		};

		resizeCanvas();
		window.addEventListener('resize', resizeCanvas);

		let animationFrame = 0;
		const draw = () => {
			context.clearRect(0, 0, canvasWidth, canvasHeight);
			if (colors.bg) {
				context.fillStyle = colors.bg;
				context.fillRect(0, 0, canvasWidth, canvasHeight);
			}
			if (colors.border) {
				context.strokeStyle = colors.border;
				context.strokeRect(0.5, 0.5, canvasWidth - 1, canvasHeight - 1);
			}
			if (isPlaying) {
				context.beginPath();
				context.fillStyle = colors.accent || 'currentColor';
				context.arc(target.x, target.y, target.r, 0, Math.PI * 2);
				context.fill();
			}
			animationFrame = requestAnimationFrame(draw);
		};

		draw();

		document.addEventListener('keydown', handleKonami);

		return () => {
			if (timerInterval) {
				clearInterval(timerInterval);
			}
			cancelAnimationFrame(animationFrame);
			window.removeEventListener('resize', resizeCanvas);
			document.removeEventListener('keydown', handleKonami);
			observer.disconnect();
			unsubscribe();
		};
	});
</script>

<svelte:head>
	<title>Clicker - Arcade</title>
	<meta name="description" content="A simple clicker game built on canvas." />
</svelte:head>

<section class="space-y-6">
	<div class="space-y-2">
		<h1 class="text-4xl font-bold text-black">Clicker</h1>
		<p class="text-gray-dark max-w-bio">
			Click the target as many times as you can in 10 seconds. Click to restart after time runs out.
		</p>
	</div>

	<div class="flex flex-col gap-1 text-sm text-gray">
		<p>
			High score: <span class="text-black font-bold">{highScore}</span>
		</p>
		<p>
			Current score: <span class="text-black font-bold">{score}</span>
		</p>
		{#if !godMode}
			<p>
				Time left: <span class="text-black font-bold">{timeLeft}s</span>
			</p>
		{:else}
			<p>
				<span class="text-accent font-bold">∞ UNLIMITED TIME</span>
			</p>
		{/if}
	</div>

	<div class="relative w-full aspect-[2/1] rounded-panel border border-border">
		<canvas
			bind:this={canvasEl}
			class="w-full h-full rounded-panel"
			aria-label="Clicker game canvas"
			onclick={handleCanvasClick}
		></canvas>
		{#if !isPlaying}
			<button
				class="absolute inset-0 rounded-panel flex items-center justify-center bg-black/20 text-white font-semibold hover:bg-black/30 transition-colors"
				onclick={startGame}
			>
				<span class="px-8 py-3 bg-accent rounded-control hover:bg-accent-dark transition-colors">
					{timeLeft === 10 ? 'Start' : 'Try Again'}
				</span>
			</button>
		{/if}
	</div>
</section>
