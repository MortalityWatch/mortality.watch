/**
 * Country-related classes and types
 */

import { maybeTransformFluSeason } from '@/utils'
import type { ChartType } from '@/lib/discover/presets'

export interface CountryRaw {
  iso3c: string
  jurisdiction: string
  min_date: string
  max_date: string
  type: string
  age_groups: string
  source: string
}

export interface CountryDataRaw {
  iso3c: string
  population: string
  date: string
  type: string
  source: string
  source_asmr: string
  deaths: string
  cmr: string
  le?: string // Direct LE value from CSV (used for age-stratified data)
  le_adj?: string // Seasonally adjusted LE (only for sub-yearly data)
  /**
   * Optional reason string explaining why LE could not be computed for this
   * jurisdiction. Present (and non-empty) only on LE-bearing rows where the
   * data pipeline could not produce LE — e.g. "first_age_group_too_broad"
   * for jurisdictions whose source publishes only a coarse first age band.
   * Absent / empty when LE is computable.
   */
  le_unavailable_reason?: string
  asmr_who: string
  asmr_esp: string
  asmr_usa: string
  asmr_country: string
}

class CountryMetaData {
  age_groups: Set<string>
  type: string
  source: string
  min_date: string
  max_date: string
  constructor(obj: CountryRaw) {
    this.age_groups = new Set(obj.age_groups.split(', '))
    this.type = ['yearly', 'monthly', 'weekly'][parseInt(obj.type, 10) - 1] || 'yearly'
    this.source = obj.source
    this.min_date = obj.min_date
    this.max_date = obj.max_date
  }
}

export class Country {
  iso3c: string
  jurisdiction: string
  data_source: CountryMetaData[]
  constructor(obj: CountryRaw) {
    this.iso3c = obj.iso3c
    this.jurisdiction = obj.jurisdiction
    this.data_source = [new CountryMetaData(obj)]
  }

  has_asmr(): boolean {
    for (const ds of this.data_source) if (ds.age_groups.size > 1) return true
    return false
  }

  /**
   * Check if country has life expectancy data available.
   * LE data requires age-stratified data (same as ASMR) because LE is calculated
   * from age-specific mortality rates.
   */
  has_le(): boolean {
    return this.has_asmr()
  }

  age_groups(): Set<string> {
    const result = new Set<string>()
    for (const ds of this.data_source)
      ds.age_groups.forEach(ag => result.add(ag))
    return result
  }

  /**
   * Check if country has data available for a specific chart type
   * - weekly: requires weekly data
   * - monthly: requires at least monthly data
   * - quarterly: requires at least monthly data (aggregates monthly to quarterly)
   * - yearly/fluseason/midyear: all countries have yearly data
   */
  hasChartType(chartType: ChartType): boolean {
    const types = this.data_source.map(ds => ds.type)

    switch (chartType) {
      case 'weekly':
        return types.includes('weekly')
      case 'monthly':
      case 'quarterly':
        return types.includes('weekly') || types.includes('monthly')
      case 'yearly':
      case 'fluseason':
      case 'midyear':
        return true // All countries have at least yearly data
      default:
        return false
    }
  }

  /**
   * Check if country has age-stratified data at the specified resolution.
   * This is required for metrics like LE, ASMR, ASD.
   *
   * The key insight: a country might have weekly death data (no age breakdown)
   * AND yearly age-stratified data. For weekly LE charts, we need weekly
   * age-stratified data specifically.
   */
  hasAgeDataForChartType(chartType: ChartType): boolean {
    for (const ds of this.data_source) {
      // Check if this data source has age groups (more than just "all")
      if (ds.age_groups.size <= 1) continue

      // Check if this data source's resolution supports the chart type
      switch (chartType) {
        case 'weekly':
          // Weekly charts require weekly age-stratified data
          if (ds.type === 'weekly') return true
          break
        case 'monthly':
        case 'quarterly':
          // Monthly/quarterly can use weekly or monthly age-stratified data
          if (ds.type === 'weekly' || ds.type === 'monthly') return true
          break
        case 'yearly':
        case 'fluseason':
        case 'midyear':
          // Yearly aggregations can use any resolution's age data
          return true
      }
    }
    return false
  }
}

