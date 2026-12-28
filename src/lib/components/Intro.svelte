<script lang="ts">
	import type { Attachment } from 'svelte/attachments';
	import { on } from 'svelte/events';
	import { resolve } from '$app/paths';
	import { introSeen, rememberIntro } from '#lib/intro.ts';
	import type { SiteConfig } from '#lib/types.ts';

	let { config }: { config: SiteConfig } = $props();

	const tracksCount = $derived(new Intl.NumberFormat('en-US').format(config.tracksCount));
	const until = $derived(config.lastPostedAt && ` until ${config.lastPostedAt.slice(0, 4)}`);

	let dialog: HTMLDialogElement | undefined;

	const openOnFirstVisit: Attachment<HTMLDialogElement> = (node) => {
		dialog = node;
		if (introSeen()) return;
		node.showModal();
		// Otherwise the browser picks the link, which comes first.
		node.querySelector('button')?.focus();
		// The content fills the dialog: a click on the dialog itself is on the backdrop.
		return on(node, 'click', (event) => {
			if (event.target === node) node.close();
		});
	};

	function leave(): void {
		// The page can be gone before the close event is sent.
		rememberIntro();
		dialog?.close();
	}
</script>

<dialog
	aria-labelledby="intro-title"
	aria-describedby="intro-text"
	onclose={() => rememberIntro()}
	{@attach openOnFirstVisit}
>
	<div class="content">
		<h2 id="intro-title">Welcome</h2>
		<p id="intro-text">
			<strong class="sitename">drOpped-iN</strong> lists <strong>{tracksCount}</strong> tracks
			played at Berghain and Panorama Bar{until}, as reported by users on Facebook, and lets you
			play them.
		</p>
		<div class="actions">
			<a href={resolve('about/')} onclick={leave}>More on the About page</a>
			<form method="dialog">
				<button>Got it</button>
			</form>
		</div>
	</div>
</dialog>

<style>
	dialog {
		width: calc(100% - 32px);
		max-width: 440px;
		padding: 0;
		border: 1px solid rgba(255, 255, 255, 0.12);
		border-radius: 14px;
		background-color: #262626;
		color: #d0d0d0;
		box-shadow: 0 20px 60px rgba(0, 0, 0, 0.6);
	}

	dialog::backdrop {
		background-color: rgba(0, 0, 0, 0.7);
	}

	.content {
		padding: 24px;
	}

	h2 {
		font-size: 2.2rem;
		color: var(--white);
	}

	p {
		margin: 12px 0 24px;
		line-height: 1.5;
	}

	strong {
		color: var(--white);
	}

	.actions {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: space-between;
		gap: 12px 16px;
	}

	a {
		display: inline-flex;
		align-items: center;
		min-height: 44px;
		font-size: 1.4rem;
		color: #4cc9b2;
	}

	form {
		margin-left: auto;
	}

	button {
		min-height: 44px;
		padding: 0 24px;
		border: 0;
		border-radius: 999px;
		background-color: var(--green);
		color: var(--gray);
		font: 700 1.5rem / 1.2 sans-serif;
		transition: background-color 0.2s;
	}

	button:hover {
		border: 0;
		background-color: #4cc9b2;
		color: var(--gray);
	}

	a:focus-visible,
	button:focus-visible {
		outline: 2px solid var(--white);
		outline-offset: 2px;
	}

	@media (prefers-reduced-motion: reduce) {
		button {
			transition: none;
		}
	}
</style>
