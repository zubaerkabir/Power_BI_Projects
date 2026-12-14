# Holiday Profit Lens: Sales & Discount Analytics in Power BI

**Do holiday campaigns and deep discounts actually make money?** This Power BI report follows €1.22M of holiday sales from gross revenue down to contribution profit. It shows where the margin is lost: by campaign, discount level, product, market and customer type.

### [▶ Open the live interactive report](https://app.powerbi.com/view?r=eyJrIjoiNGM3OTBmZDgtNTIwYi00ZjM0LTgyMTUtMDdiNmMwOGI3OTc4IiwidCI6ImFkZTRlZjZkLTQxZjEtNDAwZS1iNTNmLTBiMTU2YTU2NDQ3MiIsImMiOjEwfQ%3D%3D)

![3D discount landscape](screenshots/00-cover-3d.png)

---

## The short version

- **Regular days do the real work.** Normal trading days bring in 43% of sales but **89% of the profit**, at a 33.5% margin.
- **Black Friday sells about 10× a normal day, but loses money** (−15.7% margin), even before campaign spend is counted.
- **Discounts above 20% lose money in every case.** Margin is about 33% with no discount and turns negative from the 20% discount band up.
- **Laptops are 48% of sales but lose money** after all costs. Electronics overall earns only a 1.1% margin.
- **In-store sales earn more than twice the online margin** (24.9% vs 11.1%).

A margin below **10%** is shown in **red** throughout the report, so problem areas stand out at a glance.

---

## Report pages

### 1. Overview
![Overview](screenshots/01-overview.png)

The big picture in one screen. Six KPI cards show sales, profit, margin, discount, return rate and campaign spend, each with a monthly trend line. The **waterfall chart** walks from €1.65M gross sales down to €198K contribution profit. It shows that discounts (−€267K) and product costs (−€891K) take the biggest bites. The **"pulse" line chart** at the bottom shows daily sales for each of the three holiday seasons, with the Black Friday spike clearly visible.

### 2. Campaigns
![Campaigns](screenshots/02-campaigns.png)

Compares each campaign (Black Friday, Cyber Monday, Christmas, New Year) with a normal trading day. Campaigns run for different numbers of days, so everything is measured **per day** to keep the comparison fair. The scorecard shows sales per day against the regular-day benchmark. The "before vs after spend" chart shows whether the campaign was losing money before marketing costs were added. The bottom chart shows every campaign in every season, with the loss-makers in red.

### 3. Discounts & Returns
![Discounts and Returns](screenshots/03-discounts-returns.png)

The "discount cliff". The table groups sales into discount bands (none, 1–9%, 10–19% and so on) and shows margin falling as discounts get deeper. The heatmap crosses campaign type with discount band, so you can see exactly which combinations lose money. Return rates by product category are on the right.

### 4. 3D Discount Landscape
![3D Discount Landscape](screenshots/04-3d-discount-landscape.png)

A **custom 3D visual I built for this report** (TypeScript + three.js). Each tower is one discount band × product category. Height shows sales and colour shows margin (blue = healthy, red = below 10%). You can drag to rotate, scroll to zoom and hover a tower for details. Big red towers mean a lot of sales that make little or no money.

### 5. Products
![Products](screenshots/05-products.png)

Which product groups earn money and which lose it. The donut shows the sales mix. The subcategory table shows profit and margin side by side, which is where Laptops stand out as the big loss-maker. The cost table breaks down where each category's money goes: product cost, fulfilment, payment fees, returns and campaign spend.

### 6. Markets & Customers
![Markets and Customers](screenshots/06-markets-customers.png)

Sales and margin by region, a league table of the eight cities, and a matrix of customer segment × sales channel. Key point: in-store sales earn more than twice the online margin, and "deal seeker" customers earn the lowest margin with the highest returns.

### 7. Recommendations
![Recommendations](screenshots/07-recommendations.png)

What the data shows, what decision-makers could do about it, and the limits of the analysis. The data is synthetic and covers only October to January, and the comparisons are descriptive: they show what happened, not what caused it.

---

## How it was built

| Part | Tools |
|---|---|
| Data model | Power BI Desktop, Power Query, star schema (1 fact table + 5 dimension tables) |
| Calculations | **64 DAX measures**: sales, costs, profit, margin, rates and per-day benchmarks ([see all measures](docs/dax-measures.md)) |
| Custom charts | **SVG drawn with DAX**. The rounded waterfall, the animated pulse line chart and the sparkline KPI cards are DAX measures that return SVG images, with no custom visual needed. |
| 3D visual | Custom Power BI visual: **TypeScript + three.js**, built with the Power BI visuals tools (`pbiviz`) |
| Project format | **PBIP** (Power BI Project). The report (PBIR) and model (TMDL) are saved as readable text files, so they work well with Git. |
| AI assistant | Built together with **Claude Code** (Anthropic), using the Power BI modeling MCP server and report CLI to write the model and report files directly |
| Publishing | Power BI Service: Publish to web |

### Data model

```
                DimDate
                   │
DimProduct ── FactSales ── DimLocation
                   │
               DimCampaign
```

`Profit Steps` is a small helper table that sets the order of the waterfall bars.

---

## Repository contents

```
├── Sales and Discount Report.pbip            ← open this in Power BI Desktop
├── Sales and Discount Report.Report/         ← report pages and visuals (PBIR, JSON)
├── Sales and Discount Report.SemanticModel/  ← data model, Power Query and DAX (TMDL)
├── 3D Visual - Profit Landscape/
│   ├── PL3D7F2A.1.0.3.0.pbiviz               ← ready-to-import 3D visual
│   └── source/                               ← TypeScript source code
├── docs/
│   ├── dax-measures.md                       ← every DAX measure, grouped and explained
│   └── report-spec.md                        ← original planning brief
└── screenshots/
```

## How to open it

1. Install **Power BI Desktop** (free, Windows).
2. Download the challenge dataset `Sales_Profitability_Discount_Effectiveness_Challenge_Dataset.xlsx` from the ZoomCharts / FP20 Analytics Challenge 43 page. It is not included in this repo.
3. Save it as `C:\Data\Sales_Profitability_Discount_Effectiveness_Challenge_Dataset.xlsx`, or change the file path in **Transform data → Source** for each table.
4. Open `Sales and Discount Report.pbip` and click **Refresh**.

To build the 3D visual from source:

```bash
cd "3D Visual - Profit Landscape/source"
npm install
npx pbiviz package
```

> **Note:** the PBIP in this repo also contains optional **ZoomCharts Drill Down** visuals (Combo, Combo Bar, Donut and Map PRO). They need a ZoomCharts licence or trial. The published live report uses standard Power BI visuals instead.

---

## Data

Synthetic retail data from the **ZoomCharts × FP20 Analytics Challenge 43** (Sales, Profitability & Discount Effectiveness). It covers the October–January holiday windows for the 2023/24, 2024/25 and 2025/26 seasons. Contribution profit leaves out company overhead, interest and tax, so it is not net profit.
