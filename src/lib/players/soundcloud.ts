import { once } from '../once.ts';
import { loadScript } from './script.ts';

interface SoundCloudWidget {
	bind(event: string, listener: () => void): void;
}

interface SoundCloudApi {
	Widget: ((iframe: HTMLIFrameElement) => SoundCloudWidget) & {
		Events: { READY: string; FINISH: string; ERROR: string };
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

/** Some playlists load forever without any error. A working player is ready in 2 or 3 seconds. */
const LOAD_TIMEOUT = 10_000;

/**
 * A new player for each track: a reused one does not say when its next track is ready.
 * `play(null)` removes it.
 */
export class SoundCloudController {
	readonly #container: HTMLElement;
	readonly #onEnded: () => void;
	readonly #onUnplayable: () => void;
	#wanted: string | null = null;
	#timeout: ReturnType<typeof setTimeout> | undefined;

	constructor(container: HTMLElement, onEnded: () => void, onUnplayable: () => void) {
		this.#container = container;
		this.#onEnded = onEnded;
		this.#onUnplayable = onUnplayable;
	}

	play(trackUrl: string | null): void {
		clearTimeout(this.#timeout);
		this.#wanted = trackUrl;
		this.#container.replaceChildren();
		if (trackUrl) void this.#create(trackUrl);
	}

	destroy(): void {
		this.play(null);
	}

	async #create(trackUrl: string): Promise<void> {
		try {
			const { Widget } = await loadApi();
			// Another track was chosen while the script was loading.
			if (this.#wanted !== trackUrl) return;

			const iframe = document.createElement('iframe');
			iframe.title = 'SoundCloud player';
			iframe.width = '100%';
			iframe.height = '166';
			iframe.allow = 'autoplay';
			iframe.src = `https://w.soundcloud.com/player/?url=${encodeURIComponent(trackUrl)}&auto_play=true`;
			this.#container.replaceChildren(iframe);

			const widget = Widget(iframe);
			let failed = false;
			const on = (event: string, listener: () => void): void =>
				widget.bind(event, () => {
					// A removed player may still have a message on its way.
					if (iframe.isConnected) listener();
				});

			this.#timeout = setTimeout(this.#onUnplayable, LOAD_TIMEOUT);
			on(Widget.Events.READY, () => {
				// SoundCloud also says it is ready after an error.
				if (!failed) clearTimeout(this.#timeout);
			});
			on(Widget.Events.FINISH, this.#onEnded);
			on(Widget.Events.ERROR, () => {
				failed = true;
				clearTimeout(this.#timeout);
				this.#onUnplayable();
			});
		} catch (error) {
			console.warn(error);
		}
	}
}
