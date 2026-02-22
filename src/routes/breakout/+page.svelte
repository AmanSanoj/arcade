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
			accent: styles.getPropertyValue('--color-accent').trim(),
			accentDark: styles.getPropertyValue('--color-accent-dark').trim(),
			gray: styles.getPropertyValue('--color-gray').trim(),
			grayDark: styles.getPropertyValue('--color-gray-dark').trim(),
			grayLight: styles.getPropertyValue('--color-gray-light').trim()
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
			highScore = scores.breakout ?? 0;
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
		const PADDLE_W = 80;
		const PADDLE_H = 10;
		const PADDLE_Y = LOGICAL_H - 22;
		const BALL_R = 7;
		const BK_COLS = 10;
		const BK_ROWS = 5;
		const BK_GAP = 4;
		const BK_MARGIN = 4;
		const BK_TOP = 24;
		const BK_H = 14;
		const BK_W = (LOGICAL_W - BK_MARGIN * 2 - BK_GAP * (BK_COLS - 1)) / BK_COLS;
		const INIT_SPEED = 4.5;
		const PADDLE_SPEED = 6;

		let scale = 1;
		let dpr = 1;
		let state: 'idle' | 'running' | 'dead' | 'won' = 'idle';
		let bricks: { x: number; y: number; alive: boolean; color: string }[] = [];
		let paddleX = LOGICAL_W / 2;
		let ballX = LOGICAL_W / 2;
		let ballY = PADDLE_Y - BALL_R - 2;
		let velX = 0;
		let velY = 0;
		let speed = INIT_SPEED;
		let keyLeft = false;
		let keyRight = false;
		let animationFrame = 0;

		// Sync local state with top-level reactive state
		$effect(() => {
			gameState = state;
		});

		function resize() {
			const rect = canvas.getBoundingClientRect();
			const displayW = Math.min(rect.width, LOGICAL_W);
			scale = displayW / LOGICAL_W;
			const displayH = LOGICAL_H * scale;
			dpr = window.devicePixelRatio || 1;
			canvas.width = displayW * dpr;
			canvas.height = displayH * dpr;
			canvas.style.height = `${displayH}px`;
			ctx.setTransform(1, 0, 0, 1, 0, 0);
			ctx.scale(dpr, dpr);
		}

		function makeBricks() {
			const palette = [
				colors.accentDark,
				colors.accent,
				colors.grayDark,
				colors.gray,
				colors.grayLight
			];
			bricks = [];
			for (let r = 0; r < BK_ROWS; r += 1) {
				for (let c = 0; c < BK_COLS; c += 1) {
					bricks.push({
						x: BK_MARGIN + c * (BK_W + BK_GAP),
						y: BK_TOP + r * (BK_H + BK_GAP),
						alive: true,
						color: palette[r % palette.length]
					});
				}
			}
		}

		function reset() {
			paddleX = LOGICAL_W / 2;
			ballX = LOGICAL_W / 2;
			ballY = PADDLE_Y - BALL_R - 2;
			const angle = -Math.PI / 2 + (Math.random() - 0.5) * 0.9;
			speed = INIT_SPEED;
			velX = speed * Math.cos(angle);
			velY = speed * Math.sin(angle);
			score = 0;
			makeBricks();
		}

		function start(preserveScore = false) {
			const savedScore = score;
			reset();
			if (preserveScore) {
				score = savedScore;
			}
			state = 'running';
		}

		function startGame() {
			const preserve = state === 'won';
			state = 'running';
			isPlaying = true;
			start(preserve);
		}

		// Expose startGame to top level
		startGameFn = startGame;

		function handleCanvasClick() {
			if (state === 'dead' || state === 'won') {
				startGame();
			}
		}

		const onPointerDown = (event: PointerEvent) => {
			if (event.pointerType === 'touch') {
				return;
			}
			handleCanvasClick();
		};

		const onMouseMove = (event: MouseEvent) => {
			if (state !== 'running') {
				return;
			}
			const rect = canvas.getBoundingClientRect();
			paddleX = (event.clientX - rect.left) / scale;
		};

		const onTouchMove = (event: TouchEvent) => {
			if (state !== 'running') {
				return;
			}
			event.preventDefault();
			const rect = canvas.getBoundingClientRect();
			paddleX = (event.touches[0].clientX - rect.left) / scale;
		};

		const onKeydown = (event: KeyboardEvent) => {
			handleKonami(event);
			if (state !== 'running') {
				return;
			}
			if (event.code === 'ArrowLeft') {
				event.preventDefault();
				keyLeft = true;
			}
			if (event.code === 'ArrowRight') {
				event.preventDefault();
				keyRight = true;
			}
		};

		const onKeyup = (event: KeyboardEvent) => {
			if (event.code === 'ArrowLeft') {
				keyLeft = false;
			}
			if (event.code === 'ArrowRight') {
				keyRight = false;
			}
		};

		resize();
		window.addEventListener('resize', resize);
		canvas.addEventListener('pointerdown', onPointerDown);
		canvas.addEventListener('mousemove', onMouseMove);
		canvas.addEventListener('touchmove', onTouchMove, { passive: false });
		canvas.addEventListener('touchend', handleCanvasClick, { passive: true });
		document.addEventListener('keydown', onKeydown);
		document.addEventListener('keyup', onKeyup);

		let lastTs = 0;
		const tick = (ts: number = 0) => {
			const dt = lastTs ? Math.min(ts - lastTs, 50) : 16.667;
			const dt60 = dt / 16.667;
			lastTs = ts;

			if (state === 'running') {
				if (keyLeft) paddleX -= PADDLE_SPEED * dt60;
				if (keyRight) paddleX += PADDLE_SPEED * dt60;
				paddleX = Math.max(PADDLE_W / 2, Math.min(LOGICAL_W - PADDLE_W / 2, paddleX));

				ballX += velX * dt60;
				ballY += velY * dt60;

				if (ballX - BALL_R < 0) {
					ballX = BALL_R;
					velX = Math.abs(velX);
				}
				if (ballX + BALL_R > LOGICAL_W) {
					ballX = LOGICAL_W - BALL_R;
					velX = -Math.abs(velX);
				}
				if (ballY - BALL_R < 0) {
					ballY = BALL_R;
					velY = Math.abs(velY);
				}

				const paddleLeft = paddleX - PADDLE_W / 2;
				const paddleRight = paddleX + PADDLE_W / 2;
				if (velY > 0 && ballY + BALL_R >= PADDLE_Y && ballY - BALL_R <= PADDLE_Y + PADDLE_H && ballX >= paddleLeft && ballX <= paddleRight) {
					const hit = (ballX - paddleX) / (PADDLE_W / 2);
					const angle = hit * (Math.PI / 3);
					const mag = Math.hypot(velX, velY);
					velX = mag * Math.sin(angle);
					velY = -Math.abs(mag * Math.cos(angle));
				}

				if (ballY - BALL_R > LOGICAL_H) {
					if (godMode) {
						ballY = LOGICAL_H - BALL_R;
						velY = -Math.abs(velY);
					} else {
						state = 'dead';							isPlaying = false;						if (score > highScore) {
							highScore = score;
							updateHighScore('breakout', highScore);
						}
					}
				}

				for (const brick of bricks) {
					if (!brick.alive) {
						continue;
					}
					if (ballX + BALL_R > brick.x && ballX - BALL_R < brick.x + BK_W && ballY + BALL_R > brick.y && ballY - BALL_R < brick.y + BK_H) {
						brick.alive = false;
						score += 1;
						if (score > highScore) {
							highScore = score;
							updateHighScore('breakout', highScore);
						}
						const ol = ballX + BALL_R - brick.x;
						const or_ = brick.x + BK_W - (ballX - BALL_R);
						const ot = ballY + BALL_R - brick.y;
						const ob = brick.y + BK_H - (ballY - BALL_R);
						if (Math.min(ol, or_) < Math.min(ot, ob)) {
							velX = -velX;
						} else {
							velY = -velY;
						}
						speed = Math.min(INIT_SPEED + score * 0.07, 9);
						const mag = Math.hypot(velX, velY);
						velX = (velX / mag) * speed;
						velY = (velY / mag) * speed;
						break;
					}
				}

				if (bricks.every((brick) => !brick.alive)) {
					state = 'won';
					isPlaying = false;
				}
			}

			ctx.fillStyle = colors.bg;
			ctx.fillRect(0, 0, LOGICAL_W * scale, LOGICAL_H * scale);

			for (const brick of bricks) {
				if (!brick.alive) {
					continue;
				}
				ctx.fillStyle = brick.color;
				ctx.beginPath();
				ctx.roundRect(brick.x * scale, brick.y * scale, BK_W * scale, BK_H * scale, 2 * scale);
				ctx.fill();
			}

			ctx.fillStyle = colors.accent;
			ctx.beginPath();
			ctx.roundRect((paddleX - PADDLE_W / 2) * scale, PADDLE_Y * scale, PADDLE_W * scale, PADDLE_H * scale, 4 * scale);
			ctx.fill();

			ctx.fillStyle = colors.accentDark;
			ctx.beginPath();
			ctx.arc(ballX * scale, ballY * scale, BALL_R * scale, 0, Math.PI * 2);
			ctx.fill();

			animationFrame = requestAnimationFrame(tick);
		};

		reset();
		animationFrame = requestAnimationFrame(tick);

		return () => {
			cancelAnimationFrame(animationFrame);
			window.removeEventListener('resize', resize);
			canvas.removeEventListener('pointerdown', onPointerDown);
			canvas.removeEventListener('mousemove', onMouseMove);
			canvas.removeEventListener('touchmove', onTouchMove);
			canvas.removeEventListener('touchend', handleCanvasClick);
			document.removeEventListener('keydown', onKeydown);
			document.removeEventListener('keyup', onKeyup);
			observer.disconnect();
			unsubscribe();
		};
	});
</script>

<svelte:head>
	<title>Breakout - Arcade</title>
	<meta name="description" content="Breakout with simple arcade controls." />
</svelte:head>

<section class="space-y-6">
	<div class="space-y-2">
		<h1 class="text-4xl font-bold text-black">Breakout</h1>
		<p class="text-gray-dark max-w-bio">
			Keep the ball alive and clear every brick. Click to restart after losing.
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
			aria-label="Breakout game canvas"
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
