<script lang="ts">
	import './layout.css';
	import favicon from '$lib/assets/favicon.svg';

	let { children } = $props();
	let menuOpen = $state(false);

	function toggleMenu() {
		menuOpen = !menuOpen;
	}

	function closeMenu() {
		menuOpen = false;
	}

	function toggleTheme() {
		const root = document.documentElement;
		const current = root.getAttribute('data-theme');
		if (current === 'dark') {
			root.removeAttribute('data-theme');
			localStorage.setItem('theme', 'light');
			return;
		}
		root.setAttribute('data-theme', 'dark');
		localStorage.setItem('theme', 'dark');
	}

	function openAccessibility() {
		const trigger = document.getElementById('userway-trigger');
		if (trigger instanceof HTMLButtonElement) {
			trigger.click();
		}
	}
</script>

<svelte:head>
	<link rel="icon" href={favicon} />
	<link rel="preconnect" href="https://fonts.googleapis.com" />
	<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin="anonymous" />
	<link
		rel="stylesheet"
		href="https://fonts.googleapis.com/css2?family=Rubik:wght@400;700&display=swap"
	/>
	<link
      rel="stylesheet"
      type="text/css"
      href="https://cdn.jsdelivr.net/npm/@phosphor-icons/web@2.1.1/src/regular/style.css"
    />
    <link
      rel="stylesheet"
      type="text/css"
      href="https://cdn.jsdelivr.net/npm/@phosphor-icons/web@2.1.1/src/fill/style.css"
    />
	<script>
		(function (d) {
			var s = d.createElement('script');
			s.setAttribute('data-widget_layout', 'full');
			s.setAttribute('data-account', 'dOFJQYuFFu');
			s.setAttribute('data-trigger', 'userway-trigger');
			s.setAttribute('src', 'https://cdn.userway.org/widget.js');
			(d.body || d.head).appendChild(s);
		})(document);
	</script>
</svelte:head>

<a href="#main" class="skip-link">Skip to content</a>

<noscript>
	Please ensure Javascript is enabled for purposes of
	<a href="https://userway.org" target="_blank" rel="noopener noreferrer">website accessibility</a>.
</noscript>

<header class="sticky top-0 z-50 border-b border-border bg-bg">
	<nav class="max-w-nav mx-auto px-4 md:px-6 h-16 flex items-center justify-between gap-4" aria-label="Main navigation">
		<a href="/" class="font-bold text-black text-lg no-underline hover:text-accent transition-colors">
			Arcade
		</a>

		<div class="hidden sm:flex items-center justify-center gap-2 text-sm text-gray flex-1">
			<a href="/" class="nav-link">Home</a>
			<a href="/games/clicker" class="nav-link">Games</a>
		</div>

		<div class="hidden md:flex items-center gap-2">
			<a
				href="https://github.com/amansanoj/arcade"
				target="_blank"
				rel="noopener noreferrer"
				class="icon-link w-10 h-10 min-w-[44px] min-h-[44px]"
				aria-label="GitHub"
			>
				<i class="ph-fill ph-github-logo text-[20px]"></i>
			</a>
			<button
				type="button"
				class="icon-link w-10 h-10 min-w-[44px] min-h-[44px]"
				aria-label="Toggle dark mode"
				onclick={toggleTheme}
			>
				<i class="theme-icon--moon ph-fill ph-moon text-[20px]"></i>
				<i class="theme-icon--sun ph-fill ph-sun text-[20px]"></i>
			</button>
			<button
				type="button"
				class="icon-link w-10 h-10 min-w-[44px] min-h-[44px]"
				aria-label="Accessibility options"
				id="userway-trigger"
			>
				<i class="ph-fill ph-person-arms-spread text-[20px]"></i>
			</button>
		</div>

		<div class="flex items-center gap-2 md:hidden">
			<button
				type="button"
				class="icon-link w-10 h-10 min-w-[44px] min-h-[44px]"
				aria-label="Accessibility options"
				onclick={openAccessibility}
			>
				<i class="ph-fill ph-person-arms-spread text-[20px]"></i>
			</button>
			<button
				type="button"
				class="icon-link w-10 h-10 min-w-[44px] min-h-[44px]"
				aria-label="Toggle dark mode"
				onclick={toggleTheme}
			>
				<i class="theme-icon--moon ph-fill ph-moon text-[20px]"></i>
				<i class="theme-icon--sun ph-fill ph-sun text-[20px]"></i>
			</button>
			<button
				class="icon-link w-10 h-10 min-w-[44px] min-h-[44px]"
				aria-label="Open menu"
				aria-expanded={menuOpen}
				aria-controls="mobile-menu"
				onclick={toggleMenu}
			>
				<i class="ph-fill ph-list text-[20px]"></i>
			</button>
		</div>
	</nav>

	<div
		id="mobile-menu"
		class={`md:hidden border-t border-border bg-bg transition-opacity duration-200 ${
			menuOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'
		}`}
		aria-hidden={!menuOpen}
	>
		<div class="max-w-nav mx-auto px-4 md:px-6 py-4 flex flex-col gap-3 text-gray">
			<a href="/" class="nav-link" onclick={closeMenu}>Home</a>
			<a href="/games/clicker" class="nav-link" onclick={closeMenu}>
				Games
			</a>
			<a
				href="https://github.com/amansanoj/arcade"
				target="_blank"
				rel="noopener noreferrer"
				class="nav-link"
				onclick={closeMenu}
			>
				GitHub
			</a>
		</div>
	</div>
</header>

<main id="main" class="max-w-content mx-auto px-4 md:px-6 py-12">
	{@render children()}
</main>
