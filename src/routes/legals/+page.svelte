<script lang="ts">
	import TextPage from '#lib/components/TextPage.svelte';
	import { obfuscateEmail } from '#lib/format.ts';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
</script>

<svelte:head>
	<title>Legals - drOpped-iN</title>
</svelte:head>

<TextPage>
	<h1>Legal Disclosure</h1>
	<p>Information in accordance with Section 5 DDG</p>
	<p>
		{data.owner.name}
		<br />
		{data.owner.street}
		<br />
		{data.owner.city}
		<br />
	</p>

	<h2>Contact Information</h2>
	<p>
		<strong>E-Mail:</strong>
		<a href="mailto:{data.owner.email}">{obfuscateEmail(data.owner.email)}</a>
	</p>
	<h2>Disclaimer</h2>

	<h3>Accountability for content</h3>
	<p>
		The contents of our pages have been created with the utmost care. However, we cannot guarantee
		the contents' accuracy, completeness or timeliness. According to statutory provisions, we are
		furthermore responsible for our own content on these web pages. In this matter, please note that
		we are not obliged to monitor the transmitted or saved information of third parties, or
		investigate circumstances pointing to illegal activity. Our obligations to remove or block the
		use of information under generally applicable laws remain unaffected by this as per Articles 4
		to 8 of the Digital Services Act (Regulation (EU) 2022/2065).
	</p>
	<h3>Accountability for links</h3>
	<p>
		Responsibility for the content of external links (to web pages of third parties) lies solely
		with the operators of the linked pages. No violations were evident to us at the time of linking.
		Should any legal infringement become known to us, we will remove the respective link
		immediately.
	</p>
	<h3>Copyright</h3>
	<p>
		Our web pages and their contents are subject to German copyright law. Unless expressly permitted
		by law, every form of utilizing, reproducing or processing works subject to copyright protection
		on our web pages requires the prior consent of the respective owner of the rights. Individual
		reproductions of a work are only allowed for private use. The materials from these pages are
		copyrighted and any unauthorized use may violate copyright laws.
	</p>
</TextPage>
