const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

/** `2017-08-09 12:27:16` becomes `Aug 09 2017 12:27:16`. No timezone is involved. */
export function formatPostDate(value: string): string {
	const match = /^(\d{4})-(\d{2})-(\d{2}) (\d{2}:\d{2}:\d{2})$/.exec(value);
	const month = MONTHS[Number(match?.[2]) - 1];
	if (!match || !month) return value;
	return `${month} ${match[3]} ${match[1]} ${match[4]}`;
}

export function datePart(value: string): string {
	return value.slice(0, 10);
}

/** Keeps simple address harvesters away, as on the old site. */
export function obfuscateEmail(email: string): string {
	return email.replace('@', ' [at] ');
}
