import { expect, test, type Page } from '@playwright/test'
import { login } from './helpers/auth'

test.setTimeout(90000)

const crudeMortalityRoute = '/explorer?c=SWE&c=USA&t=cmr&ct=yearly&ag=20-29,30-39&df=2001&dt=2025&sb=0&pi=0'
const reportedRoute = '/explorer?c=SWE&c=USA&t=le&ct=yearly&df=2001&dt=2025&ss=2001&bf=2001&bt=2014&bm=exp&pi=0&cyb=5'

interface ChartFrame {
  legend: [string, string][]
  text: string[]
}

async function observeChart(page: Page) {
  await page.addInitScript(() => {
    const canvas = CanvasRenderingContext2D.prototype
    const { clearRect, fillText, stroke } = canvas
    const frame: ChartFrame = { legend: [], text: [] }
    let lastStroke = ''

    canvas.clearRect = function (...args) {
      if (this.canvas.id === 'chart') {
        frame.legend.length = 0
        frame.text.length = 0
      }
      clearRect.apply(this, args)
    }
    canvas.stroke = function (...args: [path?: Path2D]) {
      if (this.canvas.id === 'chart') lastStroke = String(this.strokeStyle)
      Reflect.apply(stroke, this, args)
    }
    canvas.fillText = function (label, ...args) {
      // Chart.js draws each legend swatch immediately before its label.
      if (this.canvas.id === 'chart') {
        frame.text.push(label)
        if (/^(Sweden|United States)( \[|$)/.test(label)) {
          frame.legend.push([label, lastStroke])
        }
      }
      fillText.call(this, label, ...args)
    }
    Object.assign(window, { explorerChartFrame: frame })
  })
}

async function expectAllAgesChart(page: Page) {
  await expect(page.locator('canvas#chart')).toBeVisible({ timeout: 30000 })
  await expect.poll(async () => {
    const { legend, text } = await page.evaluate(() => {
      return (window as unknown as { explorerChartFrame: ChartFrame }).explorerChartFrame
    })
    return {
      labels: legend.map(([label]) => label).sort(),
      distinctColors: new Set(legend.map(([, color]) => color).filter(Boolean)).size,
      // Both countries have all-ages life expectancy above 70 years in this range.
      showsAllAgesRange: text.some(label => Number(label) >= 70 && Number(label) < 100)
    }
  }).toEqual({ labels: ['Sweden', 'United States'], distinctColors: 2, showsAllAgesRange: true })
}

test('All replaces individual ages in life expectancy and can be replaced by individual ages', async ({ page }) => {
  await login(page)
  await observeChart(page)
  await page.goto(crudeMortalityRoute)
  await expect(page.locator('canvas#chart')).toBeVisible({ timeout: 30000 })

  const ages = page.getByRole('button', { name: 'Show popup' }).filter({ hasText: /^(all|20-29|30-39)/i })
  await expect(ages).toHaveText('20-29 30-39')

  await page.getByRole('combobox').filter({ hasText: 'Crude Mortality Rate (CMR)' }).click()
  await page.getByRole('option', { name: 'Life Expectancy (LE)', exact: true }).click()
  await expect(page).toHaveURL(/[?&]t=le(?:&|$)/)
  await expect(ages).toHaveText('20-29 30-39')

  await ages.click()
  await page.getByRole('option', { name: '20-29', exact: true }).click()
  await page.keyboard.press('Escape')
  await expect(ages).toHaveText('30-39')
  await ages.click()
  await page.getByRole('option', { name: 'all', exact: true }).click()
  await page.keyboard.press('Escape')

  await expect(ages).toHaveText('all')
  await expect.poll(() => new URL(page.url()).searchParams.getAll('ag')).toEqual([])
  await expectAllAgesChart(page)

  await ages.click()
  await page.getByRole('option', { name: '20-29', exact: true }).click()
  await page.keyboard.press('Escape')
  await expect(ages).toHaveText('20-29')

  await ages.click()
  await page.getByRole('option', { name: '30-39', exact: true }).click()
  await page.keyboard.press('Escape')
  await expect(ages).toHaveText('20-29 30-39')
})

test('the Sweden–US link in #580 renders the all-ages life expectancy chart', async ({ page }) => {
  await observeChart(page)
  await page.goto(reportedRoute)
  await expectAllAgesChart(page)
})
