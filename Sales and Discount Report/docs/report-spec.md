# Report Spec — Sales and Discount Report

## Report identity
- Report name: Sales and Discount Report (Holiday Profitability)
- Semantic model: Sales and Discount Report (local PBIP, open in Power BI Desktop)
- Audience: Retail decision-makers (commercial, marketing, finance leads)
- Primary purpose: Look beyond revenue — show where holiday sales make profit, where discounts/returns/costs erode margin, and how campaigns, products, markets and segments compare.
- Delivery target: Local PBIP only (no Fabric publish)

## Semantic model binding
- Entry mode:          Local Model
- Model name:          Sales and Discount Report
- connectionString:    byPath ../Sales and Discount Report.SemanticModel

## User decisions and constraints
- Scope: ZoomCharts Challenge 43 — all 11 business questions in the brief.
- Page count: 6 (Overview, Campaigns, Discounts & Returns, Products, Markets & Customers, Recommendations)
- Interactivity: page navigator (top bar); ZoomCharts Drill Down visuals for on-chart drill (season→campaign, category→subcategory→product, region→country→city) and cross-filtering; 3 global slicers (Holiday Season, Sales Channel, Customer Segment) synced across pages 1–5.
- Design direction: calm executive finance look; profit = green, loss = red, sales = blue.
- Publishing: none.
- Tooling: powerbi-modeling-mcp (connected, model already updated), PBIR authoring on disk, Desktop preview.
- Model edit permissions: granted (done — see Model requirements).
- Accessibility: WCAG AA contrast, alt text on every chart, no colour-only encoding of loss (negative values also shown with "-").
- Data caveats: synthetic data; Oct–Jan holiday windows only (2023/24, 2024/25, 2025/26); contribution profit excludes overhead, interest, tax; comparisons are descriptive — no causal uplift/ROI claims; campaigns differ in length (3–17 days) so per-day measures are shown next to totals.

## Narrative
- Core story: Holiday trading generated €1.22M net sales but only €198K contribution profit (16.1%). Regular-trading days produced 43% of sales but 89% of profit. Short, deep-discount events (Black Friday, Cyber Monday) drive the highest daily sales (~9–10× a regular day) yet lose money; Christmas is the only campaign with healthy margin. Laptops are 48% of net sales and lose money after costs. Discounts above 20% turn contribution negative in every band.
- Audience promise: In 5 minutes a leader can see which campaigns, products, markets and customer segments create profit versus just volume — and what to change.
- Key questions answered (brief → page):
  1. Net sales / CP / margin by campaign → Overview, Campaigns
  2. Change across 3 seasons → Overview
  3. Discount level vs sales & profit → Discounts & Returns
  4. Deep discounts with negative contribution → Discounts & Returns
  5. Top products/categories → Products
  6. Markets, channels, segments → Markets & Customers
  7. Return rates & refunds by campaign/product → Discounts & Returns
  8. Cost components vs contribution → Overview (bridge), Products
  9. Campaigns vs regular trading → Campaigns
  10. Duration effect, total vs daily → Campaigns
  11. Actions → Recommendations

## Key findings already measured (whole dataset)
| Group | Net sales | Contribution | Margin | Discount | Return rate | Net sales/day |
|---|---|---|---|---|---|---|
| Regular trading (255 days) | €526K | €176K | 33.5% | 1.3% | 11.1% | €2,063 |
| Black Friday (9 days) | €184K | −€28.8K | −15.7% | 27.6% | 13.3% | €20,428 |
| Cyber Monday (9 days) | €166K | −€2.4K | −1.4% | 18.2% | 14.2% | €18,471 |
| Christmas (51 days) | €203K | €49.5K | 24.4% | 11.1% | 8.4% | €3,984 |
| New Year (45 days) | €145K | €2.8K | 1.9% | 38.1% | 18.1% | €3,222 |

- Discount bands: No discount 33.2% margin, 1–9% 32.4%, 10–19% 9.4%, 20–29% −8.7%, 30–39% −21.1%, 40%+ −9.7% (45% of 40%+ lines lose money).
- Categories: Electronics 53% of net sales at 1.1% margin (Laptops −3.8%); Beauty 47.1%, Home & Living 38.2%, Apparel 26.3% (but 18.9% return rate).
- Channels: In-store 24.9% margin vs Online 11.1% (online return rate 14.2%).
- Segments: Premium 20.5%, Loyal 18.7%, Occasional 15.1%, Deal seekers 10.9% (16.2% returns).
- Markets: Madrid 26.8% best margin; Berlin (largest market, €327K) only 8.8%; Amsterdam 9.6%.
- Seasons: 2023/24 16.0% → 2024/25 13.3% → 2025/26 19.0% margin.

