<script lang="ts">
	import { onMount } from 'svelte';
	import { highScores, updateHighScore } from '$lib/stores.js';

	export const ssr = false;

	let canvasEl = $state<HTMLCanvasElement | null>(null);

	let score = $state(0);
	let highScore = $state(0);
	let isPlaying = $state(false);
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
			highScore = scores.spaceshooter ?? 0;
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
		const PADDLE_W = 60;
		const PADDLE_H = 10;
		const PADDLE_Y = LOGICAL_H - 20;
		const BULLET_W = 4;
		const BULLET_H = 10;
		const ENEMY_W = 20;
		const ENEMY_H = 20;
		const ENEMY_SPAWN_RATE = 60;
		const BULLET_SPEED = 6;
		const ENEMY_SPEED = 2;
		const PADDLE_SPEED = 5;

		let scale = 1;
		let dpr = 1;
		let paddleX = LOGICAL_W / 2 - PADDLE_W / 2;
		let bullets: { x: number; y: number }[] = [];
		let enemies: { x: number; y: number }[] = [];
		let state: 'idle' | 'running' | 'dead' = 'idle';
		let frame = 0;
		let lastShot = 0;
		let enemyHealth: Map<number, number> = new Map();
		let lives = 3;
		let keyLeft = false;
		let keyRight = false;
		let animationFrame = 0;

		function resize() {
			const rect = canvas.getBoundingClientRect();
			scale = rect.width / LOGICAL_W;
			const displayH = LOGICAL_H * scale;
			dpr = window.devicePixelRatio || 1;
			canvas.width = rect.width * dpr;
			canvas.height = displayH * dpr;
			canvas.style.height = `${displayH}px`;
			ctx.setTransform(1, 0, 0, 1, 0, 0);
			ctx.scale(dpr, dpr);
		}

		function startGame() {
			state = 'running';
			isPlaying = true;
			paddleX = LOGICAL_W / 2 - PADDLE_W / 2;
			bullets = [];
			enemies = [];
			score = 0;
			frame = 0;
			lives = 3;
			lastShot = 0;
			enemyHealth.clear();
		}

		function endGame() {
			state = 'dead';
			isPlaying = false;
			if (score > highScore) {
				highScore = score;
				updateHighScore('spaceshooter', score);
			}
		}

		function shoot() {
			if (state === 'running' && frame - lastShot > 10) {
				bullets.push({ x: paddleX + PADDLE_W / 2 - BULLET_W / 2, y: PADDLE_Y - BULLET_H });
				lastShot = frame;
			}
		}

		const onKeydown = (event: KeyboardEvent) => {
			handleKonami(event);
			if (event.code === 'ArrowLeft' || event.code === 'KeyA') {
				keyLeft = true;
			} else if (event.code === 'ArrowRight' || event.code === 'KeyD') {
				keyRight = true;
			} else if (event.code === 'Space') {
				event.preventDefault();
				shoot();
			}
		};

		const onKeyup = (event: KeyboardEvent) => {
			if (event.code === 'ArrowLeft' || event.code === 'KeyA') {
				keyLeft = false;
			} else if (event.code === 'ArrowRight' || event.code === 'KeyD') {
				keyRight = false;
			}
		};

		const handleCanvasClick = () => {
			if (state === 'idle' || state === 'dead') {
				startGame();
			}
		};

		const tick = () => {
			if (state === 'running') {
				frame += 1;

				// Paddle movement
				if (keyLeft) paddleX = Math.max(0, paddleX - PADDLE_SPEED);
				if (keyRight) paddleX = Math.min(LOGICAL_W - PADDLE_W, paddleX + PADDLE_SPEED);

				// Spawn enemies
				if (frame % ENEMY_SPAWN_RATE === 0) {
					const x = Math.random() * (LOGICAL_W - ENEMY_W);
					const id = enemies.length;
					enemies.push({ x, y: 0 });
					enemyHealth.set(id, 1);
				}

				// Move bullets
				bullets = bullets.filter((b) => b.y > 0);
				for (const b of bullets) {
					b.y -= BULLET_SPEED;
				}

				// Move enemies
				enemies = enemies.filter((e, i) => {
					e.y += ENEMY_SPEED;
					if (e.y > LOGICAL_H) {
						if (!godMode) {
							lives -= 1;
							if (lives <= 0) {
								endGame();
							}
						}
						enemyHealth.delete(i);
						return false;
					}
					return true;
				});

				// Collision detection - bullets to enemies
				for (let i = bullets.length - 1; i >= 0; i--) {
					const b = bullets[i];
					for (let j = enemies.length - 1; j >= 0; j--) {
						const e = enemies[j];
						if (b.x < e.x + ENEMY_W && b.x + BULLET_W > e.x && b.y < e.y + ENEMY_H && b.y + BULLET_H > e.y) {
							bullets.splice(i, 1);
							score += 10;
							enemyHealth.delete(j);
							enemies.splice(j, 1);
							break;
						}
					}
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
				// Draw enemies
				ctx.fillStyle = colors.grayDark;
				for (const e of enemies) {
					ctx.fillRect(e.x, e.y, ENEMY_W, ENEMY_H);
				}

				// Draw bullets
				ctx.fillStyle = colors.accent;
				for (const b of bullets) {
					ctx.fillRect(b.x, b.y, BULLET_W, BULLET_H);
				}

				// Draw paddle
				ctx.fillStyle = colors.accent;
				ctx.beginPath();
				ctx.roundRect(paddleX, PADDLE_Y, PADDLE_W, PADDLE_H, 3);
				ctx.fill();
			}

			ctx.restore();

			animationFrame = requestAnimationFrame(tick);
		};

		resize();
		window.addEventListener('resize', resize);
		window.addEventListener('keydown', onKeydown);
		window.addEventListener('keyup', onKeyup);
		document.addEventListener('keydown', handleKonami);
		canvas.addEventListener('click', handleCanvasClick);

		startGameFn = startGame;

		tick();

		return () => {
			cancelAnimationFrame(animationFrame);
			window.removeEventListener('resize', resize);
			window.removeEventListener('keydown', onKeydown);
			window.removeEventListener('keyup', onKeyup);
			document.removeEventListener('keydown', handleKonami);
			canvas.removeEventListener('click', handleCanvasClick);
			observer.disconnect();
			unsubscribe();
		};
	});
</script>

<svelte:head>
	<title>Space Shooter - Arcade</title>
	<meta name="description" content="Defend against enemies and rack up the score." />
</svelte:head>

<section class="space-y-6">
	<div class="space-y-2">
		<h1 class="text-4xl font-bold text-black">Space Shooter</h1>
		<p class="text-gray-dark max-w-bio">
			Move with arrow keys and press space to shoot. Destroy enemies before they reach you.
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
		<canvas bind:this={canvasEl} class="w-full h-full rounded-panel" aria-label="Space Shooter game canvas"></canvas>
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
