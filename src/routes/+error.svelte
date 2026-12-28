<script lang="ts">
	import { resolve } from '$app/paths';
	import type { ErrorProps } from './$types';

	let { error }: ErrorProps = $props();
</script>

<svelte:head>
	<title>{error.message} - drOpped-iN</title>
</svelte:head>

<section class="section-error">
	<h1>{error.message}</h1>
	<p><a href={resolve('/(archive)')}>Home</a></p>
</section>

<style>
	.section-error {
		flex: 1 1 0;
		text-align: center;
		padding-top: 100px;
	}
</style>
