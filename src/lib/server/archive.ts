import { DB_HOST, DB_NAME, DB_PASSWORD, DB_PORT, DB_USER } from '$app/env/private';

import { once } from '../once.ts';
import { connect } from './database.ts';
import { ArchiveRepository } from './repository.ts';

const pool = connect({
	host: DB_HOST,
	port: DB_PORT,
	user: DB_USER,
	password: DB_PASSWORD,
	database: DB_NAME
});

process.once('sveltekit:shutdown', () => {
	pool.end().catch((error: unknown) => console.error('Closing the database failed', error));
});

export const archive = new ArchiveRepository(pool);

/** The archive never changes while the app runs. */
export const getConfig = once(() => archive.config());
