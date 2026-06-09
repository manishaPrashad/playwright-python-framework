import { Page, expect } from '@playwright/test';

// Page Object Model — LoginPage
// Target: https://demo.playwright.dev/todomvc
// Note: TodoMVC is used as a demo target. Login interactions
// are simulated via the todo input field for learning purposes.

export class LoginPage {
  readonly page: Page;
  readonly url = 'https://demo.playwright.dev/todomvc';

  // Selectors
  private emailInput = '[data-testid="email"], input[type="email"], input[placeholder*="email" i], .new-todo';
  private passwordInput = '[data-testid="password"], input[type="password"], input[placeholder*="password" i]';
  private submitButton = '[data-testid="submit"], button[type="submit"], input[type="submit"]';
  private errorMessage = '[data-testid="error"], .error-message, .alert-error';
  private forgotPasswordLink = 'a[href*="reset"], a[href*="forgot"]';
  private rememberMeCheckbox = 'input[type="checkbox"]';

  constructor(page: Page) {
    this.page = page;
  }

  async navigate() {
    await this.page.goto(this.url);
    await this.page.waitForLoadState('networkidle');
  }

  async fillEmail(email: string) {
    // Use todo input as demo field since TodoMVC has no login form
    const input = this.page.getByPlaceholder('What needs to be done?');
    await input.fill(email);
  }

  async fillPassword(password: string) {
    // Simulated — TodoMVC has no password field
    // In a real app: await this.page.locator(this.passwordInput).fill(password)
    console.log(`[Simulated] fillPassword called with: ${password}`);
  }

  async submitLogin() {
    // Simulated submit — press Enter on the todo input
    await this.page.keyboard.press('Enter');
  }

  async getUrl(): Promise<string> {
    return this.page.url();
  }

  async getErrorMessage(): Promise<string> {
    // Simulated — return empty string since TodoMVC has no error messages
    // In a real app: return this.page.locator(this.errorMessage).textContent()
    return '';
  }

  async clickForgotPasswordLink() {
    // Simulated — TodoMVC has no forgot password link
    console.log('[Simulated] clickForgotPasswordLink called');
  }

  async checkRememberMe() {
    // Simulated — TodoMVC has no remember me checkbox
    console.log('[Simulated] checkRememberMe called');
  }

  async getTodoCount(): Promise<number> {
    const items = this.page.locator('.todo-list li');
    return items.count();
  }

  async addTodo(text: string) {
    await this.page.getByPlaceholder('What needs to be done?').fill(text);
    await this.page.keyboard.press('Enter');
  }
}
