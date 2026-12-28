# Audit: global percentile maths

29 December 2026. Nothing visitors see has changed. Reproduce the tables with `node scripts/audit-global-percentile.mjs`.

## Summary

**Yes, there is a bug, and for Indian visitors it is large.** The world income curve is measured in PPP dollars (dollars adjusted for local prices), but the site converts a visitor's income at the market exchange rate (about ₹96 per $1). The World Bank's PPP figure for India is about ₹19.8 per $1, so every rupee income is treated as about **4.8 times smaller** than it should be. ₹50,000 a month shows as "earns more than 28%" of the world's adults, and would be about **71%** with PPP. The "world median income" of ₹13,37,429 a year would be about **₹2.76 lakh**. US results don't change and UK results move by about 1 to 2 points. Net worth correctly uses the market rate. It has a separate, smaller problem: its curve mixes two different populations, so $1,000,000 shows as the top 1.0% where UBS's own figure is 1.5%. All pages agree with each other, because they share the same two functions.

## 1. Where global ranks and thresholds are computed or shown

There are two models. Every page uses one or both. File paths are under `src/` unless noted.

| Model | File and function | Data written in the code | Unit | How input was converted |
| --- | --- | --- | --- | --- |
| Income | `services/calculators/globalIncomePercentile.js`: `calculateGlobalIncomePercentile`, `getIncomeReferenceThresholdsUSD`, `MEDIAN_INCOME_USD` | World Inequality Report 2026: bottom half gets 8% of income (sets the spread). IMF WEO Oct 2025: world GDP $209 trillion **PPP** ÷ 5.6 billion adults (sets the level) | **PPP dollars** | **Market rate. Wrong unit.** |
| Net worth | `services/calculators/globalWealthPercentile.js`: `calculateGlobalWealthPercentile`, `getReferenceThresholdsUSD`, `MEDIAN_DISPLAY_USD` | UBS Global Wealth Report 2026 (2025 data): 41% of adults under $10,000; 57.5 million millionaires ÷ 5.6 billion adults = 1% | Market-rate USD | Market rate. Correct. |

| Place | File | Shows | Model |
| --- | --- | --- | --- |
| Homepage result card and sliders | `components/home/WhereDoIStand.jsx`, fed by `calculateWhereDoIStand` in `services/calculators/whereDoIStand.js` (monthly income × 12) | "Richer than X%", "Earns more than X%" | Both |
| Homepage 3D skyline | `components/home/WealthSkyline.jsx` | "You · richer than X%" | Net worth |
| `/income-percentile` | `pages/IncomePercentilePage.jsx` | Rank, median, thresholds, share card, amounts in the method text, slider range | Income |
| `/net-worth-percentile` | `pages/NetWorthPercentilePage.jsx` | Rank, median, thresholds, 3D stairs, share card | Net worth |
| `/am-i-in-the-top-1-percent-globally` | `components/calculators/NetWorthPercentileCalculator.jsx`, plus figures typed into `content/pages/am-i-in-the-top-1-percent-globally.md` | Rank; fixed table of thresholds | Net worth |
| Embeddable widget | `pages/EmbedFramePage.jsx` (same component) | Rank | Net worth |
| `/calculators` cards | `data/calculators.js` via `hooks/useExampleCurrency.js` | "… → top 10% globally" for both tools | Both |
| Net worth share page and image | `api/net-worth-share.js`, `api/og/_card.js` | The rank carried in the link; computes nothing | Net worth |
| `/wealth-age-calculator` | `services/calculators/wealthAge.js` | **No global rank.** Uses only savings rate and net worth against the visitor's own income | None |

The India, US, UK, Canada and Australia top 1% pages rank people within their own country, in local currency, and aren't affected.

### Exchange rates

There is one hard-coded table, `USD_CONVERSION_RATES`, commented "Federal Reserve H.10 noon buying rates, 18 Sep 2026". Nothing is fetched. The rupee rate matches that source for that date (95.87), but the table is now over three months old.

