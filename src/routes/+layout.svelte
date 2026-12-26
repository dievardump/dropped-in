<script lang="ts">
	import '../app.css';
	import { resolve } from '$app/paths';
	import { fetchSearchPage } from '#lib/api.ts';
	import Menu from '#lib/components/Menu.svelte';
	import { setTrackList, setUi } from '#lib/context.ts';
	import { TrackList } from '#lib/track-list.svelte.ts';
	import { Ui } from '#lib/ui.svelte.ts';
	import type { LayoutProps } from './$types';

	let { children }: LayoutProps = $props();

	const ui = new Ui();
	setUi(ui);
	setTrackList(new TrackList(fetchSearchPage));
</script>

<svelte:head>
	<title>drOpped-iN - Klubnacht's tracklist</title>
	<meta
		name="description"
		content="drOpped-iN - Listing of Klubnacht's tracks identified by user and posted on facbeook."
	/>

	<meta name="twitter:card" content="summary" />
	<meta name="twitter:title" content="drOpped-iN - Klubnacht's track list" />
	<meta
		name="twitter:description"
		content="drOpped-iN - Listing of Klubnacht's tracks identified by user and posted on facbeook."
	/>
	<meta name="twitter:creator" content="@dievardump" />
	<meta name="twitter:image" content="https://dropped-in.dievardump.com/site-image.jpg" />

	<meta property="og:title" content="drOpped-iN - Klubnacht's track list" />
	<meta property="og:type" content="website" />
	<meta property="og:url" content="https://dropped-in.dievardump.com" />
	<meta property="og:image" content="https://dropped-in.dievardump.com/site-image.jpg" />
	<meta
		property="og:description"
		content="drOpped-iN - Listing of Klubnacht's tracks identified by user and posted on facbeook."
	/>
	<meta property="og:site_name" content="drOpped-iN" />
</svelte:head>

<Menu />
<header>
	<a class="site-title" href={resolve('/(archive)')}>
		<h1 class="sitename">drOpped-iN</h1>
	</a>
	<button
		type="button"
		class="menu__toggler"
		title="Open Menu"
		aria-label="Open Menu"
		onclick={ui.toggleMenu}
	>
		<svg
			xmlns="http://www.w3.org/2000/svg"
			width="20"
			height="20"
			viewBox="0 0 20 20"
			aria-hidden="true"
		>
			<path d="M1 3v2h18V3zm0 8h18V9H1zm0 6h18v-2H1z" />
		</svg>
	</button>
</header>
<main>
	{@render children()}
</main>

<style>
	.site-title {
		text-decoration: none;
	}

	header {
		padding: 20px;
		border-bottom: 1px solid var(--gamma);
		text-align: center;
		flex: 0 0 auto;
		position: relative;
	}

	/* Size, padding, border, background and transition undo the global button style, hover included. */
	.menu__toggler {
		position: absolute;
		right: 10px;
		top: 50%;
		transform: translateY(-50%);
		fill: var(--white);
		cursor: pointer;
		width: 20px;
		height: 20px;
		padding: 0;
		border: 0;
		background: none;
		transition: none;
	}

	.menu__toggler svg {
		display: block;
	}

	main {
		display: flex;
		flex-direction: row;
		width: 100vw;
		min-width: 320px;
		flex: 1 0 0;
		align-items: stretch;
		overflow: hidden;
	}

	@media (max-width: 840px) {
		h1 {
			font-size: 1.3rem;
			line-height: 1.1em;
		}

		header {
			padding: 15px;
		}

		main {
			flex-direction: column;
			overflow: auto;
		}
	}
</style>