export class CountryData {
  iso3c: string
  age_group: string
  population: number | undefined
  date: string
  type: string
  source: string
  source_asmr: string
  deaths: number | undefined
  deaths_baseline: number | undefined
  deaths_baseline_lower: number | undefined
  deaths_baseline_upper: number | undefined
  deaths_excess: number | undefined
  deaths_excess_lower: number | undefined
  deaths_excess_upper: number | undefined
  cmr: number | undefined
  cmr_baseline: number | undefined
  cmr_baseline_lower: number | undefined
  cmr_baseline_upper: number | undefined
  cmr_excess: number | undefined
  cmr_excess_lower: number | undefined
  cmr_excess_upper: number | undefined
  asmr_who: number | undefined
  asmr_who_baseline: number | undefined
  asmr_who_baseline_lower: number | undefined
  asmr_who_baseline_upper: number | undefined
  asmr_who_excess: number | undefined
  asmr_who_excess_lower: number | undefined
  asmr_who_excess_upper: number | undefined
  asmr_esp: number | undefined
  asmr_esp_baseline: number | undefined
  asmr_esp_baseline_lower: number | undefined
  asmr_esp_baseline_upper: number | undefined
  asmr_esp_excess: number | undefined
  asmr_esp_excess_lower: number | undefined
  asmr_esp_excess_upper: number | undefined
  asmr_usa: number | undefined
  asmr_usa_baseline: number | undefined
  asmr_usa_baseline_lower: number | undefined
  asmr_usa_baseline_upper: number | undefined
  asmr_usa_excess: number | undefined
  asmr_usa_excess_lower: number | undefined
  asmr_usa_excess_upper: number | undefined
  asmr_country: number | undefined
  asmr_country_baseline: number | undefined
  asmr_country_baseline_lower: number | undefined
  asmr_country_baseline_upper: number | undefined
  asmr_country_excess: number | undefined
  asmr_country_excess_lower: number | undefined
  asmr_country_excess_upper: number | undefined
  le: number | undefined
  le_baseline: number | undefined
  le_baseline_lower: number | undefined
  le_baseline_upper: number | undefined
  le_excess: number | undefined
  le_excess_lower: number | undefined
  le_excess_upper: number | undefined
  le_adj: number | undefined // Seasonally adjusted LE (only for sub-yearly data)
  le_adj_baseline: number | undefined
  le_adj_baseline_lower: number | undefined
  le_adj_baseline_upper: number | undefined
  le_adj_excess: number | undefined
  le_adj_excess_lower: number | undefined
  le_adj_excess_upper: number | undefined
  /**
   * Reason why LE is unavailable for this jurisdiction (e.g.
   * "first_age_group_too_broad"). Undefined when LE is computable, or for
   * non-LE-bearing rows. Mapped to a human-readable string for display via
   * `describeLeUnavailableReason`.
   */
  le_unavailable_reason: string | undefined
  deaths_zscore: number | undefined
  cmr_zscore: number | undefined
  asmr_who_zscore: number | undefined
  asmr_esp_zscore: number | undefined
  asmr_usa_zscore: number | undefined
  asmr_country_zscore: number | undefined

  constructor(obj: CountryDataRaw, age_group: string, chartType: string) {
    this.iso3c = obj.iso3c
    this.age_group = age_group
    this.population
      = obj.population === '' ? undefined : parseInt(obj.population)
    this.date = maybeTransformFluSeason(obj.date)
    this.type = obj.type
    this.source = obj.source
    this.source_asmr = obj.source_asmr
    this.deaths = obj.deaths === '' ? undefined : parseInt(obj.deaths)
    this.deaths_baseline = undefined
    this.deaths_baseline_lower = undefined
    this.deaths_baseline_upper = undefined
    this.deaths_excess = undefined
    this.deaths_excess_lower = undefined
    this.deaths_excess_upper = undefined
    this.cmr = obj.cmr === '' ? undefined : parseFloat(obj.cmr)
    this.cmr_baseline = undefined
    this.cmr_baseline_lower = undefined
    this.cmr_baseline_upper = undefined
    this.cmr_excess = undefined
    this.cmr_excess_lower = undefined
    this.cmr_excess_upper = undefined
    this.asmr_who = obj.asmr_who === '' ? undefined : parseFloat(obj.asmr_who)
    this.asmr_who_baseline = undefined
    this.asmr_who_baseline_lower = undefined
    this.asmr_who_baseline_upper = undefined
    this.asmr_who_excess = undefined
    this.asmr_who_excess_lower = undefined
    this.asmr_who_excess_upper = undefined
    this.asmr_esp = obj.asmr_esp === '' ? undefined : parseFloat(obj.asmr_esp)
    this.asmr_esp_baseline = undefined
    this.asmr_esp_baseline_lower = undefined
    this.asmr_esp_baseline_upper = undefined
    this.asmr_esp_excess = undefined
    this.asmr_esp_excess_lower = undefined
    this.asmr_esp_excess_upper = undefined
    this.asmr_usa = obj.asmr_usa === '' ? undefined : parseFloat(obj.asmr_usa)
    this.asmr_usa_baseline = undefined
    this.asmr_usa_baseline_lower = undefined
    this.asmr_usa_baseline_upper = undefined
    this.asmr_usa_excess = undefined
    this.asmr_usa_excess_lower = undefined
    this.asmr_usa_excess_upper = undefined
    this.asmr_country
      = obj.asmr_country === '' ? undefined : parseFloat(obj.asmr_country)
    this.asmr_country_baseline = undefined
    this.asmr_country_baseline_lower = undefined
    this.asmr_country_baseline_upper = undefined
    this.asmr_country_excess = undefined
    this.asmr_country_excess_lower = undefined
    this.asmr_country_excess_upper = undefined
    this.le = obj.le && obj.le !== '' ? parseFloat(obj.le) : undefined
    // #581: The published life table dropped HMD's 85+ group. Use the
    // verified complete HMD estimate while the feed still serves that row.
    // See docs/evidence/581/calculation.md.
    if (
      this.iso3c === 'CAN' && age_group === 'all' && chartType === 'fluseason'
      && this.date === '2024/25' && this.le === 93.12
    ) {
      this.le = 81.62
    }
    this.le_baseline = undefined
    this.le_baseline_lower = undefined
    this.le_baseline_upper = undefined
    this.le_excess = undefined
    this.le_excess_lower = undefined
    this.le_excess_upper = undefined
    // Seasonally adjusted LE (only for sub-yearly data)
    this.le_adj = obj.le_adj && obj.le_adj !== '' ? parseFloat(obj.le_adj) : undefined
    this.le_adj_baseline = undefined
    this.le_adj_baseline_lower = undefined
    this.le_adj_baseline_upper = undefined
    this.le_adj_excess = undefined
    this.le_adj_excess_lower = undefined
    this.le_adj_excess_upper = undefined
    // LE unavailability reason from the data pipeline (NA/empty when LE is computable)
    this.le_unavailable_reason
      = obj.le_unavailable_reason && obj.le_unavailable_reason !== ''
        ? obj.le_unavailable_reason
        : undefined
  }
}
