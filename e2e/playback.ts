import { expect, type Page } from '@playwright/test'

export function currentExplanation(page: Page) {
  return page.getByRole('group', { name: 'Current step explanation' })
}

export function eventHistory(page: Page) {
  return page.getByRole('region', { name: 'Event history' })
}

export async function completeCurrentAction(page: Page, eventCount: number) {
  const tooltip = currentExplanation(page)

  for (let cursor = 1; cursor < eventCount; cursor += 1) {
    const next = tooltip.getByRole('button', { name: 'Next →' })
    await expect(next).toBeVisible()
    await next.click()
  }

  const end = tooltip.getByRole('button', { name: 'End' })
  await expect(end).toBeVisible()
  await end.click()
  await expect(tooltip).toHaveCount(0)
}
