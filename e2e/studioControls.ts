import type { Locator } from '@playwright/test';

export async function openStudioCamera(studio: Locator) {
  await studio.getByRole('button', { name: 'Camera', exact: true }).click();
  return studio.getByRole('dialog', { name: 'Camera', exact: true });
}

export async function openStudioMenu(studio: Locator) {
  await studio.waitFor();
  const trigger = studio.getByRole('button', { name: 'Studio menu', exact: true });
  if (await trigger.isVisible()) await trigger.click();
}

export async function openCarDetails(studio: Locator) {
  const trigger = studio.getByRole('button', { name: 'Car details', exact: true });
  if (await trigger.isVisible()) await trigger.click();
  else await openStudioMenu(studio);
}

export async function openStudioExhibits(studio: Locator) {
  await openStudioMenu(studio);
  await studio.getByRole('button', { name: 'Studio exhibits', exact: true }).click();
  return studio.getByRole('dialog', { name: 'Studio exhibits', exact: true });
}

export async function selectStudioExhibit(studio: Locator, name: string) {
  const gallery = await openStudioExhibits(studio);
  const exhibits = gallery.getByRole('group', { name: 'All exhibits' });
  await exhibits.getByRole('button', { name, exact: true }).click();
}

export async function openStudioAdvanced(studio: Locator) {
  await studio.getByRole('button', { name: /^(Advanced|More)$/ }).click();
  return studio.getByRole('dialog', { name: /^(Advanced|More)$/ });
}

export async function clickStudioAdvanced(studio: Locator, name: string) {
  const panel = await openStudioAdvanced(studio);
  await panel.getByRole('button', { name, exact: true }).click();
}
