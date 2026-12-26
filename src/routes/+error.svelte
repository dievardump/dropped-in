<script lang="ts">
	import { resolve } from '$app/paths';
	import type { ErrorProps } from './$types';

	let { error }: ErrorProps = $props();
</script>

<section class="section-error">
	<p>{error.message}</p>
	<p><a href={resolve('/(archive)')}>Home</a></p>
</section>

<style>
	.section-error {
		flex: 1 1 0;
		text-align: center;
		padding-top: 100px;
	}
</style>
