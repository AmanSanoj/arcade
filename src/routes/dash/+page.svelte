<script lang="ts">
	import { onMount } from 'svelte';
	import { highScores, updateHighScore } from '$lib/stores.js';

	let canvasEl = $state<HTMLCanvasElement | null>(null);

	let score = $state(0);
	let highScore = $state(0);
	let godMode = false;
	let konamiIndex = 0;
	let isPlaying = $state(false);
	let gameState = $state<'idle' | 'running' | 'dead'>('idle');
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

	function updateScores() {
		// Scores are now reactive in the template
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
			}
			return;
		}
		konamiIndex = event.code === KONAMI[0] ? 1 : 0;
	}

	onMount(() => {
		const unsubscribe = highScores.subscribe((scores) => {
			highScore = scores.dash ?? 0;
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
		const CANVAS_H = 320;
		const GROUND_Y = CANVAS_H - 28;
		const PLAYER_W = 22;
		const PLAYER_H = 28;
		const GRAVITY = 0.55;
		const JUMP_V = -10.5;
		const INIT_SPEED = 4.2;
		const SPEED_INC = 0.0008;

		let scale = 1;
		let dpr = 1;
		let px = 60;
		let py = GROUND_Y - PLAYER_H;
		let vy = 0;
		let onGround = true;
		let obstacles: { x: number; w: number; h: number }[] = [];
		let speed = INIT_SPEED;
		let frame = 0;
		let lastObs = 0;
		let groundOffset = 0;
		let state: 'idle' | 'running' | 'dead' = 'idle';
		let animationFrame = 0;

		// Sync local state with top-level reactive state
		$effect(() => {
			gameState = state;
		});

		function reset() {
			px = 60;
			py = GROUND_Y - PLAYER_H;
			vy = 0;
			onGround = true;
			obstacles = [];
			score = 0;
			speed = INIT_SPEED;
			lastObs = 0;
			groundOffset = 0;
		}

		function jump() {
			if (state === 'running' && onGround) {
				vy = JUMP_V;
				onGround = false;
			}
		}

		function resize() {
			const rect = canvas.getBoundingClientRect();
			const displayW = Math.min(rect.width, LOGICAL_W);
			scale = displayW / LOGICAL_W;
			const displayH = CANVAS_H * scale;
			dpr = window.devicePixelRatio || 1;
			canvas.width = Math.floor(displayW * dpr);
			canvas.height = Math.floor(displayH * dpr);
			canvas.style.height = `${displayH}px`;
			ctx.setTransform(1, 0, 0, 1, 0, 0);
			ctx.scale(dpr, dpr);
		}

		function maybeSpawn() {
			const minGap = Math.max(160, 280 - score * 0.3);
			const maxGap = Math.max(240, 420 - score * 0.3);
			const gap = minGap + Math.random() * (maxGap - minGap);
			if (frame - lastObs < gap / speed) {
				return;
			}
			const h = 20 + Math.random() * 22;
			
			// Difficulty distribution: 50% easy, 30% medium, 20% hard
			const difficulty = Math.random();
			let w: number;
			if (difficulty < 0.5) {
				// Easy: narrow obstacles
				w = 10 + Math.random() * 8;
			} else if (difficulty < 0.8) {
				// Medium: medium width
				w = 18 + Math.random() * 12;
			} else {
				// Hard: wide obstacles
				w = 30 + Math.random() * 20;
			}
			
			obstacles.push({ x: LOGICAL_W + 10, w, h });
			lastObs = frame;
		}

		function collides(obs: { x: number; w: number; h: number }) {
			return px < obs.x + obs.w && px + PLAYER_W > obs.x && py < GROUND_Y && py + PLAYER_H > GROUND_Y - obs.h;
		}

		function drawRoundedRect(x: number, y: number, w: number, h: number, r: number, fill: string) {
			ctx.fillStyle = fill;
			ctx.beginPath();
			ctx.roundRect(x * scale, y * scale, w * scale, h * scale, r * scale);
			ctx.fill();
		}

		function startGame() {
			state = 'running';
			isPlaying = true;
			reset();
			vy = JUMP_V;
			onGround = false;
		}

		// Expose startGame to top level
		startGameFn = startGame;

		function endGame() {
			state = 'dead';
			isPlaying = false;
			if (Math.floor(score) > highScore) {
				highScore = Math.floor(score);
				updateHighScore('dash', highScore);
			}
		}

		function handleCanvasClick() {
			if (state === 'dead') {
				startGame();
			}
		}

		const onKeydown = (event: KeyboardEvent) => {
			handleKonami(event);
			if (event.code === 'Space') {
				event.preventDefault();
				jump();
			}
		};

		const onPointerDown = (event: PointerEvent) => {
			event.preventDefault();
			jump();
		};

		resize();
		window.addEventListener('resize', resize);
		document.addEventListener('keydown', onKeydown);
		canvas.addEventListener('pointerdown', onPointerDown);
		canvas.addEventListener('click', handleCanvasClick);

		let lastTs = 0;
		const tick = (ts: number = 0) => {
			const dt = lastTs ? Math.min(ts - lastTs, 50) : 16.667;
			const dt60 = dt / 16.667;
			lastTs = ts;
			frame += dt60;

			ctx.fillStyle = colors.bg;
			ctx.fillRect(0, 0, LOGICAL_W * scale, CANVAS_H * scale);

			if (state === 'running') {
				groundOffset = (groundOffset + speed * dt60) % 30;
				speed += SPEED_INC * dt60;
				score += dt60;
				vy += GRAVITY * dt60;
				py += vy * dt60;
				if (py >= GROUND_Y - PLAYER_H) {
					py = GROUND_Y - PLAYER_H;
					vy = 0;
					onGround = true;
				}
				maybeSpawn();
				for (const obs of obstacles) {
					obs.x -= speed * dt60;
				}
				obstacles = obstacles.filter((obs) => obs.x + obs.w > -10);
				for (const obs of obstacles) {
					if (collides(obs)) {
						if (!godMode) {
							endGame();
						}
						break;
					}
				}
			}

			ctx.strokeStyle = colors.gray;
			ctx.lineWidth = 1.5 * scale;
			ctx.beginPath();
			ctx.moveTo(0, GROUND_Y * scale);
			ctx.lineTo(LOGICAL_W * scale, GROUND_Y * scale);
			ctx.stroke();
			ctx.lineWidth = 1 * scale;

			for (let x = -groundOffset; x < LOGICAL_W; x += 30) {
				ctx.beginPath();
				ctx.moveTo(x * scale, (GROUND_Y + 6) * scale);
				ctx.lineTo((x + 14) * scale, (GROUND_Y + 6) * scale);
				ctx.stroke();
			}

			for (const obs of obstacles) {
				drawRoundedRect(obs.x, GROUND_Y - obs.h, obs.w, obs.h, 3, colors.grayDark);
			}

			const squish = state === 'running' && !onGround ? Math.max(0.8, 1 - Math.abs(vy) * 0.025) : 1;
			const drawH = PLAYER_H * squish;
			const drawY = py + (PLAYER_H - drawH);
			drawRoundedRect(px, drawY, PLAYER_W, drawH, 5, colors.accent);

			ctx.fillStyle = colors.bg;
			ctx.beginPath();
			ctx.arc((px + PLAYER_W - 6) * scale, (drawY + 8) * scale, 3 * scale, 0, Math.PI * 2);
			ctx.fill();
			ctx.fillStyle = colors.accentDark;
			ctx.beginPath();
			ctx.arc((px + PLAYER_W - 5) * scale, (drawY + 8) * scale, 1.5 * scale, 0, Math.PI * 2);
			ctx.fill();
			animationFrame = requestAnimationFrame(tick);
		};

		animationFrame = requestAnimationFrame(tick);

		return () => {
			cancelAnimationFrame(animationFrame);
			window.removeEventListener('resize', resize);
			document.removeEventListener('keydown', onKeydown);
			canvas.removeEventListener('pointerdown', onPointerDown);
			canvas.removeEventListener('click', handleCanvasClick);
			observer.disconnect();
			unsubscribe();
		};
	});
</script>

<svelte:head>
	<title>Dash - Arcade</title>
	<meta name="description" content="Endless runner arcade game." />
</svelte:head>

<section class="space-y-6">
	<div class="space-y-2">
		<h1 class="text-4xl font-bold text-black">Dash</h1>
		<p class="text-gray-dark max-w-bio">
			Time your jumps to clear each obstacle. Click to restart after crashing.
		</p>
	</div>

	<div class="flex flex-col gap-1 text-sm text-gray">
		<p>
			High score: <span class="text-black font-bold">{highScore}</span>
		</p>
		<p>
			Current score: <span class="text-black font-bold">{Math.floor(score)}</span>
		</p>
	</div>

	<div class="relative w-full aspect-[2/1] rounded-panel border border-border">
		<canvas
			bind:this={canvasEl}
			class="w-full h-full rounded-panel"
			aria-label="Dash game canvas"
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
