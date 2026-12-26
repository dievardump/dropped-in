import { createContext } from 'svelte';
import type { TrackList } from './track-list.svelte.ts';
import type { Ui } from './ui.svelte.ts';

// Contexts and not module state: on the server, module state is shared between visitors.
export const [getTrackList, setTrackList] = createContext<TrackList>();
export const [getUi, setUi] = createContext<Ui>();
