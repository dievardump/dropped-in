/** Which panels are open. */
export class Ui {
	menu = $state(false);
	filters = $state(false);
	details = $state(false);

	toggleMenu = (): void => {
		this.menu = !this.menu;
	};

	toggleFilters = (): void => {
		this.filters = !this.filters;
	};

	toggleDetails = (): void => {
		this.details = !this.details;
	};
}