| Currency | In the repo (USD per 1) | Fed H.10, 18 Dec 2026 | Repo is |
| --- | --- | --- | --- |
| INR | 0.0104 (₹96.15 per $1) | 0.01083 (₹92.31 per $1) | 4% low |
| EUR | 1.15 | 1.0693 | 8% high |
| GBP | 1.34 | 1.2787 | 5% high |
| JPY | 0.0064 | 0.00619 | 3% high |
| AUD | 0.71 | 0.6475 | 10% high |
| CAD | 0.714 | 0.6936 | 3% high |

The repo contained **no PPP factors** at all.

## 2. Is the method correct?

**Income: no.**
- The World Inequality Report 2026 technical notes say: "All inequality estimates in our benchmark series are constructed using Purchasing Power Parity estimates." The site's own level comes from PPP world GDP too.
- The page's FAQ admits it is "not a PPP conversion", while the India top 1% guide sends readers there to "adjust for prices". Those contradict each other.
- The label "Data: World Inequality Report 2026 (estimate)" is only partly right. The report supplies the 8%; the amounts come from IMF world GDP.

**Income level: probably somewhat high (separate, smaller).** World GDP per adult ($37,300) is higher than income per adult. The report's bottom half averages 5,100 a year on 8% of income, which implies an average of about 31,900. The curve puts the top 10% at $84,201 and the top 1% at $365,405; the report says 65,500 and 250,300. **Unresolved:** the report's web chapter gives these in "$" and its technical notes in "PPP €". That must be settled before using them, so they are not used here.

**Net worth conversion: yes, correct.** UBS says its figures are "expressed in terms of US dollars using end-period exchange rates".

**Net worth curve: inconsistent.** It is fitted to two points about different groups of people:
- "41% under $10,000" describes UBS's sample: 56 markets, about 3.85 billion adults. The pyramid's exact figure is **42.1%**.
- "Top 1% at $1,000,000" divides the 57.5 million millionaires by all 5.6 billion adults. In UBS's sample it is **1.5%**.

Using both points from the same UBS sample also fits a third UBS figure better, which wasn't used in the fit:

| Adults with more than | UBS | Site now | Both points from UBS's sample |
| --- | --- | --- | --- |
| $10,000 | 57.9% | 59.0% | 57.9% |
| $100,000 | 16.8% | 14.7% | 16.2% |
| $1,000,000 | 1.5% | 1.0% | 1.5% |

**Do pages agree? Yes.** The homepage gives exactly the same rank as the full pages for the same amount (tested in all 7 currencies). The homepage rounds to a whole number, so 28.4% shows as 28%. The homepage says "Monthly income" without "before tax", while `/income-percentile` asks for income before tax, so people may enter different amounts.

**Is the curve smooth? Yes.** It is one continuous formula, not a table with bands, so there are no jumps, and it only ever rises (tested from $1 to $1 billion). The ends need care:
- The limits are 0.01% and 99.99%, not 0% and 99.9%. Rounding then shows **"100% of the world"** from a net worth of about $5.7 million or an income of about $1.4 million, next to "Top 0.01%".
- Zero or negative net worth shows no rank on the full page, but "0%" on the homepage.

## 3. Test cases: before and after

"After" uses **candidate** published figures (section 4) that still need confirming. Percentages are "more than X% of adults".

| Case | Before | After | What changes it |
| --- | --- | --- | --- |
| a) Income ₹6,00,000 | 28.4% ($6,240) | **71.0%** (PPP $30,244) | PPP |
| b) Income ₹30,00,000 | 71.7% ($31,200) | **95.5%** (PPP $151,218) | PPP |
| c) Income $50,000 | 81.9% | **81.9%** | Nothing: US PPP is 1 |
| d) Income £30,000 | 77.5% ($40,200) | **78.8%** (PPP $42,766) | PPP |
| e) Net worth ₹2,00,000 | 13.6% | **15.7%** | UBS sample curve |
| f) Net worth $10,000 | 41.0% | **42.1%** | UBS sample curve |
| g) Net worth $100,000 | 85.3% | **83.8%** | UBS sample curve |
| h) Net worth $1,000,000 | 99.0% (top 1.0%) | **98.5% (top 1.5%)** | UBS sample curve |

