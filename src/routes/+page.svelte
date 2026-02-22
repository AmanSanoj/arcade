<script lang="ts">
	const games = [
		{
			slug: 'clicker',
			title: 'Clicker',
			description: 'Tap the target and push your high score.'
		}
	];
</script>

<svelte:head>
	<title>Arcade - Main Menu</title>
	<meta name="description" content="Choose a game to play in the Arcade." />
</svelte:head>

<section class="space-y-6">
	<div>
		<p class="text-sm text-gray uppercase tracking-wider mb-2">Main menu</p>
		<h1 class="text-5xl font-bold text-black leading-tight">Choose a game</h1>
		<p class="text-gray-dark mt-4 max-w-bio">
			Pick a title to start playing. High scores are saved locally so you can keep
			improving over time.
		</p>
	</div>

	<div class="grid grid-cols-1 sm:grid-cols-2 gap-6">
		{#each games as game}
			<a
				href={`/games/${game.slug}`}
				class="bg-bg border border-border rounded-panel shadow p-6 hover:shadow-md transition-all duration-150 no-underline"
			>
				<h2 class="text-2xl font-bold text-black mb-2">{game.title}</h2>
				<p class="text-gray-dark">{game.description}</p>
			</a>
		{/each}
	</div>
</section>
