/** Adds a provider's script to the page. */
export function loadScript(src: string): Promise<void> {
	return new Promise((resolve, reject) => {
		const script = document.createElement('script');
		script.src = src;
		script.async = true;
		script.onload = () => resolve();
		script.onerror = () => {
			script.remove();
			reject(new Error(`Could not load ${src}`));
		};
		document.head.append(script);
	});
}

/** An unavailable track stays on screen this long, with a way to stay on it, before the next one starts. */
export const SKIP_DELAY = 5_000;
