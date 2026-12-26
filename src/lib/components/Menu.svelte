<script lang="ts">
	import { resolve } from '$app/paths';
	import { getUi } from '#lib/context.ts';

	const ui = getUi();
</script>

<!-- inert: a closed menu is only moved off screen, the keyboard must not reach it -->
<aside class={['menu', { opened: ui.menu }]} inert={!ui.menu}>
	<button
		type="button"
		class="menu__toggler"
		title="Close Menu"
		aria-label="Close Menu"
		onclick={ui.toggleMenu}
	>
		<svg
			xmlns="http://www.w3.org/2000/svg"
			width="24"
			height="24"
			viewBox="0 0 24 24"
			aria-hidden="true"
		>
			<path
				d="M18.717 6.697l-1.414-1.414-5.303 5.303-5.303-5.303-1.414 1.414 5.303 5.303-5.303 5.303 1.414 1.414 5.303-5.303 5.303 5.303 1.414-1.414-5.303-5.303z"
			/>
		</svg>
	</button>
	<ul>
		<li>
			<a href={resolve('/(archive)')} onclick={ui.toggleMenu}>Home</a>
		</li>
		<li>
			<a href={resolve('about/')} onclick={ui.toggleMenu}>About</a>
		</li>
		<li>
			<a href={resolve('legals/')} onclick={ui.toggleMenu}>Legals</a>
		</li>
		<li>
			<a href={resolve('privacy-policy/')} onclick={ui.toggleMenu}>Privacy Policy</a>
		</li>
	</ul>
</aside>

<style>
	.menu {
		position: absolute;
		width: 420px;
		max-width: 100%;
		top: 0;
		right: 0;
		height: 100%;
		background-color: var(--white);
		color: var(--gamma);
		transform: translateX(100%);
		transition: transform 0.5s;
		z-index: 100;
		font-size: 2rem;
		text-align: center;
	}

	.menu.opened {
		transform: translateX(0);
	}

	/* Size, padding, border, background and transition undo the global button style, hover included. */
	.menu__toggler {
		position: absolute;
		right: 10px;
		top: 30px;
		transform: translateY(-50%);
		fill: var(--beta);
		cursor: pointer;
		width: 24px;
		height: 24px;
		padding: 0;
		border: 0;
		background: none;
		transition: none;
	}

	.menu__toggler svg {
		display: block;
	}

	li {
		margin-top: 45px;
	}

	a {
		text-decoration: none;
	}

	@media (max-width: 840px) {
		.menu__toggler {
			top: 20px;
		}
	}
</style>
