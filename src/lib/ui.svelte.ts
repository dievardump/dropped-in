/** Which panels are open. */
export class Ui {
	menu = $state(false);
	details = $state(false);

	toggleMenu = (): void => {
		this.menu = !this.menu;
	};

	toggleDetails = (): void => {
		this.details = !this.details;
	};
}
