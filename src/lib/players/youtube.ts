import { once } from '../once.ts';
import { loadScript, SKIP_DELAY } from './script.ts';

interface YouTubePlayer {
	playVideo(): void;
	stopVideo(): void;
	loadVideoById(id: string): void;
	destroy(): void;
}

interface YouTubeApi {
	Player: new (
		element: HTMLElement,
		options: {
			width: string;
			height: string;
			videoId: string;
			events: {
				onReady: () => void;
				onStateChange: (event: { data: number }) => void;
				onError: () => void;
			};
		}
	) => YouTubePlayer;
}

declare global {
	interface Window {
		YT?: YouTubeApi;
		onYouTubeIframeAPIReady?: () => void;
	}
}

const ENDED = 0;

const loadApi = once(async (): Promise<YouTubeApi> => {
	const ready = new Promise<void>((resolve) => {
		window.onYouTubeIframeAPIReady = resolve;
	});
	await loadScript('https://www.youtube.com/iframe_api');
	await ready;
	if (!window.YT) throw new Error('The YouTube player API is missing');
	return window.YT;
});

/** One player, reused from track to track. `play(null)` stops it. */
export class YouTubeController {
	readonly #container: HTMLElement;
	readonly #onEnded: () => void;
	#player: YouTubePlayer | null = null;
	#wanted: string | null = null;
	#loaded: string | null = null;
	#ready = false;
	#creating = false;
	#destroyed = false;
	#skip: ReturnType<typeof setTimeout> | undefined;

	constructor(container: HTMLElement, onEnded: () => void) {
		this.#container = container;
		this.#onEnded = onEnded;
	}

	play(videoId: string | null): void {
		clearTimeout(this.#skip);
		this.#wanted = videoId;
		if (this.#ready) this.#sync();
		else if (videoId && !this.#creating) void this.#create();
	}

	destroy(): void {
		this.#destroyed = true;
		clearTimeout(this.#skip);
		this.#player?.destroy();
	}

	async #create(): Promise<void> {
		this.#creating = true;
		try {
			const api = await loadApi();
			if (this.#destroyed || !this.#wanted) return;
			const element = document.createElement('div');
			element.id = 'youtube-player';
			this.#container.replaceChildren(element);
			this.#loaded = this.#wanted;
			this.#player = new api.Player(element, {
				width: '420',
				height: '235',
				videoId: this.#wanted,
				events: {
					onReady: () => {
						this.#ready = true;
						if (this.#wanted === this.#loaded) this.#player?.playVideo();
						else this.#sync();
					},
					onStateChange: ({ data }) => {
						if (data === ENDED && this.#wanted) this.#onEnded();
					},
					onError: () => {
						clearTimeout(this.#skip);
						if (this.#wanted) this.#skip = setTimeout(this.#onEnded, SKIP_DELAY);
					}
				}
			});
		} catch (error) {
			// The page stays usable: post details, links and list do not need the player.
			console.warn(error);
		} finally {
			// Once the player exists, onReady takes over.
			this.#creating = this.#player !== null;
		}
	}

	#sync(): void {
		this.#loaded = this.#wanted;
		if (this.#wanted) this.#player?.loadVideoById(this.#wanted);
		else this.#player?.stopVideo();
	}
}
