<script lang="ts">
	import { games } from '$lib/games.js';
</script>

<svelte:head>
	<title>All Games - Arcade</title>
	<meta name="description" content="Browse all available games in the Arcade." />
</svelte:head>

<main class="main-content">
	<!-- Hero Section -->
	<section class="hero">
		<div class="hero-text">
			<h1>Game Library</h1>
			<p class="bio">
				Browse the complete collection of arcade games. Each game saves your high score
				locally so you can track your progress over time.
			</p>
		</div>
	</section>

	<!-- All Games -->
	<section class="section">
		<h2>All Games</h2>
		<ul class="game-list">
			{#each games as game}
				<li>
					<a href={`/${game.slug}`}>
						<span class="game-title">{game.title}</span>
						<span class="game-desc">{game.description}</span>
					</a>
				</li>
			{/each}
		</ul>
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
		margin: 0 0 0.5em;
	}

	.bio {
		font-size: 1em;
		color: var(--color-gray);
		max-width: 520px;
		line-height: 1.7;
		margin: 0;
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
		margin: 0;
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

	@media (max-width: 600px) {
		.main-content {
			padding: 1.5em 1em 3em;
		}

		.hero {
			padding: 1em 0 2em;
		}

		.hero h1 {
			font-size: 2.2em;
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
	}
</style>
