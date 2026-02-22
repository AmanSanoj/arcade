<script lang="ts">
	import { onMount } from 'svelte';
	import { highScores, updateHighScore } from '$lib/stores.js';

	let canvasEl = $state<HTMLCanvasElement | null>(null);

	let score = $state(0);
	let highScore = $state(0);
	let godMode = false;
	let konamiIndex = 0;
	let isPlaying = $state(false);
	let gameState = $state<'idle' | 'running' | 'dead' | 'won'>('idle');
	let startGameFn: (() => void) | null = null;

	function handleStartGame() {
		if (startGameFn) {
			startGameFn();
		}
	}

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

	function formatScore(value: number, size: number) {
		return String(Math.floor(value)).padStart(size, '0');
	}

function readColors() {
		const styles = getComputedStyle(document.documentElement);
		return {
			bg: styles.getPropertyValue('--color-bg').trim(),
			border: styles.getPropertyValue('--color-border').trim(),
			grid: styles.getPropertyValue('--color-gray-light').trim(),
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
			}
			return;
		}
		konamiIndex = event.code === KONAMI[0] ? 1 : 0;
	}
	onMount(() => {
		const unsubscribe = highScores.subscribe((scores) => {
			highScore = scores.snake ?? 0;
		});

		if (!canvasEl) {
			return () => {
				unsubscribe();
			};
		}

		const canvas = canvasEl;
		const ctx = canvas.getContext('2d')!;

		let colors = readColors();
		const observer = new MutationObserver(() => {
			colors = readColors();
		});
		observer.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });

		const LOGICAL_W = 640;
		const LOGICAL_H = 320;
		const COLS = 32;
		const ROWS = 16;
		let cell = 20;
		let width = COLS * cell;
		let height = ROWS * cell;
		let scale = 1;
		let state: 'idle' | 'running' | 'dead' | 'won' = 'idle';
		let snake: { x: number; y: number }[] = [];
		let dir: 'U' | 'D' | 'L' | 'R' = 'R';
		let nextDir: 'U' | 'D' | 'L' | 'R' = 'R';
		let food = { x: 0, y: 0 };
		let speed = 150;
		let timer: ReturnType<typeof setTimeout> | null = null;

		// Sync local state with top-level reactive state
		$effect(() => {
			gameState = state;
		});

		const OPP = { U: 'D', D: 'U', L: 'R', R: 'L' } as const;
		const KEY: Record<string, 'U' | 'D' | 'L' | 'R'> = {
			ArrowUp: 'U',
			KeyW: 'U',
			ArrowDown: 'D',
			KeyS: 'D',
			ArrowLeft: 'L',
			KeyA: 'L',
			ArrowRight: 'R',
			KeyD: 'R'
		};

		function rand(n: number) {
			return Math.floor(Math.random() * n);
		}

		function placeFood() {
			let candidate = { x: rand(COLS), y: rand(ROWS) };
			while (snake.some((segment) => segment.x === candidate.x && segment.y === candidate.y)) {
				candidate = { x: rand(COLS), y: rand(ROWS) };
			}
			food = candidate;
		}

		function reset() {
			const mx = Math.floor(COLS / 2);
			const my = Math.floor(ROWS / 2);
			snake = [
				{ x: mx, y: my },
				{ x: mx - 1, y: my },
				{ x: mx - 2, y: my }
			];
			dir = 'R';
			nextDir = 'R';
			score = 0;
			speed = 150;
			placeFood();
		}

		function resize() {
			const rect = canvas.getBoundingClientRect();
			cell = rect.width / COLS;
			width = rect.width;
			height = cell * ROWS;
		scale = width / LOGICAL_W;
			const dpr = window.devicePixelRatio || 1;
			canvas.width = width * dpr;
			canvas.height = height * dpr;
			canvas.style.height = `${height}px`;
			ctx.setTransform(1, 0, 0, 1, 0, 0);
			ctx.scale(dpr, dpr);
			draw();
		}

		function schedule() {
			timer = setTimeout(() => {
				step();
				if (state === 'running') {
					schedule();
				}
			}, speed);
		}

		function restart(preserveScore = false) {
			const savedScore = score;
			if (timer) {
				clearTimeout(timer);
				timer = null;
			}
			reset();
			if (preserveScore) {
				score = savedScore;
				speed = Math.max(65, 150 - score * 4);
			}
			state = 'running';
			schedule();
		}

		function step() {
			dir = nextDir;
			const head = { ...snake[0] };
			if (dir === 'U') head.y -= 1;
			if (dir === 'D') head.y += 1;
			if (dir === 'L') head.x -= 1;
			if (dir === 'R') head.x += 1;

			if (head.x < 0 || head.x >= COLS || head.y < 0 || head.y >= ROWS || snake.some((s) => s.x === head.x && s.y === head.y)) {
				if (godMode) {
					head.x = (head.x + COLS) % COLS;
					head.y = (head.y + ROWS) % ROWS;
				} else {
					state = 'dead';
					isPlaying = false;
					if (score > highScore) {
						highScore = score;
						updateHighScore('snake', highScore);
					}
					draw();
					return;
				}
			}

			snake.unshift(head);
			if (head.x === food.x && head.y === food.y) {
				score += 1;
				if (score > highScore) {
					highScore = score;
					updateHighScore('snake', highScore);
				}
				speed = Math.max(65, 150 - score * 4);
				if (snake.length === COLS * ROWS) {
					state = 'won';
					isPlaying = false;
					draw();
					return;
				}
				placeFood();
			} else {
				snake.pop();
			}

			draw();
		}

		function draw() {
			ctx.fillStyle = colors.bg;
			ctx.fillRect(0, 0, width, height);

			ctx.strokeStyle = colors.grid;
			ctx.lineWidth = 0.5;
			for (let i = 0; i <= COLS; i += 1) {
				ctx.beginPath();
				ctx.moveTo(i * cell, 0);
				ctx.lineTo(i * cell, height);
				ctx.stroke();
			}
			for (let j = 0; j <= ROWS; j += 1) {
				ctx.beginPath();
				ctx.moveTo(0, j * cell);
				ctx.lineTo(width, j * cell);
				ctx.stroke();
			}

			if (state === 'idle') {
				ctx.fillStyle = colors.bg;
				ctx.fillRect(0, 0, width, height);
				return;
			}

			ctx.fillStyle = colors.grayDark;
			ctx.beginPath();
			ctx.arc(food.x * cell + cell / 2, food.y * cell + cell / 2, cell / 2 - 1.5, 0, Math.PI * 2);
			ctx.fill();

			for (let i = snake.length - 1; i >= 0; i -= 1) {
				const segment = snake[i];
				ctx.fillStyle = i === 0 ? colors.accent : colors.accentDark;
				ctx.beginPath();
				ctx.roundRect(segment.x * cell + 1, segment.y * cell + 1, cell - 2, cell - 2, i === 0 ? 4 : 2);
				ctx.fill();
			}
		}

		function startGame() {
			const preserve = state === 'won';
			state = 'running';
			isPlaying = true;
			restart(preserve);
		}

		// Expose startGame to top level
		startGameFn = startGame;

		function handleCanvasClick() {
			if (state === 'dead' || state === 'won') {
				startGame();
			}
		}

		const onKeydown = (event: KeyboardEvent) => {
			handleKonami(event);
			const dirKey = KEY[event.code];
			if (!dirKey || state !== 'running') {
				return;
			}
			event.preventDefault();
			if (dirKey !== OPP[dir]) {
				nextDir = dirKey;
			}
		};

		let touchX = 0;
		let touchY = 0;
		const onTouchStart = (event: TouchEvent) => {
			if (state !== 'running') {
				return;
			}
			touchX = event.touches[0].clientX;
			touchY = event.touches[0].clientY;
		};
		const onTouchEnd = (event: TouchEvent) => {
			if (state !== 'running') {
				return;
			}
			const dx = event.changedTouches[0].clientX - touchX;
			const dy = event.changedTouches[0].clientY - touchY;
			if (Math.abs(dx) < 20 && Math.abs(dy) < 20) {
				return;
			}
			const dirKey = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'R' : 'L') : dy > 0 ? 'D' : 'U';
			if (dirKey !== OPP[dir]) {
				nextDir = dirKey;
			}
		};

		const onPointerDown = (event: PointerEvent) => {
			if (event.pointerType === 'touch') {
				return;
			}
			handleCanvasClick();
		};

		reset();
		resize();
		window.addEventListener('resize', resize);
		document.addEventListener('keydown', onKeydown);
		canvas.addEventListener('pointerdown', onPointerDown);
		canvas.addEventListener('touchstart', onTouchStart, { passive: true });
		canvas.addEventListener('touchend', onTouchEnd, { passive: true });

		draw();

		return () => {
			if (timer) {
				clearTimeout(timer);
			}
			window.removeEventListener('resize', resize);
			document.removeEventListener('keydown', onKeydown);
			canvas.removeEventListener('pointerdown', onPointerDown);
			canvas.removeEventListener('touchstart', onTouchStart);
			canvas.removeEventListener('touchend', onTouchEnd);
			observer.disconnect();
			unsubscribe();
		};
	});