## Design identity
- Tone: Executive Finance — light neutral canvas, white cards, restrained colour, numbers first.
- Signature: Profit-vs-loss semantic colouring (green/red) applied identically on every page, with every chart pairing a volume measure (sales) and a quality measure (margin).

## Page plan
1. **Overview — "€1.22M of holiday sales left €198K contribution"**
   - Archetype: Executive Summary, variant A (bridge hero + trend side + timeline detail)
   - Visuals: 6 KPI cards; Profit Bridge waterfall (Gross Sales → Contribution); ZoomCharts Drill Down Combo PRO (Season → Campaign Type: Net Sales columns + Contribution Margin % line); ZoomCharts Drill Down Timeline PRO (daily Net Sales + Contribution Profit).
   - Slicers: Holiday Season, Sales Channel, Customer Segment.
2. **Campaigns — "Black Friday sells 10× a regular day but loses money"**
   - Archetype: Comparative Benchmark, variant A
   - Visuals: 4 KPI cards (Net Sales per Day, CP per Day, Daily Sales vs Regular, Margin Gap pp); ZoomCharts Drill Down Combo Bar PRO (Campaign vs Regular → Campaign Type → Campaign: Net Sales per Day bars + CP per Day); ZoomCharts Drill Down Combo PRO (Campaign Type: Net Sales vs Contribution Before Campaign Spend vs Contribution Profit); campaign detail matrix with conditional formatting.
3. **Discounts & Returns — "Discounts above 20% turn every band loss-making"**
   - Archetype: Analytical Canvas, variant A
   - Visuals: 4 KPI cards (Discount Rate, Loss-Making Lines %, Refund Rate, Return Rate); ZoomCharts Drill Down Combo PRO (Discount Band: Net Sales columns + CM% line); ZoomCharts Drill Down Combo Bar PRO (Category → Subcategory → Product: Return Rate % bars + Refunds); matrix Campaign Type × Discount Band (Contribution Margin %, red/green).
4. **Products — "Laptops are 48% of sales but lose money"**
   - Archetype: Analytical Canvas, variant B
   - Visuals: 4 KPI cards (Gross Margin %, Product Cost %, Selling Costs %, CP); ZoomCharts Drill Down Donut PRO (Category → Subcategory → Brand → Product: Net Sales); ZoomCharts Drill Down Combo Bar PRO (same hierarchy: Contribution Profit bars + CM% line); cost-structure table by Category/Subcategory (Net Sales, Product Cost %, fulfilment, payment, return handling, campaign spend, CP, CM%).
5. **Markets & Customers — "In-store and premium shoppers earn twice the margin"**
   - Archetype: Comparative Benchmark, variant B
   - Visuals: 4 KPI cards (Online CM%, In-store CM%, AOV, Orders); ZoomCharts Drill Down Combo Bar PRO (Region → Country → City: Net Sales + CM%); ZoomCharts Drill Down Donut PRO (Sales Channel → Customer Segment: Net Sales); matrix Customer Segment × Channel (Net Sales, CM%, Discount Rate, Return Rate).
6. **Recommendations — "Five moves to protect holiday margin"**
   - Archetype: Narrative Story
   - Visuals: findings textbox, actions textbox, caveats textbox.

## Design system summary
- Theme: base theme adapted; page background #F4F5F7, cards #FFFFFF, text #1F2933.
- Colour semantics: Net Sales #2E5E8C; Contribution Profit #1B7F5B (negative #C0392B); Contribution Margin % line #1B7F5B; Discount #D98200; Returns/Refunds #7A4EAB; Campaign Spend #5F6B7A.
- Typography: Segoe UI Semibold titles 20pt, body Segoe UI 11–12pt, KPI values 28pt.
- Layout: 1920×1080, 12×12 grid, 32 px margin, 24 px gutter, 8 px snap.
- Accessibility: AA contrast, alt text, labels on loss values.

## Model requirements (already applied via MCP — not yet saved to disk)
- Relationship added: FactSales[SaleDate] → DimDate[Date]; DimDate marked as date table.
- 45 measures in FactSales (folders: 1 Sales, 2 Costs, 3 Profit & Margin, 4 Rates, 5 Daily Performance, 6 Benchmarks), all validated with DAX, zero errors.
- New table: Profit Bridge (Step, Step Order) for the waterfall; measure [Profit Bridge Value].
- New columns: DimCampaign[Campaign vs Regular], DimCampaign[Campaign Type Order] (hidden).
- Sorts: Month→MonthNo, HolidaySeason→HolidaySeasonSort, DiscountBand→DiscountBandSort, CampaignType→Campaign Type Order, CampaignName→CampaignKey, Step→Step Order. Keys and raw numeric columns hidden; City/Country/Lat/Long data categories set.

## Canonical design contract

