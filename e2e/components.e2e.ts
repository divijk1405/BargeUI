import { test, expect } from '@playwright/test';

/** Open a story in Storybook's isolated iframe. */
function story(id: string): string {
  return `/iframe.html?id=${id}&viewMode=story`;
}

test.describe('Button', () => {
  test('renders and is clickable', async ({ page }) => {
    await page.goto(story('components-button--playground'));
    const button = page.getByRole('button', { name: 'Button' });
    await expect(button).toBeVisible();
    await expect(button).toBeEnabled();
    await button.click();
  });
});

test.describe('Modal', () => {
  test('opens on trigger and closes on Escape', async ({ page }) => {
    await page.goto(story('components-modal--confirmation'));
    await page.getByRole('button', { name: 'Delete account' }).click();
    const dialog = page.getByRole('dialog');
    await expect(dialog).toBeVisible();
    await expect(dialog).toHaveAttribute('aria-modal', 'true');
    await page.keyboard.press('Escape');
    await expect(dialog).toBeHidden();
  });
});

test.describe('Tabs', () => {
  test('switches panels on click and with arrow keys', async ({ page }) => {
    await page.goto(story('components-tabs--horizontal'));
    await page.getByRole('tab', { name: 'Password' }).click();
    await expect(page.getByRole('tabpanel')).toContainText('password');
    await page.getByRole('tab', { name: 'Account' }).focus();
    await page.keyboard.press('ArrowRight');
    await expect(page.getByRole('tab', { name: 'Password' })).toHaveAttribute(
      'aria-selected',
      'true',
    );
  });
});

test.describe('Select', () => {
  test('opens the listbox and selects an option', async ({ page }) => {
    await page.goto(story('components-select--basic'));
    await page.getByRole('combobox').click();
    await expect(page.getByRole('listbox')).toBeVisible();
    await page.getByRole('option', { name: 'Cherry' }).click();
    await expect(page.getByRole('combobox')).toContainText('cherry');
  });
});
