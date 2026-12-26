const KEY = 'intro-seen';

/**
 * True when the introduction was already closed in this browser. Also true when storage is blocked:
 * it could never be remembered as closed, and would come back on every visit.
 */
export function introSeen(storage: () => Storage = () => localStorage): boolean {
	try {
		return storage().getItem(KEY) !== null;
	} catch {
		return true;
	}
}

export function rememberIntro(storage: () => Storage = () => localStorage): void {
	try {
		storage().setItem(KEY, '1');
	} catch {
		// Storage is blocked or full: the introduction is closed for this visit only.
	}
}
