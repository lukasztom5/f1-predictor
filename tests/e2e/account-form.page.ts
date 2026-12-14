import { type Locator, type Page } from '@playwright/test';

export class AccountFormPage {
	readonly page: Page;
	readonly nickname: Locator;
	readonly pin: Locator;
	readonly repeatPin: Locator;
	readonly submitButton: Locator;
	readonly status: Locator;
	readonly heading: Locator;
	
	constructor(page: Page) {
		this.page = page;
		this.nickname = page.getByLabel("Nickname", { exact: true });
		this.pin = page.getByLabel("PIN", { exact: true });
		this.repeatPin = page.getByLabel("Repeat PIN", { exact: true });
		this.submitButton = page.getByRole("button", {name: "Submit" });
		this.status = page.getByRole("status");		
		this.heading = page.getByRole("heading", { name: "Season ranking" });
		
	}
	
	async goto() {
		await this.page.goto("/");
	}
	
	async submitCredentials(nickname : string , pin : string){
		await this.nickname.fill(nickname);
		await this.pin.fill(pin);
		await this.submitButton.click();
		
	}
	
	async confirmPin(pin : string ) {
		await this.repeatPin.fill(pin);		
		await this.submitButton.click();
		
	}
	
	
}