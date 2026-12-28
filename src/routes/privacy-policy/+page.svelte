<script lang="ts">
	import { resolve } from '$app/paths';
	import TextPage from '#lib/components/TextPage.svelte';
	import { obfuscateEmail } from '#lib/format.ts';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
</script>

<svelte:head>
	<title>Privacy Policy - drOpped-iN</title>
</svelte:head>

<TextPage>
	<h1>Privacy Policy</h1>

	<p>Last updated: December 28, 2026</p>

	<p>
		This Privacy Policy describes Our policies and procedures on the collection, use and disclosure
		of Your information when You use the Service.
	</p>

	<p>
		We use Your Personal Data only to provide and secure the Service, and to answer the requests You
		send Us. This Privacy Policy has been created with the help of
		<a href="https://www.termsfeed.com/privacy-policy-generator/">Privacy Policy Generator</a>
		.
	</p>

	<h2>Interpretation and Definitions</h2>
	<h3>Interpretation</h3>
	<p>
		The words of which the initial letter is capitalized have meanings defined under the following
		conditions.
	</p>
	<p>
		The following definitions shall have the same meaning regardless of whether they appear in
		singular or in plural.
	</p>

	<h3>Definitions</h3>
	<p>For the purposes of this Privacy Policy:</p>
	<ul>
		<li>
			<strong>You</strong>
			means the individual accessing or using the Service, or the legal entity on behalf of which such
			individual is accessing or using the Service, as applicable.
		</li>
		<li>
			<strong>We</strong>
			(also "Us" or "Our") refers to the owner of drOpped-iN, identified on the
			<a href={resolve('legals/')}>Legals</a>
			page.
		</li>
		<li>
			<strong>Website</strong>
			refers to drOpped-iN, accessible from dropped-in.dievardump.com
		</li>
		<li>
			<strong>Service</strong>
			refers to the Website.
		</li>
		<li>
			<strong>Personal Data</strong>
			is any information that relates to an identified or identifiable individual.
		</li>
		<li>
			<strong>Cookies</strong>
			are small files that are placed on Your Device by a website.
		</li>
		<li>
			<strong>Device</strong>
			means any device that can access the Service such as a computer, a cellphone or a digital tablet.
		</li>
		<li>
			<strong>Usage Data</strong>
			refers to the technical data that a browser sends automatically with each request.
		</li>
	</ul>

	<h2>Collecting and Using Your Personal Data</h2>
	<h3>Types of Data Collected</h3>

	<h4>Personal Data</h4>
	<p>
		The Service never asks You for personal information. The only data collected when You use it is
		Usage Data.
	</p>

	<h4>Usage Data</h4>
	<p>
		Usage Data may be kept in server logs. It may include Your Device's Internet Protocol address
		(IP address), browser type, browser version, the pages of Our Service that You visit, Your
		searches, and the date and time of Your visit.
	</p>

	<h4>Search</h4>
	<p>
		The text You search for and the filters You choose are sent to Our server to return the results.
	</p>

	<h4>Cookies and Embedded Players</h4>
	<p>This Website does not set any Cookies and does not use any analytics service.</p>
	<p>
		When You close the introduction message or switch Autoplay on or off, this choice is remembered
		in Your browser's local storage. It contains no Personal Data and is never sent to Us.
	</p>
	<p>
		Tracks are played by the embedded players of YouTube (Google) and SoundCloud, and thumbnails are
		loaded from the websites of YouTube, SoundCloud and DailyMotion. Players are only loaded when
		You open a track, whereas thumbnails are loaded with the list of tracks. When players or
		thumbnails are loaded, these third parties receive Your IP address and may set their own
		Cookies. We have no control over their practices: please review their privacy policies.
	</p>

	<h3>Use of Your Personal Data</h3>
	<p>We may use Personal Data for the following purposes:</p>
	<ul>
		<li>
			<strong>To provide and secure the Service.</strong>
		</li>
		<li>
			<strong>To manage Your requests:</strong>
			to answer the requests You send Us by email.
		</li>
	</ul>

	<h3>Retention of Your Personal Data</h3>
	<p>
		We will retain Your Personal Data, including Usage Data, only for as long as is necessary for
		the purposes set out in this Privacy Policy or to comply with Our legal obligations.
	</p>

	<h3>Transfer of Your Personal Data</h3>
	<p>
		The third parties that provide the embedded players and thumbnails may process data outside Your
		country, including in the United States.
	</p>

	<h3>Disclosure of Your Personal Data</h3>
	<p>We never sell Your Personal Data or share it for marketing purposes.</p>
	<h4>Hosting</h4>
	<p>Your Personal Data may be processed by the hosting provider of the Service.</p>
	<h4>Law enforcement</h4>
	<p>
		We may disclose Your Personal Data if required to do so by law or in response to valid requests
		by public authorities (e.g. a court or a government agency).
	</p>

	<h3>Security of Your Personal Data</h3>
	<p>
		The security of Your Personal Data is important to Us, but remember that no method of
		transmission over the Internet, or method of electronic storage is 100% secure. While We strive
		to use reasonable means to protect Your Personal Data, We cannot guarantee its absolute
		security.
	</p>

	<h2>Children's Privacy</h2>
	<p>
		The Service does not ask anyone, including children, for personal information. If You are a
		parent or guardian and You believe that Your child has sent Us Personal Data, please contact Us.
	</p>

	<h2>Links to Other Websites</h2>
	<p>
		Our Service may contain links to other websites that are not operated by Us. If You click on a
		third party link, You will be directed to that third party's site. We strongly advise You to
		review the privacy policy of every site You visit.
	</p>
	<p>
		We have no control over and assume no responsibility for the content, privacy policies or
		practices of any third party sites or services.
	</p>

	<h2>Changes to this Privacy Policy</h2>
	<p>
		We may update Our Privacy Policy from time to time. Changes are posted on this page, and the
		"Last updated" date at the top of this Privacy Policy is updated.
	</p>
	<p>
		You are advised to review this Privacy Policy periodically for any changes. Changes to this
		Privacy Policy are effective when they are posted on this page.
	</p>

	<h2>Contact Us</h2>
	<p>If You have any questions about this Privacy Policy, You can contact Us:</p>
	<ul>
		<li>
			By email:
			<a href="mailto:{data.email}">{obfuscateEmail(data.email)}</a>
		</li>
	</ul>
</TextPage>
