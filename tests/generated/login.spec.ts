import { test, expect } from '@playwright/test';
import { LoginPage } from './login-page';

// ─── TC001: Valid navigation to app ────────────────────────────────────────
test('TC001 - App loads and is accessible', async ({ page }) => {
  const loginPage = new LoginPage(page);
  await loginPage.navigate();

  // Verify the app loaded correctly
  await expect(page).toHaveTitle(/TodoMVC/);
  await expect(page.getByPlaceholder('What needs to be done?')).toBeVisible();
});

// ─── TC002: Data-driven input tests ────────────────────────────────────────
const inputTestData = [
  { label: 'valid task text',    inputText: 'Buy groceries' },
  { label: 'numeric input',      inputText: '12345' },
  { label: 'special characters', inputText: 'Task with symbols' },
  { label: 'long text',          inputText: 'This is a very long task description' },
];

for (const { label, inputText } of inputTestData) {
  test(`TC002 - Input accepts ${label}`, async ({ page }) => {
    const loginPage = new LoginPage(page);
    await loginPage.navigate();
    await loginPage.fillEmail(inputText);
    await loginPage.submitLogin();

    // Verify item was added to the list
    await expect(page.getByText(inputText)).toBeVisible();
  });
}

// ─── TC003: Empty input does not submit ────────────────────────────────────
test('TC003 - Empty input does not create a todo item', async ({ page }) => {
  const loginPage = new LoginPage(page);
  await loginPage.navigate();

  const countBefore = await loginPage.getTodoCount();
  await loginPage.fillEmail('');
  await loginPage.submitLogin();
  const countAfter = await loginPage.getTodoCount();

  // Count should not increase
  expect(countAfter).toBe(countBefore);
});

// ─── TC004: Multiple items can be added ────────────────────────────────────
test('TC004 - Multiple todo items can be added sequentially', async ({ page }) => {
  const loginPage = new LoginPage(page);
  await loginPage.navigate();

  await loginPage.addTodo('Task one');
  await loginPage.addTodo('Task two');
  await loginPage.addTodo('Task three');

  await expect(page.getByText('Task one')).toBeVisible();
  await expect(page.getByText('Task two')).toBeVisible();
  await expect(page.getByText('Task three')).toBeVisible();

  const count = await loginPage.getTodoCount();
  expect(count).toBe(3);
});

// ─── TC005: Todo item can be completed ─────────────────────────────────────
test('TC005 - Todo item can be marked as complete', async ({ page }) => {
  const loginPage = new LoginPage(page);
  await loginPage.navigate();

  await loginPage.addTodo('Complete this task');

  // Click the toggle checkbox to complete it
  await page.locator('.todo-list li .toggle').first().click();

  // Verify it has the completed class
  await expect(page.locator('.todo-list li').first()).toHaveClass(/completed/);
});

// ─── TC006: Todo item can be deleted ───────────────────────────────────────
test('TC006 - Todo item can be deleted', async ({ page }) => {
  const loginPage = new LoginPage(page);
  await loginPage.navigate();

  await loginPage.addTodo('Delete this task');

  // Hover to reveal the delete button then click it
  await page.locator('.todo-list li').first().hover();
  await page.locator('.todo-list li .destroy').first().click();

  // Verify item is gone
  await expect(page.getByText('Delete this task')).not.toBeVisible();
});

// ─── TC007: Filter — Active items ──────────────────────────────────────────
test('TC007 - Active filter shows only incomplete items', async ({ page }) => {
  const loginPage = new LoginPage(page);
  await loginPage.navigate();

  await loginPage.addTodo('Active task');
  await loginPage.addTodo('Completed task');

  // Complete the second item
  await page.locator('.todo-list li .toggle').nth(1).click();

  // Click Active filter
  await page.getByRole('link', { name: 'Active' }).click();

  // Only the active task should be visible
  await expect(page.getByText('Active task')).toBeVisible();
  await expect(page.getByText('Completed task')).not.toBeVisible();
});

// ─── TC008: Filter — Completed items ───────────────────────────────────────
test('TC008 - Completed filter shows only completed items', async ({ page }) => {
  const loginPage = new LoginPage(page);
  await loginPage.navigate();

  await loginPage.addTodo('Active task');
  await loginPage.addTodo('Completed task');

  // Complete the second item
  await page.locator('.todo-list li .toggle').nth(1).click();

  // Click Completed filter
  await page.getByRole('link', { name: 'Completed' }).click();

  // Only the completed task should be visible
  await expect(page.getByText('Completed task')).toBeVisible();
  await expect(page.getByText('Active task')).not.toBeVisible();
});