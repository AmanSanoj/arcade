<script lang="ts">
	import { games } from '$lib/games.js';

	const topGames = games.slice(0, 2);
	const mainWebsite = 'https://amansan.me'; // Update with your actual website URL
</script>

<svelte:head>
	<title>Arcade - Main Menu</title>
	<meta name="description" content="Choose a game to play in the Arcade." />
</svelte:head>

<main class="main-content">
	<!-- Hero Section -->
	<section class="hero">
		<div class="hero-text">
			<h1>Arcade</h1>
			<p class="role">Classic Games Collection</p>
			<p class="bio">
				A collection of browser-based arcade games built with modern web tech.
				All scores are saved locally, so you can keep improving over time.
			</p>
			<div class="hero-actions">
				<a href="/games" class="btn primary">All Games</a>
				<a href={mainWebsite} class="btn secondary" target="_blank" rel="noopener">Main Website</a>
			</div>
		</div>
	</section>

	<!-- Featured Games -->
	<section class="section">
		<h2>Featured Games</h2>
		<ul class="game-list">
			{#each topGames as game}
				<li>
					<a href={`/${game.slug}`}>
						<span class="game-title">{game.title}</span>
						<span class="game-desc">{game.description}</span>
					</a>
				</li>
			{/each}
		</ul>
		<a href="/games" class="view-all link-fill">All games <i class="ph-fill ph-arrow-right"></i></a>
	</section>
</main>

<style>
	.main-content {
		max-width: 760px;
		width: 100%;
		box-sizing: border-box;
		margin: 0 auto;
		padding: 2em 1.5em 4em;
	}

	/* ── Hero ───────────────────────────────────────────── */
	.hero {
		padding: 1em 0 3em;
		border-bottom: 1px solid var(--color-border);
	}

	.hero h1 {
		font-size: 3em;
		margin: 0 0 0.3em;
	}

	.role {
		font-size: 1.1em;
		color: var(--color-accent);
		font-weight: 600;
		margin: 0 0 1em;
	}

	.bio {
		font-size: 1em;
		color: var(--color-gray);
		max-width: 520px;
		line-height: 1.7;
		margin: 0 0 1.5em;
	}

	.hero-actions {
		display: flex;
		gap: 0.75em;
		margin-bottom: 1.5em;
		flex-wrap: wrap;
	}

	.btn {
		display: inline-block;
		padding: 0.55em 1.3em;
		border-radius: var(--radius-control);
		font-size: 0.9em;
		font-weight: 600;
		text-decoration: none;
		transition: opacity 0.15s;
	}

	.btn:hover {
		opacity: 0.8;
	}

	.btn.primary {
		background: var(--color-accent);
		color: #fff;
	}

	.btn.secondary {
		border: 2px solid var(--color-accent);
		color: var(--color-accent);
	}

	/* ── Sections ───────────────────────────────────────── */
	.section {
		padding: 2.5em 0;
		border-bottom: 1px solid var(--color-border);
	}

	.section:last-child {
		border-bottom: none;
	}

	.section h2 {
		font-size: 1.3em;
		font-weight: 700;
		text-transform: uppercase;
		letter-spacing: 0.06em;
		color: var(--color-gray);
		margin: 0 0 1.2em;
	}

	/* ── Games ─────────────────────────────────────────── */
	.game-list {
		list-style: none;
		padding: 0;
		margin: 0 0 1em;
		display: flex;
		flex-direction: column;
		gap: 0.5em;
	}

	.game-list li a {
		display: flex;
		justify-content: space-between;
		align-items: baseline;
		gap: 1em;
		text-decoration: none;
		padding: 0.6em 0;
		border-bottom: 1px solid var(--color-border);
		color: inherit;
	}

	.game-list li a:hover .game-title {
		color: var(--color-accent);
	}

	.game-title {
		font-weight: 500;
	}

	.game-desc {
		font-size: 0.85em;
		color: var(--color-gray);
		white-space: nowrap;
		overflow: hidden;
		text-overflow: ellipsis;
	}

	.view-all {
		font-size: 0.9em;
		font-weight: 600;
		display: inline-flex;
		align-items: center;
		gap: 0.4em;
	}

	@media (max-width: 600px) {
		.main-content {
			padding: 1.5em 1em 3em;
		}

		.hero {
			padding: 2.5em 0 2em;
		}

		.hero h1 {
			font-size: 2.2em;
		}

		.hero-actions {
			gap: 0.5em;
		}

		.game-list li a {
			flex-direction: column;
			gap: 0.15em;
			align-items: flex-start;
		}

		.game-desc {
			white-space: normal;
		}
	}

	@media (max-width: 400px) {
		.hero h1 {
			font-size: 1.9em;
		}

		.btn {
			padding: 0.5em 1em;
			font-size: 0.85em;
		}
	}
</style>
