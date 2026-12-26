import { once } from '../once.ts';
import { loadScript, SKIP_DELAY } from './script.ts';

interface SoundCloudWidget {
	bind(event: string, listener: () => void): void;
	load(url: string, options: { auto_play: boolean }): void;
	pause(): void;
}

interface SoundCloudApi {
	Widget: ((iframe: HTMLIFrameElement) => SoundCloudWidget) & {
		Events: { FINISH: string; ERROR: string };
	};
}

declare global {
	interface Window {
		SC?: SoundCloudApi;
	}
}

const loadApi = once(async (): Promise<SoundCloudApi> => {
	await loadScript('https://w.soundcloud.com/player/api.js');
	if (!window.SC) throw new Error('The SoundCloud player API is missing');
	return window.SC;
});

/** One player, reused from track to track. `play(null)` pauses it. */
export class SoundCloudController {
	readonly #container: HTMLElement;
	readonly #onEnded: () => void;
	#widget: SoundCloudWidget | null = null;
	#wanted: string | null = null;
	#creating = false;
	#destroyed = false;
	#skip: ReturnType<typeof setTimeout> | undefined;

	constructor(container: HTMLElement, onEnded: () => void) {
		this.#container = container;
		this.#onEnded = onEnded;
	}

	play(trackUrl: string | null): void {
		clearTimeout(this.#skip);
		this.#wanted = trackUrl;
		if (this.#widget) {
			if (trackUrl) this.#widget.load(encodeURIComponent(trackUrl), { auto_play: true });
			else this.#widget.pause();
		} else if (trackUrl && !this.#creating) {
			void this.#create();
		}
	}

	destroy(): void {
		this.#destroyed = true;
		clearTimeout(this.#skip);
	}

	async #create(): Promise<void> {
		this.#creating = true;
		try {
			const api = await loadApi();
			if (this.#destroyed || !this.#wanted) return;
			const iframe = document.createElement('iframe');
			iframe.title = 'SoundCloud player';
			iframe.width = '100%';
			iframe.height = '166';
			iframe.allow = 'autoplay';
			iframe.src = `https://w.soundcloud.com/player/?url=${encodeURIComponent(this.#wanted)}&auto_play=true`;
			this.#container.replaceChildren(iframe);
			this.#widget = api.Widget(iframe);
			this.#widget.bind(api.Widget.Events.FINISH, () => {
				if (this.#wanted) this.#onEnded();
			});
			this.#widget.bind(api.Widget.Events.ERROR, () => {
				clearTimeout(this.#skip);
				if (this.#wanted) this.#skip = setTimeout(this.#onEnded, SKIP_DELAY);
			});
		} catch (error) {
			console.warn(error);
		} finally {
			this.#creating = false;
		}
	}
}