</script>

<svelte:head>
	<title>Snake - Arcade</title>
	<meta name="description" content="Classic snake with arcade styling." />
</svelte:head>

<section class="space-y-6">
	<div class="space-y-2">
		<h1 class="text-4xl font-bold text-black">Snake</h1>
		<p class="text-gray-dark max-w-bio">
			Use arrows or WASD to steer the snake and collect targets. Click to restart after dying.
		</p>
	</div>

	<div class="flex flex-col gap-1 text-sm text-gray">
		<p>
			High score: <span class="text-black font-bold">{highScore}</span>
		</p>
		<p>
			Current score: <span class="text-black font-bold">{score}</span>
		</p>
	</div>

	<div class="relative w-full aspect-[2/1] rounded-panel border border-border">
		<canvas
			bind:this={canvasEl}
			class="w-full h-full rounded-panel"
			aria-label="Snake game canvas"
		></canvas>
		{#if !isPlaying}
			<button
				class="absolute inset-0 rounded-panel flex items-center justify-center bg-black/20 text-white font-semibold hover:bg-black/30 transition-colors"
				onclick={handleStartGame}
			>
				<span class="px-8 py-3 bg-accent rounded-control hover:bg-accent-dark transition-colors">
					{gameState === 'idle' ? 'Start' : 'Try Again'}
				</span>
			</button>
		{/if}
	</div>
</section>