```yaml
Design Brief:
  generated_by: powerbi-report-cli
  contract_version: 1
  mode: greenfield
  design_identity:
    tone: "Executive Finance - light neutral canvas, white cards, restrained colour, numbers first"
    signature: "Profit (green) vs loss (red) semantic colouring on every page; every chart pairs a volume measure with a margin measure"
  archetype: Executive Summary
  navigation_model: page_navigator
  color_map:
    - measure: FactSales[Net Sales]
      color: "#2E5E8C"
      tint: "#DCE7F2"
    - measure: FactSales[Contribution Profit]
      color: "#1B7F5B"
      tint: "#D7EFE5"
    - measure: FactSales[Contribution Margin %]
      color: "#1B7F5B"
      tint: "#D7EFE5"
    - measure: FactSales[Discount Rate %]
      color: "#D98200"
      tint: "#FCEBD2"
    - measure: FactSales[Return Rate %]
      color: "#7A4EAB"
      tint: "#ECE3F5"
    - measure: FactSales[Refunds]
      color: "#7A4EAB"
      tint: "#ECE3F5"
    - measure: FactSales[Campaign Spend]
      color: "#5F6B7A"
      tint: "#E4E7EB"
    - measure: FactSales[Net Sales per Day]
      color: "#2E5E8C"
      tint: "#DCE7F2"
    - measure: FactSales[Contribution Profit per Day]
      color: "#1B7F5B"
      tint: "#D7EFE5"
  semantic_colors:
    loss: "#C0392B"
    profit: "#1B7F5B"
  pages:
    - name: "Overview"
      role: landing
      archetype: Executive
      layout_variant: A
      variant_rationale: "The headline is the gap between sales and profit, so the profit bridge is the hero and season/campaign trend supports it."
      navigation:
        - element: page_navigator
          action: PageNavigation
          label: "Overview | Campaigns | Discounts & Returns | Products | Markets & Customers | Recommendations"
      page_background: "#F4F5F7"
      layout_summary: "Title + 3 slicers, 6-card KPI strip, profit bridge hero left, season/campaign combo right, daily timeline full width."
      layout_contract:
        canvas: { width: 1920, height: 1080, margin: 32, gutter: 24, snap: 8 }
        grid:
          columns: 12
          rows: 12
          regions:
            header:  [1, 1, 7, 2]
            filters: [7, 1, 13, 2]
            kpis:    [1, 2, 13, 4]
            hero:    [1, 4, 7, 9]
            side:    [7, 4, 13, 9]
            detail:  [1, 9, 13, 13]
        placements:
          - id: page_title
            region: header
            kind: textbox
            text: "€1.22M of holiday sales left €198K contribution - regular days earned 89% of it"
            purpose: "State the sales-vs-profit gap before any chart."
          - id: page_nav
            region: header
            kind: pageNavigator
            purpose: "Move between report pages."
          - { id: season_slicer, region: filters, kind: slicer, field_bindings: "DimDate[HolidaySeason]", slicer_type: dropdown, slot: 1, of: 3 }
          - { id: channel_slicer, region: filters, kind: slicer, field_bindings: "FactSales[SalesChannel]", slicer_type: dropdown, slot: 2, of: 3 }
          - { id: segment_slicer, region: filters, kind: slicer, field_bindings: "FactSales[CustomerSegment]", slicer_type: dropdown, slot: 3, of: 3 }
          - { id: kpi_net_sales, region: kpis, kind: cardVisual, purpose: "How much did we sell after discounts and refunds?", field_bindings: "FactSales[Net Sales]", color_strategy: measure_match, slot: 1, of: 6 }
          - { id: kpi_cp, region: kpis, kind: cardVisual, purpose: "How much contribution did it leave?", field_bindings: "FactSales[Contribution Profit]", color_strategy: semantic, slot: 2, of: 6 }
          - { id: kpi_cm, region: kpis, kind: cardVisual, purpose: "What margin is that?", field_bindings: "FactSales[Contribution Margin %]", color_strategy: semantic, slot: 3, of: 6 }
          - { id: kpi_disc, region: kpis, kind: cardVisual, purpose: "How deep were discounts?", field_bindings: "FactSales[Discount Rate %]", color_strategy: measure_match, slot: 4, of: 6 }
          - { id: kpi_return, region: kpis, kind: cardVisual, purpose: "How many units came back?", field_bindings: "FactSales[Return Rate %]", color_strategy: measure_match, slot: 5, of: 6 }
          - { id: kpi_spend, region: kpis, kind: cardVisual, purpose: "How much campaign spend was allocated?", field_bindings: "FactSales[Campaign Spend]", color_strategy: measure_match, slot: 6, of: 6 }
          - id: profit_bridge
            region: hero
            kind: waterfallChart
            purpose: "Which deductions take gross sales down to contribution profit?"
            field_bindings: { Category: "Profit Bridge[Step]", Y: "FactSales[Profit Bridge Value]" }
            sort_policy: natural_order
            color_strategy: semantic
          - id: season_campaign_combo
            region: side
            kind: zoomcharts.DrillDownComboPRO
            fallback_kind: lineClusteredColumnComboChart
            purpose: "How do net sales and contribution margin change by season, drilling into campaign type?"
            field_bindings: { Category: ["DimDate[HolidaySeason]", "DimCampaign[CampaignType]"], Columns: "FactSales[Net Sales]", Line: "FactSales[Contribution Margin %]" }
            sort_policy: natural_order
            color_strategy: measure_match
          - id: daily_timeline
            region: detail
            kind: zoomcharts.DrillDownTimelinePRO
            fallback_kind: lineChart
            purpose: "When in each holiday window do sales spike and does profit follow?"
            field_bindings: { Date: "DimDate[Date]", Values: ["FactSales[Net Sales]", "FactSales[Contribution Profit]"] }
            color_strategy: measure_match
        space_audit:
          content_cell_count: 132
          placed_cell_count: 132
          empty_cell_pct: 0
          unplaced_regions: []
          largest_region: { name: detail, pct_of_content: 36 }
          balance_rationale: "KPI strip answers 'how much', bridge and combo explain 'why', full-width timeline shows 'when'; no dead bands."

    - name: "Campaigns"
      role: detail
      archetype: Comparative
      layout_variant: A
      variant_rationale: "Campaigns differ in length (3-17 days), so per-day comparison against regular trading is the hero; totals live in the matrix."
      navigation:
        - element: page_navigator
          action: PageNavigation
          label: "Overview | Campaigns | Discounts & Returns | Products | Markets & Customers | Recommendations"
      page_background: "#F4F5F7"
      layout_summary: "Per-day benchmark KPIs, per-day combo bar hero, profit-before/after-spend combo, campaign matrix."
      layout_contract:
        canvas: { width: 1920, height: 1080, margin: 32, gutter: 24, snap: 8 }
        grid:
          columns: 12
          rows: 12
          regions:
            header:  [1, 1, 7, 2]
            filters: [7, 1, 13, 2]
            kpis:    [1, 2, 13, 4]
            hero:    [1, 4, 8, 9]
            side:    [8, 4, 13, 9]
            detail:  [1, 9, 13, 13]
        placements:
          - { id: page_title, region: header, kind: textbox, text: "Black Friday sells ~10x a regular day but loses money; only Christmas earns a healthy margin", purpose: "State the campaign insight." }
          - { id: page_nav, region: header, kind: pageNavigator, purpose: "Move between report pages." }
          - { id: season_slicer, region: filters, kind: slicer, field_bindings: "DimDate[HolidaySeason]", slicer_type: dropdown, slot: 1, of: 3 }
          - { id: channel_slicer, region: filters, kind: slicer, field_bindings: "FactSales[SalesChannel]", slicer_type: dropdown, slot: 2, of: 3 }
          - { id: segment_slicer, region: filters, kind: slicer, field_bindings: "FactSales[CustomerSegment]", slicer_type: dropdown, slot: 3, of: 3 }
          - { id: kpi_nspd, region: kpis, kind: cardVisual, purpose: "Daily net sales for the selection", field_bindings: "FactSales[Net Sales per Day]", color_strategy: measure_match, slot: 1, of: 4 }
          - { id: kpi_cppd, region: kpis, kind: cardVisual, purpose: "Daily contribution for the selection", field_bindings: "FactSales[Contribution Profit per Day]", color_strategy: semantic, slot: 2, of: 4 }
          - { id: kpi_vs_reg, region: kpis, kind: cardVisual, purpose: "Daily sales versus regular trading", field_bindings: "FactSales[Daily Sales vs Regular Trading]", insight_basis: "Gap to regular-trading daily average", comparison_basis: "Regular trading, same filters", color_strategy: semantic, slot: 3, of: 4 }
          - { id: kpi_gap, region: kpis, kind: cardVisual, purpose: "Margin gap versus regular trading", field_bindings: "FactSales[Margin Gap vs Regular Trading (pp)]", insight_basis: "Margin difference in percentage points", comparison_basis: "Regular trading, same filters", color_strategy: semantic, slot: 4, of: 4 }
          - id: per_day_combo_bar
            region: hero
            kind: zoomcharts.DrillDownComboBarPRO
            fallback_kind: clusteredBarChart
            purpose: "Which campaigns generate the most sales and profit per trading day?"
            field_bindings: { Category: ["DimCampaign[Campaign vs Regular]", "DimCampaign[CampaignType]", "DimCampaign[CampaignName]"], Values: ["FactSales[Net Sales per Day]", "FactSales[Contribution Profit per Day]"] }
            sort_policy: natural_order
            color_strategy: measure_match
          - id: spend_effect_combo
            region: side
            kind: zoomcharts.DrillDownComboPRO
            fallback_kind: clusteredColumnChart
            purpose: "Is the loss caused by campaign spend, or already there before it?"
            field_bindings: { Category: ["DimCampaign[CampaignType]", "DimCampaign[CampaignName]"], Values: ["FactSales[Contribution Before Campaign Spend]", "FactSales[Contribution Profit]"] }
            sort_policy: natural_order
            color_strategy: semantic
          - id: campaign_matrix
            region: detail
            kind: pivotTable
            purpose: "Full campaign scorecard: totals, duration and daily rates side by side."
            field_bindings: [ "DimCampaign[CampaignType]", "DimCampaign[CampaignName]", "FactSales[Trading Days]", "FactSales[Net Sales]", "FactSales[Net Sales per Day]", "FactSales[Contribution Profit]", "FactSales[Contribution Margin %]", "FactSales[Discount Rate %]", "FactSales[Return Rate %]", "FactSales[Campaign Spend % of Net Sales]", "FactSales[Loss-Making Lines %]" ]
            sort_policy: natural_order
            color_strategy: semantic
        space_audit:
          content_cell_count: 132
          placed_cell_count: 132
          empty_cell_pct: 0
          unplaced_regions: []
          largest_region: { name: hero, pct_of_content: 27 }
          balance_rationale: "Per-day hero is widest because duration is the key confounder; matrix row keeps totals readable."

    - name: "Discounts & Returns"
      role: detail
      archetype: Analytical
      layout_variant: A
      variant_rationale: "Discount band is ordinal, so a combo of sales vs margin across bands shows the tipping point directly."
      navigation:
        - element: page_navigator
          action: PageNavigation
          label: "Overview | Campaigns | Discounts & Returns | Products | Markets & Customers | Recommendations"
      page_background: "#F4F5F7"
      layout_summary: "Rate KPIs, discount-band combo hero, return-rate drill bar, campaign x band margin heatmap."
      layout_contract:
        canvas: { width: 1920, height: 1080, margin: 32, gutter: 24, snap: 8 }
        grid:
          columns: 12
          rows: 12
          regions:
            header:  [1, 1, 7, 2]
            filters: [7, 1, 13, 2]
            kpis:    [1, 2, 13, 4]
            hero:    [1, 4, 7, 9]
            side:    [7, 4, 13, 9]
            detail:  [1, 9, 13, 13]
        placements:
          - { id: page_title, region: header, kind: textbox, text: "Discounts above 20% turn contribution negative in every band", purpose: "State the discount tipping point." }
          - { id: page_nav, region: header, kind: pageNavigator, purpose: "Move between report pages." }
          - { id: season_slicer, region: filters, kind: slicer, field_bindings: "DimDate[HolidaySeason]", slicer_type: dropdown, slot: 1, of: 3 }
          - { id: channel_slicer, region: filters, kind: slicer, field_bindings: "FactSales[SalesChannel]", slicer_type: dropdown, slot: 2, of: 3 }
          - { id: segment_slicer, region: filters, kind: slicer, field_bindings: "FactSales[CustomerSegment]", slicer_type: dropdown, slot: 3, of: 3 }
          - { id: kpi_disc, region: kpis, kind: cardVisual, purpose: "Average discount depth", field_bindings: "FactSales[Discount Rate %]", color_strategy: measure_match, slot: 1, of: 4 }
          - { id: kpi_loss_lines, region: kpis, kind: cardVisual, purpose: "Share of lines losing money", field_bindings: "FactSales[Loss-Making Lines %]", color_strategy: semantic, slot: 2, of: 4 }
          - { id: kpi_refund, region: kpis, kind: cardVisual, purpose: "Refunds as share of sales", field_bindings: "FactSales[Refund Rate %]", color_strategy: measure_match, slot: 3, of: 4 }
          - { id: kpi_return, region: kpis, kind: cardVisual, purpose: "Units returned", field_bindings: "FactSales[Return Rate %]", color_strategy: measure_match, slot: 4, of: 4 }
          - id: discount_band_combo
            region: hero
            kind: zoomcharts.DrillDownComboPRO
            fallback_kind: lineClusteredColumnComboChart
            purpose: "At what discount depth does contribution margin turn negative?"
            field_bindings: { Category: ["FactSales[DiscountBand]", "DimProduct[Category]"], Columns: "FactSales[Net Sales]", Line: "FactSales[Contribution Margin %]" }
            sort_policy: natural_order
            color_strategy: measure_match
          - id: returns_combo_bar
            region: side
            kind: zoomcharts.DrillDownComboBarPRO
            fallback_kind: clusteredBarChart
            purpose: "Which categories, subcategories and products have the highest return rates and refunds?"
            field_bindings: { Category: ["DimProduct[Category]", "DimProduct[Subcategory]", "DimProduct[Product]"], Values: ["FactSales[Return Rate %]", "FactSales[Refunds]"] }
            sort_policy: value_desc
            color_strategy: measure_match
          - id: campaign_band_matrix
            region: detail
            kind: pivotTable
            purpose: "Where do deep discounts coincide with negative contribution?"
            field_bindings: { Rows: "DimCampaign[CampaignType]", Columns: "FactSales[DiscountBand]", Values: ["FactSales[Contribution Margin %]", "FactSales[Net Sales]"] }
            sort_policy: natural_order
            color_strategy: semantic
        space_audit:
          content_cell_count: 132
          placed_cell_count: 132
          empty_cell_pct: 0
          unplaced_regions: []
          largest_region: { name: detail, pct_of_content: 36 }
          balance_rationale: "Two equal analysis panels plus a full-width heatmap matrix that pinpoints loss pockets."

    - name: "Products"
      role: detail
      archetype: Analytical
      layout_variant: B
      variant_rationale: "Category > subcategory > product is a natural drill path; donut shows sales mix while the combo bar shows profit for the same path."
      navigation:
        - element: page_navigator
          action: PageNavigation
          label: "Overview | Campaigns | Discounts & Returns | Products | Markets & Customers | Recommendations"
      page_background: "#F4F5F7"
      layout_summary: "Cost-ratio KPIs, sales-mix donut, profit combo bar, cost-structure table."
      layout_contract:
        canvas: { width: 1920, height: 1080, margin: 32, gutter: 24, snap: 8 }
        grid:
          columns: 12
          rows: 12
          regions:
            header:  [1, 1, 7, 2]
            filters: [7, 1, 13, 2]
            kpis:    [1, 2, 13, 4]
            hero:    [1, 4, 6, 9]
            side:    [6, 4, 13, 9]
            detail:  [1, 9, 13, 13]
        placements:
          - { id: page_title, region: header, kind: textbox, text: "Laptops are 48% of net sales but lose money after costs", purpose: "State the product insight." }
          - { id: page_nav, region: header, kind: pageNavigator, purpose: "Move between report pages." }
          - { id: season_slicer, region: filters, kind: slicer, field_bindings: "DimDate[HolidaySeason]", slicer_type: dropdown, slot: 1, of: 3 }
          - { id: channel_slicer, region: filters, kind: slicer, field_bindings: "FactSales[SalesChannel]", slicer_type: dropdown, slot: 2, of: 3 }
          - { id: segment_slicer, region: filters, kind: slicer, field_bindings: "FactSales[CustomerSegment]", slicer_type: dropdown, slot: 3, of: 3 }
          - { id: kpi_gm, region: kpis, kind: cardVisual, purpose: "Margin after product cost", field_bindings: "FactSales[Gross Margin %]", color_strategy: semantic, slot: 1, of: 4 }
          - { id: kpi_pc, region: kpis, kind: cardVisual, purpose: "Product cost share of net sales", field_bindings: "FactSales[Product Cost % of Net Sales]", color_strategy: none, slot: 2, of: 4 }
          - { id: kpi_sc, region: kpis, kind: cardVisual, purpose: "Selling cost share of net sales", field_bindings: "FactSales[Selling Costs % of Net Sales]", color_strategy: none, slot: 3, of: 4 }
          - { id: kpi_cm, region: kpis, kind: cardVisual, purpose: "Contribution margin", field_bindings: "FactSales[Contribution Margin %]", color_strategy: semantic, slot: 4, of: 4 }
          - id: sales_mix_donut
            region: hero
            kind: zoomcharts.DrillDownDonutPRO
            fallback_kind: donutChart
            purpose: "Which categories and products make up net sales?"
            field_bindings: { Category: ["DimProduct[Category]", "DimProduct[Subcategory]", "DimProduct[Brand]", "DimProduct[Product]"], Values: "FactSales[Net Sales]" }
            color_strategy: unique
          - id: profit_combo_bar
            region: side
            kind: zoomcharts.DrillDownComboBarPRO
            fallback_kind: clusteredBarChart
            purpose: "Which categories and products contribute (or destroy) profit, and at what margin?"
            field_bindings: { Category: ["DimProduct[Category]", "DimProduct[Subcategory]", "DimProduct[Brand]", "DimProduct[Product]"], Values: ["FactSales[Contribution Profit]", "FactSales[Contribution Margin %]"] }
            sort_policy: value_desc
            color_strategy: semantic
          - id: cost_structure_table
            region: detail
            kind: pivotTable
            purpose: "How do product costs, fulfilment, payment fees, return handling and campaign spend shape each subcategory's contribution?"
            field_bindings: [ "DimProduct[Category]", "DimProduct[Subcategory]", "FactSales[Net Sales]", "FactSales[Net Sales Share %]", "FactSales[Product Costs]", "FactSales[Fulfilment Cost]", "FactSales[Payment Fees]", "FactSales[Return Handling Cost]", "FactSales[Campaign Spend]", "FactSales[Contribution Profit]", "FactSales[Contribution Margin %]" ]
            sort_policy: value_desc
            color_strategy: semantic
        space_audit:
          content_cell_count: 132
          placed_cell_count: 132
          empty_cell_pct: 0
          unplaced_regions: []
          largest_region: { name: detail, pct_of_content: 36 }
          balance_rationale: "Donut is narrower (mix needs less width), profit bar wider for long product labels, table full width for 11 columns."

    - name: "Markets & Customers"
      role: detail
      archetype: Comparative
      layout_variant: B
      variant_rationale: "Eight cities and two channels/four segments are small sets; drill bars and donut compare them directly."
      navigation:
        - element: page_navigator
          action: PageNavigation
          label: "Overview | Campaigns | Discounts & Returns | Products | Markets & Customers | Recommendations"
      page_background: "#F4F5F7"
      layout_summary: "Channel KPIs, geography combo bar, channel/segment donut, segment x channel matrix."
      layout_contract:
        canvas: { width: 1920, height: 1080, margin: 32, gutter: 24, snap: 8 }
        grid:
          columns: 12
          rows: 12
          regions:
            header:  [1, 1, 7, 2]
            filters: [7, 1, 13, 2]
            kpis:    [1, 2, 13, 4]
            hero:    [1, 4, 8, 9]
            side:    [8, 4, 13, 9]
            detail:  [1, 9, 13, 13]
        placements:
          - { id: page_title, region: header, kind: textbox, text: "In-store sales earn more than twice the online margin; Berlin is big but thin", purpose: "State the market/customer insight." }
          - { id: page_nav, region: header, kind: pageNavigator, purpose: "Move between report pages." }
          - { id: season_slicer, region: filters, kind: slicer, field_bindings: "DimDate[HolidaySeason]", slicer_type: dropdown, slot: 1, of: 3 }
          - { id: campaign_slicer, region: filters, kind: slicer, field_bindings: "DimCampaign[CampaignType]", slicer_type: dropdown, slot: 2, of: 3 }
          - { id: category_slicer, region: filters, kind: slicer, field_bindings: "DimProduct[Category]", slicer_type: dropdown, slot: 3, of: 3 }
          - { id: kpi_aov, region: kpis, kind: cardVisual, purpose: "Average order value", field_bindings: "FactSales[Average Order Value]", color_strategy: measure_match, slot: 1, of: 4 }
          - { id: kpi_orders, region: kpis, kind: cardVisual, purpose: "Orders", field_bindings: "FactSales[Orders]", color_strategy: none, slot: 2, of: 4 }
          - { id: kpi_cm, region: kpis, kind: cardVisual, purpose: "Contribution margin", field_bindings: "FactSales[Contribution Margin %]", color_strategy: semantic, slot: 3, of: 4 }
          - { id: kpi_return, region: kpis, kind: cardVisual, purpose: "Return rate", field_bindings: "FactSales[Return Rate %]", color_strategy: measure_match, slot: 4, of: 4 }
          - id: geo_combo_bar
            region: hero
            kind: zoomcharts.DrillDownComboBarPRO
            fallback_kind: clusteredBarChart
            purpose: "Which regions and cities deliver sales, and which convert them into margin?"
            field_bindings: { Category: ["DimLocation[Region]", "DimLocation[Country]", "DimLocation[City]"], Values: ["FactSales[Net Sales]", "FactSales[Contribution Margin %]"] }
            sort_policy: value_desc
            color_strategy: measure_match
          - id: channel_segment_donut
            region: side
            kind: zoomcharts.DrillDownDonutPRO
            fallback_kind: donutChart
            purpose: "How is net sales split by channel and customer segment?"
            field_bindings: { Category: ["FactSales[SalesChannel]", "FactSales[CustomerSegment]"], Values: "FactSales[Net Sales]" }
            color_strategy: unique
          - id: segment_channel_matrix
            region: detail
            kind: pivotTable
            purpose: "Which segment/channel combinations carry the most discount and return pressure?"
            field_bindings: { Rows: "FactSales[CustomerSegment]", Columns: "FactSales[SalesChannel]", Values: ["FactSales[Net Sales]", "FactSales[Contribution Margin %]", "FactSales[Discount Rate %]", "FactSales[Return Rate %]"] }
            sort_policy: value_desc
            color_strategy: semantic
        space_audit:
          content_cell_count: 132
          placed_cell_count: 132
          empty_cell_pct: 0
          unplaced_regions: []
          largest_region: { name: hero, pct_of_content: 27 }
          balance_rationale: "Geography gets the widest panel for city labels; donut and matrix give channel/segment comparison."

    - name: "Recommendations"
      role: detail
      archetype: Narrative
      layout_variant: A
      variant_rationale: "Closing page turns observed patterns into actions and states data limitations."
      navigation:
        - element: page_navigator
          action: PageNavigation
          label: "Overview | Campaigns | Discounts & Returns | Products | Markets & Customers | Recommendations"
      page_background: "#F4F5F7"
      layout_summary: "Findings column left, actions top-right, caveats bottom-right."
      layout_contract:
        canvas: { width: 1920, height: 1080, margin: 32, gutter: 24, snap: 8 }
        grid:
          columns: 12
          rows: 12
          regions:
            header:   [1, 1, 13, 2]
            findings: [1, 2, 7, 13]
            actions:  [7, 2, 13, 10]
            caveats:  [7, 10, 13, 13]
        placements:
          - { id: page_title, region: header, kind: textbox, text: "Five moves to protect holiday margin", purpose: "Frame the actions." }
          - { id: page_nav, region: header, kind: pageNavigator, purpose: "Move between report pages." }
          - id: findings_text
            region: findings
            kind: textbox
            text: "What we observed: (1) Regular trading = 43% of net sales, 89% of contribution. (2) Black Friday -15.7% and Cyber Monday -1.4% margin despite ~9-10x regular daily sales; Black Friday is loss-making even before campaign spend. (3) Christmas is the only campaign with healthy margin (24.4%). (4) Margin falls from ~33% (0-9% discount) to 9% (10-19%) and turns negative from 20%. (5) Electronics = 53% of sales at 1.1% margin; Laptops -3.8%. (6) Online margin 11.1% vs in-store 24.9%; Deal seekers 10.9% with 16.2% returns. (7) Berlin is the largest market at 8.8% margin; Madrid best at 26.8%."
            insight_basis: "Measured values from the model, whole dataset."
          - id: actions_text
            region: actions
            kind: textbox
            text: "Consider: (1) Cap event discounts at ~15-19% and exclude Laptops from deep-discount events; promote high-margin Beauty, Home & Living and accessories bundles instead. (2) Re-scope Black Friday/Cyber Monday spend toward products that stay contribution-positive after discount. (3) Use Christmas as the margin model: moderate discounts, gift-led assortment. (4) Tackle returns in Apparel/Outerwear and New Year clearance (18% return rate): sizing guidance, return-fee policy for deal-driven orders. (5) Review Berlin and Amsterdam pricing/fulfilment, and online fulfilment and payment costs."
            insight_basis: "Each action maps to a finding on pages 1-5."
          - id: caveats_text
            region: caveats
            kind: textbox
            text: "Limitations: synthetic data; only Oct-Jan holiday windows (no full-year baseline); contribution excludes overhead, interest and tax; campaign comparisons are descriptive - they do not prove incremental sales, uplift or ROI; campaign spend is allocated to lines, not measured per order."
            insight_basis: "Dataset limitations from the challenge brief."
        space_audit:
          content_cell_count: 132
          placed_cell_count: 132
          empty_cell_pct: 0
          unplaced_regions: []
          largest_region: { name: findings, pct_of_content: 50 }
          balance_rationale: "Narrative page: findings column is the evidence, actions and caveats share the right side."
  interaction_pattern:
    drill_targets: []
    cross_filter_rules: "ZoomCharts visuals and native visuals cross-filter each other (Filter) on every page; slicers synced across pages 1-5 (season/channel/segment)."
  accessibility:
    alt_text_strategy: "headline+trend"
    contrast_notes: "Red #C0392B and green #1B7F5B on white both pass AA; negative values also carry a minus sign."
  theme:
    base: "references/design/assets/base.json adapted"
    user_overrides: "Keep Fluent2 base theme registration; add custom theme on top."
```

## Implementation notes
- Model changes: done live via MCP. **Needs saving in Desktop (Ctrl+S)** so the TMDL on disk includes them before report files are written.
- PBIR/report authoring: 6 pages written as PBIR JSON; native visuals for cards, waterfall, matrices, slicers, textboxes and page navigator.
- ZoomCharts Drill Down visuals (AppSource): Drill Down Combo PRO, Combo Bar PRO, Donut PRO, Timeline PRO. Their GUIDs and data-role names must be read from a Desktop-authored instance (never guessed). **Dependency:** you add one of each to the report in Desktop and save; I then read GUIDs/roles from report.json and the visual files and wire them up. If skipped, `fallback_kind` native visuals are used and can be swapped for ZoomCharts later.
- Validation: powerbi-report-author validate per page; Desktop reload; screenshot each page.
- Publishing boundary: none.
- Risks: ZoomCharts free tier may show a licence watermark/data cap in Desktop — that is a licensing matter, not a file issue.
