<script lang="ts">
	import { onMount } from 'svelte';
	import { highScores, updateHighScore } from '$lib/stores.js';

	export const ssr = false;

	let canvasEl = $state<HTMLCanvasElement | null>(null);

	let score = $state(0);
	let highScore = $state(0);
	let isPlaying = $state(false);
	let lives = $state(3);
	let gameState = $state<'idle' | 'running' | 'dead'>('idle');
	let godMode = $state(false);
	let konamiIndex = 0;
	let startGameFn: (() => void) | null = null;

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

	function handleStartGame() {
		if (startGameFn) {
			startGameFn();
		}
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
			highScore = scores.pong ?? 0;
		});

		if (!canvasEl) {
			return () => {
				unsubscribe();
			};
		}

		const canvas = canvasEl;
		const ctx = canvas.getContext('2d')!;

		let colors = (() => {
			const styles = getComputedStyle(document.documentElement);
			return {
				bg: styles.getPropertyValue('--color-bg').trim(),
				border: styles.getPropertyValue('--color-border').trim(),
				accent: styles.getPropertyValue('--color-accent').trim(),
				accentDark: styles.getPropertyValue('--color-accent-dark').trim(),
				gray: styles.getPropertyValue('--color-gray').trim(),
				grayDark: styles.getPropertyValue('--color-gray-dark').trim()
			};
		})();

		const observer = new MutationObserver(() => {
			const styles = getComputedStyle(document.documentElement);
			colors = {
				bg: styles.getPropertyValue('--color-bg').trim(),
				border: styles.getPropertyValue('--color-border').trim(),
				accent: styles.getPropertyValue('--color-accent').trim(),
				accentDark: styles.getPropertyValue('--color-accent-dark').trim(),
				gray: styles.getPropertyValue('--color-gray').trim(),
				grayDark: styles.getPropertyValue('--color-gray-dark').trim()
			};
		});

		observer.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });

		const LOGICAL_W = 640;
		const LOGICAL_H = 320;
		const PADDLE_W = 80;
		const PADDLE_H = 10;
		const BALL_SIZE = 8;
		const PADDLE_SPEED = 5;

		let scale = 1;
		let dpr = 1;
		let playerPaddleX = LOGICAL_W / 2 - PADDLE_W / 2;
		let ballX = LOGICAL_W / 2;
		let ballY = LOGICAL_H / 2;
		let ballVelX = 3;
		let ballVelY = 2;
		let state: 'idle' | 'running' | 'dead' = 'idle';
		let frame = 0;
		let animationFrame = 0;
		let mouseX = LOGICAL_W / 2;

		function resize() {
			const rect = canvas.getBoundingClientRect();
			scale = rect.width / LOGICAL_W;
			const displayH = LOGICAL_H * scale;
			dpr = window.devicePixelRatio || 1;
			canvas.width = rect.width * dpr;
			canvas.height = displayH * dpr;
			ctx.scale(scale * dpr, scale * dpr);
		}

		function startGame() {
			state = 'running';
			isPlaying = true;
			gameState = 'running';
			score = 0;
			lives = 3;
			frame = 0;
			ballX = LOGICAL_W / 2;
			ballY = LOGICAL_H / 2;
			ballVelX = 3;
			ballVelY = 2;
			playerPaddleX = LOGICAL_W / 2 - PADDLE_W / 2;
		}

		function endGame() {
			state = 'dead';
			isPlaying = false;
			gameState = 'dead';
			if (score > highScore) {
				highScore = score;
				updateHighScore('pong', score);
			}
		}

		function handleMouseMove(event: MouseEvent) {
			const rect = canvas.getBoundingClientRect();
			mouseX = ((event.clientX - rect.left) / rect.width) * LOGICAL_W;
			mouseX = Math.max(0, Math.min(LOGICAL_W - PADDLE_W, mouseX - PADDLE_W / 2));
		}

		function handleTouchMove(event: TouchEvent) {
			if (event.touches.length > 0) {
				const rect = canvas.getBoundingClientRect();
				mouseX = ((event.touches[0].clientX - rect.left) / rect.width) * LOGICAL_W;
				mouseX = Math.max(0, Math.min(LOGICAL_W - PADDLE_W, mouseX - PADDLE_W / 2));
			}
		}

		function handleCanvasClick() {
			if (state === 'idle' || state === 'dead') {
				startGame();
			}
		}

		const tick = () => {
			if (state === 'running') {
				frame += 1;

				// Player paddle movement (follow mouse/touch)
				playerPaddleX = mouseX;

				// Ball movement
				ballX += ballVelX;
				ballY += ballVelY;

				// Ball collision with left/right walls
				if (ballX - BALL_SIZE / 2 < 0 || ballX + BALL_SIZE / 2 > LOGICAL_W) {
					ballVelX *= -1;
					ballX = Math.max(BALL_SIZE / 2, Math.min(LOGICAL_W - BALL_SIZE / 2, ballX));
				}

				// Ball collision with top wall
				if (ballY - BALL_SIZE / 2 < PADDLE_H) {
					ballVelY = Math.abs(ballVelY) + 0.5;
					ballY = PADDLE_H + BALL_SIZE / 2;
				}

				// Ball collision with bottom (Player paddle)
				if (
					ballY + BALL_SIZE / 2 > LOGICAL_H - PADDLE_H &&
					ballX > playerPaddleX &&
					ballX < playerPaddleX + PADDLE_W
				) {
					ballVelY = -Math.abs(ballVelY) - 0.5;
					ballY = LOGICAL_H - PADDLE_H - BALL_SIZE / 2;
					score += 10;
				}

				// Ball out of bounds (miss)
				if (ballY < 0 || ballY > LOGICAL_H) {
					if (!godMode) {
						lives -= 1;
						if (lives <= 0) {
							endGame();
						}
					}
					ballX = LOGICAL_W / 2;
					ballY = LOGICAL_H / 2;
					ballVelX = (Math.random() > 0.5 ? 1 : -1) * 3;
					ballVelY = (Math.random() > 0.5 ? 1 : -1) * 2;
				}
			}

			// Draw
			ctx.fillStyle = colors.bg;
			ctx.fillRect(0, 0, LOGICAL_W, LOGICAL_H);

			// Add clipping region to prevent rendering outside canvas bounds
			ctx.save();
			ctx.beginPath();
			ctx.rect(0, 0, LOGICAL_W, LOGICAL_H);
			ctx.clip();

			if (state === 'running') {
				// Draw center line
				ctx.strokeStyle = colors.grayDark;
				ctx.setLineDash([5, 5]);
				ctx.beginPath();
				ctx.moveTo(0, LOGICAL_H / 2);
				ctx.lineTo(LOGICAL_W, LOGICAL_H / 2);
				ctx.stroke();
				ctx.setLineDash([]);

				// Draw top wall
				ctx.fillStyle = colors.grayDark;
				ctx.fillRect(0, 0, LOGICAL_W, PADDLE_H);

				// Draw player paddle
				ctx.fillStyle = colors.accent;
				ctx.beginPath();
				ctx.roundRect(playerPaddleX, LOGICAL_H - PADDLE_H, PADDLE_W, PADDLE_H, 2);
				ctx.fill();

				// Draw ball
				ctx.fillStyle = colors.accent;
				ctx.beginPath();
				ctx.arc(ballX, ballY, BALL_SIZE / 2, 0, Math.PI * 2);
				ctx.fill();
			}

			ctx.restore();

			animationFrame = requestAnimationFrame(tick);
		};

		resize();
		window.addEventListener('resize', resize);
		canvas.addEventListener('mousemove', handleMouseMove);
		canvas.addEventListener('touchmove', handleTouchMove);
		document.addEventListener('keydown', handleKonami);
		canvas.addEventListener('click', handleCanvasClick);

		startGameFn = startGame;

		tick();

		return () => {
			cancelAnimationFrame(animationFrame);
			window.removeEventListener('resize', resize);
			canvas.removeEventListener('mousemove', handleMouseMove);
			canvas.removeEventListener('touchmove', handleTouchMove);
			document.removeEventListener('keydown', handleKonami);
			canvas.removeEventListener('click', handleCanvasClick);
			observer.disconnect();
			unsubscribe();
		};
	});
</script>

<svelte:head>
	<title>Pong - Arcade</title>
	<meta name="description" content="Classic Pong. Defend your side and keep the ball in play." />
</svelte:head>

<section class="space-y-6">
	<div class="space-y-2">
		<h1 class="text-4xl font-bold text-black">Pong</h1>
		<p class="text-gray-dark max-w-bio">
			Move your paddle with your mouse or touch to keep the ball in play.
		</p>
	</div>

	<div class="flex flex-col gap-1 text-sm text-gray">
		<p>
			High score: <span class="text-black font-bold">{highScore}</span>
		</p>
		<p>
			Current score: <span class="text-black font-bold">{score}</span>
		</p>
		<p>
			Lives: <span class="text-black font-bold">{isPlaying ? lives : '-'}</span>
		</p>
	</div>

	<div class="relative w-full aspect-[2/1] rounded-panel border border-border">
		<canvas bind:this={canvasEl} class="w-full h-full rounded-panel" aria-label="Pong game canvas"></canvas>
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
