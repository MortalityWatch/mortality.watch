# Canada’s 2024/25 Oct–Sep life expectancy (#581)

The published [Canada Oct–Sep CSV](https://s3.mortality.watch/data/mortality/CAN/fluseason.csv) contains **82.03** for 2023/24 and **93.12** for 2024/25. The latter spans October 1, 2024 through September 30, 2025, inclusive (365 days). Its overall deaths and population are 328,410 and 40,970,605. Life expectancy uses age-specific rates, independently of those all-ages totals. The [Sweden Oct–Sep CSV](https://s3.mortality.watch/data/mortality/SWE/fluseason.csv) reports 84.86 and 85.44 for the same two seasons.

## Sources and age groups

- Statistics Canada [annual deaths, table 13-10-0709-01](https://www150.statcan.gc.ca/t1/tbl1/en/tv.action?pid=1310070901) and [population, table 17-10-0005-01](https://www150.statcan.gc.ca/t1/tbl1/en/tv.action?pid=1710000501) supply the historical ten-year groups from 0–9 through 80–89 and 90+. Annual mortality data are expanded into daily rows. The [published metadata](https://s3.mortality.watch/data/mortality/world_meta.csv) end this annual input at 2024, so it covers only the October–December portion (92 days) of the disputed season.
- Statistics Canada [weekly deaths, table 13-10-0768-01](https://www150.statcan.gc.ca/t1/tbl1/en/tv.action?pid=1310076801) use groups 0–44, 45–64, 65–84 and 85+. The upstream calculator rejects a first interval wider than 15 years.
- Human Mortality Database [Short-term Mortality Fluctuations](https://www.mortality.org/Data/STMF) has weekly both-sex deaths and rates for Canada in 0–14, 15–64, 65–74, 75–84 and 85+. Its five groups each cover all 365 days. The result below uses the [pipeline’s STMF download](https://apify.mortality.watch/mortality-org-stmf.csv), with the file header dated 2026-10-26.

## Reproduction and correction

In the [world dataset pipeline at 89628d6](https://github.com/MortalityWatch/data/blob/89628d6ebb088d2589514a7e14e922c82957c9f7/mortality/world_dataset.r), source priority applies independently to each day and age group before period life expectancy is recomputed. Statistics Canada takes precedence over HMD for the shared 85+ group. HMD retains its four younger groups and still passes the coverage check, which counts days across the source as a whole. The published age-group files for [75–84](https://s3.mortality.watch/data/mortality/CAN/fluseason_75-84.csv) and [85+](https://s3.mortality.watch/data/mortality/CAN/fluseason_85%2B.csv) show the different sources. The calculator assumes the final supplied interval is open, forces its death probability to one and uses survivors divided by the final age-specific death rate for terminal person-years. Applying the lower 75–84 mortality rate to that open interval inflates life expectancy.

To reconstruct the complete HMD table, filter the pooled file to `CountryCode=CAN` and `Sex=b`. Convert ISO weeks to Monday starts, distribute deaths evenly over their seven days, and keep only days within the season. Following the [HMD input code](https://github.com/MortalityWatch/data/blob/89628d6ebb088d2589514a7e14e922c82957c9f7/mortality/_collection/mortality_org.r), estimate annual age-specific populations by averaging weekly deaths divided by weekly rates times 52, grouping by the calendar year of each Monday. Extrapolate the last five annual values linearly for 2026 and truncate that projection to an integer. Interpolate between January 1 population estimates to each Monday, then between Mondays to each day. Sum deaths and average daily population within each group.

| Age group | Days | Deaths | Mean population |
| --- | ---: | ---: | ---: |
| 0–14 | 365 | 2,113.120779 | 6,127,233.255082 |
| 15–64 | 365 | 56,270.450649 | 26,751,604.322117 |
| 65–74 | 365 | 60,784.612057 | 4,543,119.533299 |
| 75–84 | 365 | 91,626.102229 | 2,636,928.093382 |
| 85+ | 365 | 119,482.142857 | 945,074.384893 |

Run this against [the upstream Chiang calculator](https://github.com/MortalityWatch/data/blob/89628d6ebb088d2589514a7e14e922c82957c9f7/lib/life_expectancy.r).

```r
source("lib/life_expectancy.r")
hmd <- data.frame(
  age_group = c("0-14", "15-64", "65-74", "75-84", "85+"),
  deaths = c(2113.120779, 56270.450649, 60784.612057, 91626.102229, 119482.142857),
  population = c(6127233.255082, 26751604.322117, 4543119.533299, 2636928.093382, 945074.384893)
)
calculate_e0(hmd[1:4, ], annualize = FALSE) # 93.12
calculate_e0(hmd, annualize = FALSE)       # 81.62
```

The website corrects the known 93.12 value at the shared CSV ingestion point so both browser and server consumers use 81.62. The replacement is scoped to the bad published Canada all-ages Oct–Sep row and yields to revised input. The Explorer’s existing source and age-stratification warning still applies to comparisons against the earlier Statistics Canada estimates. The data pipeline separately needs to select complete, contiguous age schedules with an open terminal group before publishing seasonal estimates.
