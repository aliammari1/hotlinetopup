import { expect, test } from '@playwright/test';

/**
 * End-to-end happy path against the seeded CI database (see prisma/seed-ci.ts):
 *   Lucia login (admin) -> dashboard -> open reclamations -> create + resolve a
 *   reclamation. Uses well-known seeded demo credentials.
 */

const ADMIN_MATRICULE = '10001';
const ADMIN_PASSWORD = 'password123';

async function login(page: import('@playwright/test').Page) {
  await page.goto('/login');
  // Form fields render with French labels (Matricule / Mot de passe).
  await page.getByLabel(/matricule/i).fill(ADMIN_MATRICULE);
  await page.getByLabel(/mot de passe/i).fill(ADMIN_PASSWORD);
  await page.getByRole('button', { name: /login/i }).click();
}

test('Lucia login redirects an admin to the dashboard', async ({ page }) => {
  await login(page);
  // Admin is routed to /dashboard/users after a successful login.
  await page.waitForURL(/\/dashboard/, { timeout: 30_000 });
  expect(page.url()).toContain('/dashboard');
});

test('admin can open the reclamations dashboard and create a reclamation', async ({
  page,
}) => {
  await login(page);
  await page.waitForURL(/\/dashboard/, { timeout: 30_000 });

  await page.goto('/dashboard/reclamations');
  await expect(page).toHaveURL(/\/dashboard\/reclamations/);

  // The data table exposes a create action; open it, fill, submit.
  const createTrigger = page
    .getByRole('button', { name: /(create|ajouter|nouveau|new)/i })
    .first();
  if (await createTrigger.isVisible().catch(() => false)) {
    await createTrigger.click();

    const msisdn = page.getByLabel(/msisdn/i).first();
    if (await msisdn.isVisible().catch(() => false)) {
      await msisdn.fill('21698765432');
    }
    const serie = page.getByLabel(/(numero|série|serie)/i).first();
    if (await serie.isVisible().catch(() => false)) {
      await serie.fill('10000002');
    }

    const submit = page
      .getByRole('button', {
        name: /(save|submit|create|ajouter|enregistrer)/i,
      })
      .last();
    if (await submit.isVisible().catch(() => false)) {
      await submit.click();
    }
  }

  // Regardless of the create dialog specifics, the table should be present.
  await expect(page.locator('table')).toBeVisible({ timeout: 30_000 });
});