If the income level were also lowered to the report's implied average, a) to d) would be about 74.7%, 96.5%, 84.7% and 81.9%. This is not proposed until the €/$ question is settled.

Other currencies with PPP: Japanese incomes are currently understated about 1.5 times, euro incomes about 1.2 times, and Canadian incomes about 1.1 times. Australian incomes are overstated by about 4%.

## 4. Data needed

The candidates are what the public source showed on 29 December 2026. **None are used by the site.**

| # | Needed | Source | Candidate | Status |
| --- | --- | --- | --- | --- |
| 1 | Which PPP series: private consumption (`PA.NUS.PRVT.PP`) or GDP (`PA.NUS.PPP`) | World Bank | Consumption fits "what my pay buys". GDP matches how the curve's level is set. For India the two give 71.0% and 70.8% | NEEDS NISHIT TO CONFIRM |
| 2 | India PPP factor | [World Bank, PA.NUS.PRVT.PP](https://data.worldbank.org/indicator/PA.NUS.PRVT.PP), 2025 | 19.8389 (GDP series: 19.9513) | NEEDS NISHIT TO CONFIRM |
| 3 | UK | Same | 0.7015 (GDP: 0.6771) | NEEDS NISHIT TO CONFIRM |
| 4 | Japan | Same | 103.3366 (GDP: 97.08) | NEEDS NISHIT TO CONFIRM |
| 5 | Australia | Same | 1.4646 (GDP: 1.3989) | NEEDS NISHIT TO CONFIRM |
| 6 | Canada | Same | 1.2605 (GDP: 1.1667) | NEEDS NISHIT TO CONFIRM |
| 7 | Euro: the World Bank has no euro-area value, so choose a country or another source | Same | Germany 0.7189, France 0.7325 | NEEDS NISHIT TO CONFIRM |
| 8 | Current market rates, for net worth | [Federal Reserve H.10](https://www.federalreserve.gov/releases/h10/) | ₹92.31 per $1 on 18 Dec 2026 (repo: 0.0104, i.e. ₹96.15); others in section 1 | NEEDS NISHIT TO CONFIRM |
| 9 | Who the net worth rank compares against: UBS's 56 markets, or every adult on Earth | [UBS Global Wealth Report 2026](https://www.ubs.com/content/dam/assets/wm/static/gwr/global-wealth-report-en-2026.pdf), pages 23 and 25 | 42.1% under $10,000 and 1.5% over $1,000,000 | NEEDS NISHIT TO CONFIRM |
| 10 | Whether the report's 65,500 and 250,300 are PPP euros or PPP dollars | [WIR 2026 technical notes](https://wir2026.wid.world/www-site/uploads/2025/12/WIR26_TechnicalReport.pdf), page 15, against [chapter 1](https://wir2026.wid.world/insight/global-economic-inequity/) | Sources disagree | NEEDS NISHIT TO CONFIRM |

Not checked here: the IMF $209 trillion figure quoted in the code.

## 5. Proposed fix

### Done on this branch: one shared conversion for income

`src/services/calculators/globalRankConversion.js` now holds the exchange rates, empty PPP factors, and two functions that every page uses:
- `wealthUsdPerUnit(currency)`: market rate, for net worth
- `incomeIntlDollarsPerUnit(currency)`: PPP, for income

**It is switched off.** Until all seven PPP factors are filled in, income uses the market rate exactly as before, so a half-filled table can't rank visitors by two methods. Filling in the six `TODO` values turns it on for the homepage, `/income-percentile` and `/calculators` together. The copy changes below must ship in the same change, and a test fails if the old "not a PPP conversion" wording is still there.

### Not done, needs a decision: the net worth curve

In `globalWealthPercentile.js`, fit both points to UBS's sample: 42.1% at $10,000 and 98.5% at $1,000,000. That meets the "$1M is about the top 1.5%" requirement, but it isn't clear-cut:
- The thresholds move, and the top 1% would start at about **$1.35 million**, not $1 million. The guide "Am I in the Top 1% Globally? It Starts Near $1M" is built on the old figure, including its title and main image.
- The rank would strictly mean "of adults in the 56 markets UBS covers", not "every adult on Earth". UBS itself also loosely calls it "the world's population".
- The 3D stairs and skyline were drawn from the old curve and would need re-rendering.

| | Top 50% | Top 25% | Top 10% | Top 5% | Top 1% | Top 0.1% |
| --- | --- | --- | --- | --- | --- | --- |
| Now | $15,000 | $51,000 | $152,000 | $293,000 | $1.0M | $4.0M |
| UBS sample curve | $14,700 | $54,600 | $178,000 | $360,000 | $1.35M | $6.0M |

The alternative is to keep "every adult on Earth" and $1M as the top 1%. That needs a sourced share of **all** adults under $10,000, since 42.1% only covers the sample.

### Also found, not changed

1. **Income share links are broken on the live site.** The Share button on `/income-percentile` makes links to `/income-percentile/share`, which returns a 404. Only the net worth version exists in `cloudflare/worker.mjs`.
2. **The share wording is backwards.** "I earn more than the top 5% of the world" should be "I'm in the top 5% of the world by income". The banner for the friend who opens the link has the same mistake.
3. **"100% of the world"** should be capped at 99.9%.

## 6. Copy to change when PPP is switched on

| Where | Now | Should become |
| --- | --- | --- |
| `/income-percentile` result | "median adult income (≈ ₹13,37,429/year)" | Updates by itself: about ₹2,75,945 with the candidate factor |
| `/income-percentile` thresholds (₹) | Top 10%: ₹80,96,221. Top 1%: ₹3,51,35,108 | Update by themselves: about ₹16,70,449 and ₹72,49,236 |
| `/income-percentile` FAQ "How is my currency converted for this?" | "…not a PPP conversion for your specific country…" | Say that income is converted with the World Bank's PPP factor, so it reflects what the money buys locally |
| `/income-percentile` card "PPP and local cost of living aren't the same" | "…not a true purchasing-power adjustment…" | Explain that prices are adjusted by country, not by city |
| `/income-percentile` data label and share card | "Data: World Inequality Report 2026 (estimate)" | Add the IMF and World Bank |
| `/income-percentile` method text | World GDP and averages converted to local currency at the market rate | Update by themselves; say "in PPP terms" |
| Homepage footnote | "Estimates from UBS and IMF data" | Add the World Inequality Lab and World Bank |
| Homepage slider | "Monthly income" | "Monthly income (before tax)". Check first: the same number feeds other homepage answers |
| India top 1% guide | "…and adjust for prices. Check your global income rank" | No change: it becomes true |

## 7. Checks

- `npm run test:percentile`: 14 pass, 5 skipped until the data is confirmed, and 1 marked to-do (case h, the curve decision). The repo had no test runner, so this uses Node's own.
- Old and new code compared on 15,874 inputs in every currency: no differences.
- Lint passes and the build succeeds (131 of 131 pages). The project is plain JavaScript, so there is no type-check to run.
- The text of all 107 pages in the sitemap was compared with the live site. The only difference, on 8 pages, is a "Share" button that depends on the browser used to build. `/sip-calculator` and `/networth-calculator` are identical.
- `scripts/check-calculator-nan.mjs`, an older manual check that isn't part of the build, **reports 42 failures, none caused by this branch**. They are all "headline result is blank" on six redesigned calculators (SIP, EMI, Lumpsum, Retirement, Home Affordability, FIRE) in all 7 currencies. The script looks for a result box those pages no longer have, and this branch doesn't change any of the six. It found no NaN, Infinity or undefined on any page. The script needs updating separately.
