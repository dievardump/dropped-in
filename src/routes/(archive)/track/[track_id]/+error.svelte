<script lang="ts">
	import type { ErrorProps } from './$types';

	let { error }: ErrorProps = $props();
</script>

<svelte:head>
	<title>{error.message} - drOpped-iN</title>
</svelte:head>

<h1>{error.message}</h1>

<style>
	h1 {
		margin: 30px 20px;
		text-align: center;
	}
</style>
