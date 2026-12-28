<script lang="ts">
	import { resolve } from '$app/paths';
	import { page } from '$app/state';

	const links = [
		{ route: '/(archive)', href: resolve('/(archive)'), name: 'Home' },
		{ route: '/about', href: resolve('about/'), name: 'About' },
		{ route: '/legals', href: resolve('legals/'), name: 'Legals' },
		{ route: '/privacy-policy', href: resolve('privacy-policy/'), name: 'Privacy Policy' }
	];

	let dialog: HTMLDialogElement;
</script>

<button
	type="button"
	class="toggler opener"
	aria-label="Open Menu"
	aria-haspopup="dialog"
	onclick={() => dialog.showModal()}
>
	<svg width="20" height="20" viewBox="0 0 20 20" aria-hidden="true">
		<path d="M1 3v2h18V3zm0 8h18V9H1zm0 6h18v-2H1z" />
	</svg>
</button>

<!-- A modal dialog: the browser keeps the focus inside, closes it on Escape and gives the focus back -->
<dialog bind:this={dialog} aria-label="Menu" closedby="any">
	<button type="button" class="toggler" aria-label="Close Menu" onclick={() => dialog.close()}>
		<svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true">
			<path
				d="M18.717 6.697l-1.414-1.414-5.303 5.303-5.303-5.303-1.414 1.414 5.303 5.303-5.303 5.303 1.414 1.414 5.303-5.303 5.303 5.303 1.414-1.414-5.303-5.303z"
			/>
		</svg>
	</button>
	<nav aria-label="Main">
		<ul>
			{#each links as { route, href, name } (route)}
				<li>
					<a
						{href}
						aria-current={page.route.id === route ? 'page' : undefined}
						onclick={() => dialog.close()}
					>
						{name}
					</a>
				</li>
			{/each}
		</ul>
	</nav>
</dialog>

<style>
	dialog {
		inset: 0 0 0 auto;
		width: 420px;
		max-width: 100%;
		height: 100%;
		max-height: none;
		margin: 0;
		padding: 60px 20px 20px;
		border: 0;
		background-color: var(--white);
		font-size: 2rem;
		text-align: center;
		transform: translateX(100%);
		transition:
			transform 0.3s,
			overlay 0.3s allow-discrete,
			display 0.3s allow-discrete;
	}

	dialog[open] {
		transform: none;
	}

	@starting-style {
		dialog[open] {
			transform: translateX(100%);
		}
	}

	dialog::backdrop {
		background-color: rgba(0, 0, 0, 0.6);
	}

	/* The other properties undo the global button style, hover included */
	.toggler {
		position: absolute;
		top: 8px;
		right: 8px;
		display: flex;
		align-items: center;
		justify-content: center;
		width: 44px;
		height: 44px;
		padding: 0;
		border: 0;
		background: none;
		color: var(--gray);
		transition: none;
	}

	.opener {
		top: 50%;
		right: 0;
		color: var(--white);
		transform: translateY(-50%);
	}

	.opener:focus-visible {
		outline-offset: -4px;
	}

	svg {
		fill: currentColor;
	}

	li {
		margin-top: 20px;
	}

	/* Dark enough on white, unlike the green of the site */
	a {
		display: inline-flex;
		align-items: center;
		min-height: 44px;
		padding: 0 16px;
		color: #0b5a4c;
		text-decoration: none;
	}

	a:hover,
	a[aria-current] {
		text-decoration: underline;
		text-underline-offset: 0.3em;
	}

	dialog :focus-visible {
		outline-color: var(--gray);
	}

	@media (prefers-reduced-motion: reduce) {
		dialog {
			transition: none;
		}
	}
</style>
