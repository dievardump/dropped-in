<script lang="ts">
	import type { ErrorProps } from './$types';

	let { error }: ErrorProps = $props();
</script>

<p>{error.message}</p>

<style>
	p {
		text-align: center;
	}
</style>
