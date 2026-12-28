<script lang="ts">
	import type { SiteConfig } from '#lib/types.ts';

	let { config }: { config: SiteConfig } = $props();
</script>

<div class="page-about">
	<h1>About</h1>
	<strong class="sitename">drOpped-iN</strong>
	lists tracks that have been identified and posted by users on the following facebook pages:
	<ul>
		{#each Object.values(config.pages) as page (page.id)}
			<li>
				<a href="http://facebook.com/{page.facebook_id}" target="_blank" rel="noopener">
					{page.name}
				</a>
			</li>
		{/each}
	</ul>
	<div class="ribbon">
		<strong>{config.tracksCount}</strong>
		tracks
		<br />
		Last fetched on
		<strong>{config.lastPostedAt}</strong>
	</div>

	<p>
		Visitors have been busy! Redditors created Spotify and YouTube playlist out of all the track
		found here.
		<br />
		<strong>
			<a
				href="https://www.reddit.com/r/Techno/comments/g6ks7l/13000_tracks_which_were_played_at_berghain/foce19e"
				target="_blank"
				rel="noopener"
			>
				Find the playlists of your choice in this reddit thread
			</a>
		</strong>
	</p>
	<p>
		Some tracks are not available anymore on the providers (YouTube, SoundCloud) websites. I keep
		them however as an "Archive", the player will automatically load the next track.
	</p>
	<p>
		Last fetch dates from 2017. Since then Facebook changed their API and I can't fetch new data
		anymore.
	</p>
</div>

<style>
	.page-about {
		padding: 30px;
		width: 95%;
		max-width: 80ch;
		line-height: 1.5;
		margin: 0 auto;
	}
	h1 {
		margin-bottom: 16px;
		font-size: 2.4rem;
		color: var(--white);
	}

	ul {
		margin: 30px 0;
		padding-left: 10px;
	}

	li a {
		display: inline-flex;
		align-items: center;
		min-height: 44px;
	}

	.ribbon {
		font-weight: 800;
		display: inline-block;
		background-color: var(--gamma);
		padding: 15px 40px;
		margin: 20px auto;
		text-align: center;
		text-transform: uppercase;
		font-size: 0.9em;
		line-height: 1.2em;
	}

	.ribbon,
	.ribbon strong {
		color: var(--gray);
	}
</style>
