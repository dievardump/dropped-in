import { building } from '$app/env';
import { defineEnvVars } from '@sveltejs/kit/env';
import * as v from 'valibot';

// Needed when the app starts, not when it is built: the image must contain no real value.
const required = building ? v.optional(v.string(), '') : v.pipe(v.string(), v.nonEmpty());

export const variables = defineEnvVars({
	DB_HOST: { schema: required, description: 'MariaDB host' },
	DB_PORT: {
		schema: v.pipe(
			v.optional(v.string(), '3306'),
			v.toNumber(),
			v.integer(),
			v.minValue(1),
			v.maxValue(65535)
		),
		description: 'MariaDB port, 3306 by default'
	},
	DB_USER: { schema: required, description: 'Read-only MariaDB account' },
	DB_PASSWORD: { schema: required, description: 'Password of the read-only account' },
	DB_NAME: { schema: required, description: 'Database name' },
	LEGAL_NAME: { schema: required, description: 'Site owner, shown on the Legals page' },
	LEGAL_STREET: { schema: required, description: 'Street, shown on the Legals page' },
	LEGAL_CITY: { schema: required, description: 'Postcode and city, shown on the Legals page' },
	LEGAL_EMAIL: { schema: required, description: 'Contact e-mail, shown on two pages' }
});
