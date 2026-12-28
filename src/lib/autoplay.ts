const KEY = 'autoplay';

/** On by default, and when storage is blocked. */
export function autoplayWanted(storage: () => Storage = () => localStorage): boolean {
	try {
		return storage().getItem(KEY) !== 'off';
	} catch {
		return true;
	}
}

export function rememberAutoplay(on: boolean, storage: () => Storage = () => localStorage): void {
	try {
		storage().setItem(KEY, on ? 'on' : 'off');
	} catch {
		// Storage is blocked or full: the choice lasts for this visit only.
	}
}
