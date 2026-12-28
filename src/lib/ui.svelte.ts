/** Which panels are open, and whether the next track starts by itself. */
export class Ui {
	details = $state(false);
	filters = $state(false);
	autoplay = $state(true);

	toggleDetails = (): void => {
		this.details = !this.details;
	};

	toggleFilters = (): void => {
		this.filters = !this.filters;
	};
}
