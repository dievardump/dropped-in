import { createPool, type Pool } from 'mysql2/promise';

export interface DatabaseOptions {
	host: string;
	port: number;
	user: string;
	password: string;
	database: string;
}

export function connect(options: DatabaseOptions): Pool {
	return createPool({
		...options,
		charset: 'utf8mb4',
		// Dates stay the strings stored in the database, as in the old API.
		dateStrings: true,
		connectionLimit: 5,
		connectTimeout: 5_000
	});
}
