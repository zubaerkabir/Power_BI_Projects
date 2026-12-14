# DAX measures

All 64 measures live in the `FactSales` table (`Sales and Discount Report.SemanticModel/definition/tables/FactSales.tmdl`), grouped by display folder.

Measures that start with **SVG** return an SVG image (data URI) that Power BI renders in Image / Card / Table visuals - this is how the rounded waterfall, the animated "pulse" line chart and the KPI sparkline cards are drawn without any custom visual.

## Contents

- [1 Sales](#1-sales) (11)
- [2 Costs](#2-costs) (8)
- [3 Profit & Margin](#3-profit--margin) (11)
- [4 Rates](#4-rates) (6)
- [5 Daily Performance](#5-daily-performance) (4)
- [6 Benchmarks](#6-benchmarks) (5)
- [7 SVG Visuals](#7-svg-visuals) (19)

## 1 Sales

### Gross Sales

Units sold × list price, before discounts and refunds (EUR).

Format: `€#,0`

```dax
SUM(FactSales[GrossSalesEUR])
```

### Discount Amount

Price reduction given via discounts (EUR).

Format: `€#,0`

```dax
SUM(FactSales[DiscountAmountEUR])
```

### Sales After Discount

Gross sales minus discounts, before refunds (EUR).

Format: `€#,0`

```dax
SUM(FactSales[SalesAfterDiscountEUR])
```

### Refunds

Value refunded to customers for returned units (EUR).

Format: `€#,0`

```dax
SUM(FactSales[RefundsEUR])
```

### Net Sales

Sales after discounts and refunds (EUR). Main revenue measure.

Format: `€#,0`

```dax
SUM(FactSales[NetSalesEUR])
```

### Units Sold

Units sold before returns.

Format: `#,0`

```dax
SUM(FactSales[UnitsSold])
```

### Returned Units

Units returned by customers.

Format: `#,0`

```dax
SUM(FactSales[ReturnedUnits])
```

### Net Units

Units sold minus returned units.

Format: `#,0`

```dax
SUM(FactSales[NetUnits])
```

### Orders

Distinct customer orders.

Format: `#,0`

```dax
DISTINCTCOUNT(FactSales[OrderID])
```

### Sales Lines

Number of sales lines (order × product).

Format: `#,0`

```dax
COUNTROWS(FactSales)
```

### Average Order Value

Net sales per distinct order (EUR).

Format: `€#,0.00`

```dax
DIVIDE([Net Sales], [Orders])
```

## 2 Costs

### Gross COGS

Product cost of all units sold, before recovery of returned stock (EUR).

Format: `€#,0`

```dax
SUM(FactSales[GrossCOGSEUR])
```

### Recovered COGS

Product cost recovered from returned units that can be resold (EUR).

Format: `€#,0`

```dax
SUM(FactSales[RecoveredCOGSEUR])
```

### Net COGS

Net cost of goods sold = gross COGS minus recovered COGS (EUR).

Format: `€#,0`

```dax
SUM(FactSales[NetCOGSEUR])
```

### Fulfilment Cost

Picking, packing and shipping cost (EUR).

Format: `€#,0`

```dax
SUM(FactSales[FulfilmentCostEUR])
```

### Payment Fees

Card / payment processing fees (EUR).

Format: `€#,0`

```dax
SUM(FactSales[PaymentFeesEUR])
```

### Return Handling Cost

Cost of processing customer returns (EUR).

Format: `€#,0`

```dax
SUM(FactSales[ReturnHandlingCostEUR])
```

### Campaign Spend

Campaign marketing spend allocated to sales lines (EUR). Zero for regular trading.

Format: `€#,0`

```dax
SUM(FactSales[AllocatedCampaignSpendEUR])
```

### Selling Costs

Fulfilment + payment fees + return handling + allocated campaign spend (EUR).

Format: `€#,0`

```dax
[Fulfilment Cost] + [Payment Fees] + [Return Handling Cost] + [Campaign Spend]
```

## 3 Profit & Margin

### Gross Profit

Net sales minus product costs (EUR).

Format: `€#,0`

```dax
SUM(FactSales[GrossProfitEUR])
```

### Contribution Profit

Net sales minus product costs, fulfilment, payment fees, return handling and allocated campaign spend (EUR). Excludes overhead, interest and tax.

Format: `€#,0;-€#,0;€0`

```dax
SUM(FactSales[ContributionProfitEUR])
```

### Contribution Before Campaign Spend

Contribution profit with allocated campaign spend added back - shows trading result before marketing cost.

Format: `€#,0;-€#,0;€0`

```dax
[Contribution Profit] + [Campaign Spend]
```

### Gross Margin %

Gross profit as % of net sales.

Format: `0.0%`

```dax
DIVIDE([Gross Profit], [Net Sales])
```

### Contribution Margin %

Contribution profit as % of net sales.

Format: `0.0%;-0.0%;0.0%`

```dax
DIVIDE([Contribution Profit], [Net Sales])
```

### Net Sales Share %

Share of net sales within the current visual / slicer selection.

Format: `0.0%`

```dax
DIVIDE([Net Sales], CALCULATE([Net Sales], ALLSELECTED()))
```

### Contribution Profit Share %

Share of contribution profit within the current visual / slicer selection.

Format: `0.0%;-0.0%;0.0%`

```dax
DIVIDE([Contribution Profit], CALCULATE([Contribution Profit], ALLSELECTED()))
```

### Loss-Making Lines

Sales lines with negative contribution profit.

Format: `#,0`

```dax
CALCULATE(COUNTROWS(FactSales), KEEPFILTERS(FactSales[ContributionProfitEUR] < 0))
```

### Loss-Making Lines %

Share of sales lines with negative contribution profit.

Format: `0.0%`

```dax
DIVIDE([Loss-Making Lines], [Sales Lines])
```

### Net Sales on Loss-Making Lines

Net sales generated on lines whose contribution profit is negative (EUR).

Format: `€#,0`

```dax
CALCULATE([Net Sales], KEEPFILTERS(FactSales[ContributionProfitEUR] < 0))
```

### Profit Step Value

Signed value for each Profit Steps row (deductions negative). Contribution Profit is the closing total - mark it as a total in the waterfall, not an additive step.

Format: `€#,0;-€#,0;€0`

```dax
SWITCH (
    SELECTEDVALUE ( 'Profit Steps'[Step] ),
    "Gross Sales", [Gross Sales],
    "Discounts", -[Discount Amount],
    "Refunds", -[Refunds],
    "Net COGS", -[Net COGS],
    "Fulfilment", -[Fulfilment Cost],
    "Payment Fees", -[Payment Fees],
    "Return Handling", -[Return Handling Cost],
    "Campaign Spend", -[Campaign Spend],
    "Contribution Profit", [Contribution Profit]
)
```

## 4 Rates

### Weighted Discount %

Sales-weighted average discount = discount amount / gross sales.

Format: `0.0%`

```dax
DIVIDE([Discount Amount], [Gross Sales])
```

### Refund Rate %

Refunds as % of sales after discount.

Format: `0.0%`

```dax
DIVIDE([Refunds], [Sales After Discount])
```

### Return Rate %

Returned units as % of units sold.

Format: `0.0%`

```dax
DIVIDE([Returned Units], [Units Sold])
```

### Net COGS % of Net Sales

Net COGS as % of net sales.

Format: `0.0%`

```dax
DIVIDE([Net COGS], [Net Sales])
```

### Selling Costs % of Net Sales

Fulfilment, payment, return handling and campaign spend as % of net sales.

Format: `0.0%`

```dax
DIVIDE([Selling Costs], [Net Sales])
```

### Campaign Spend % of Net Sales

Allocated campaign spend as % of net sales.

Format: `0.0%`

```dax
DIVIDE([Campaign Spend], [Net Sales])
```

## 5 Daily Performance

### Trading Days

Calendar trading days in the selected campaign(s) / dates. Ignores product, market, channel, segment and discount filters so per-day figures stay comparable. Every holiday-window day has sales, so this equals campaign duration (or 85 regular days per season).

Format: `#,0`

```dax
CALCULATE(DISTINCTCOUNT(FactSales[SaleDate]), ALLEXCEPT(FactSales, DimCampaign, DimDate))
```

### Net Sales per Day

Net sales divided by trading days - normalises campaigns of different length.

Format: `€#,0`

```dax
DIVIDE([Net Sales], [Trading Days])
```

### Contribution Profit per Day

Contribution profit divided by trading days.

Format: `€#,0;-€#,0;€0`

```dax
DIVIDE([Contribution Profit], [Trading Days])
```

### Orders per Day

Orders divided by trading days.

Format: `#,0.0`

```dax
DIVIDE([Orders], [Trading Days])
```

## 6 Benchmarks

### Regular Trading Net Sales per Day

Benchmark: daily net sales on non-campaign days for the same dates/season, products, markets and segments.

Format: `€#,0`

```dax
CALCULATE([Net Sales per Day], REMOVEFILTERS(DimCampaign), DimCampaign[IsCampaign] = 0)
```

### Daily Sales vs Regular Trading

How much higher (or lower) daily net sales are than the regular-trading daily average. Descriptive only - not causal uplift.

Format: `+0%;-0%;0%`

```dax
VAR _campaign = [Net Sales per Day] VAR _regular = [Regular Trading Net Sales per Day] RETURN DIVIDE(_campaign - _regular, _regular)
```

### Regular Trading Contribution Margin %

Benchmark: contribution margin on non-campaign days for the same filters.

Format: `0.0%`

```dax
CALCULATE([Contribution Margin %], REMOVEFILTERS(DimCampaign), DimCampaign[IsCampaign] = 0)
```

### Margin Gap vs Regular Trading (pp)

Contribution margin difference versus regular trading, in percentage points.

Format: `+0.0" pp";-0.0" pp";0.0" pp"`

```dax
([Contribution Margin %] - [Regular Trading Contribution Margin %]) * 100
```

### Margin Threshold

Contribution margin below this level is shown in red across the report (SVG visuals, heatmaps, tooltip and the 3D landscape). Change it here to move the red line.

Format: `0%`

```dax
0.10
```

## 7 SVG Visuals

### SVG KPI Net Sales

SVG KPI tile: net sales with orders, daily rate and monthly sparkline.

```dax
VAR _v = [Net Sales]
VAR _t = ADDCOLUMNS ( CALCULATETABLE ( VALUES ( DimDate[YearMonthSort] ), FactSales ), "@v", [Net Sales] )
VAR _n = COUNTROWS ( _t )
VAR _mn = MINX ( _t, [@v] )
VAR _mx = MAXX ( _t, [@v] )
VAR _rg = IF ( _mx = _mn, 1, _mx - _mn )
VAR _p = ADDCOLUMNS ( _t, "@x", 22 + DIVIDE ( RANKX ( _t, DimDate[YearMonthSort], , ASC, DENSE ) - 1, MAX ( _n - 1, 1 ) ) * 316, "@y", 166 - DIVIDE ( [@v] - _mn, _rg ) * 44 )
VAR _line = CONCATENATEX ( _p, FORMAT ( [@x], "0" ) & "," & FORMAT ( [@y], "0" ), " ", [@x], ASC )
VAR _lx = MAXX ( _p, [@x] )
VAR _ly = MAXX ( FILTER ( _p, [@x] = _lx ), [@y] )
VAR _val = SUBSTITUTE ( FORMAT ( _v, "€#,0" ), "%", "%25" )
VAR _sub = SUBSTITUTE ( FORMAT ( [Orders], "#,0" ) & " orders · " & FORMAT ( [Net Sales per Day], "€#,0" ) & " per day", "%", "%25" )
VAR _sc = "%235B7290"
VAR _ac = "%234A9EE0"
RETURN
IF ( ISBLANK ( _v ), BLANK (),
"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='360' height='180' viewBox='0 0 360 180'>"
& "<rect x='0.5' y='0.5' width='359' height='179' rx='14' fill='%23FFFFFF' stroke='%23CFE0F1'/>"
& "<rect x='0' y='18' width='5' height='44' rx='2' fill='" & _ac & "'><animate attributeName='height' values='0;44' dur='0.6s' fill='freeze'/></rect>"
& "<text x='22' y='36' font-family='Segoe UI' font-size='15' fill='%235B7290'>Net sales</text>"
& "<text x='22' y='82' font-family='Segoe UI Semibold' font-size='36' fill='%230B2545'>" & _val & "<animate attributeName='opacity' values='0;1' dur='0.6s' fill='freeze'/><animateTransform attributeName='transform' type='translate' values='0 14;0 0' dur='0.6s' fill='freeze'/></text>"
& "<text x='22' y='108' font-family='Segoe UI' font-size='13' fill='" & _sc & "'>" & _sub & "<animate attributeName='opacity' values='0;0;1' keyTimes='0;0.45;1' dur='1s' fill='freeze'/></text>"
& "<polygon points='22,172 " & _line & " " & FORMAT ( _lx, "0" ) & ",172' fill='" & _ac & "' fill-opacity='0.16'><animate attributeName='fill-opacity' values='0;0;0.16' keyTimes='0;0.6;1' dur='1.6s' fill='freeze'/></polygon>"
& "<polyline points='" & _line & "' fill='none' stroke='" & _ac & "' stroke-width='2.5' stroke-linejoin='round' stroke-linecap='round' pathLength='1' stroke-dasharray='1'><animate attributeName='stroke-dashoffset' values='1;1;0' keyTimes='0;0.15;1' dur='1.5s' fill='freeze'/></polyline>"
& "<circle cx='" & FORMAT ( _lx, "0" ) & "' cy='" & FORMAT ( _ly, "0" ) & "' r='4.5' fill='" & _ac & "'><animate attributeName='r' values='0;0;6.5;4.5' keyTimes='0;0.75;0.9;1' dur='1.8s' fill='freeze'/></circle>"
& "<text x='338' y='36' text-anchor='end' font-family='Segoe UI' font-size='11' fill='%235B7290'>monthly trend</text>"
& "</svg>" )
```

### SVG KPI Contribution

SVG KPI tile: contribution profit with margin and monthly sparkline.

```dax
VAR _v = [Contribution Profit]
VAR _t = ADDCOLUMNS ( CALCULATETABLE ( VALUES ( DimDate[YearMonthSort] ), FactSales ), "@v", [Contribution Profit] )
VAR _n = COUNTROWS ( _t )
VAR _mn = MINX ( _t, [@v] )
VAR _mx = MAXX ( _t, [@v] )
VAR _rg = IF ( _mx = _mn, 1, _mx - _mn )
VAR _p = ADDCOLUMNS ( _t, "@x", 22 + DIVIDE ( RANKX ( _t, DimDate[YearMonthSort], , ASC, DENSE ) - 1, MAX ( _n - 1, 1 ) ) * 316, "@y", 166 - DIVIDE ( [@v] - _mn, _rg ) * 44 )
VAR _line = CONCATENATEX ( _p, FORMAT ( [@x], "0" ) & "," & FORMAT ( [@y], "0" ), " ", [@x], ASC )
VAR _lx = MAXX ( _p, [@x] )
VAR _ly = MAXX ( FILTER ( _p, [@x] = _lx ), [@y] )
VAR _val = SUBSTITUTE ( FORMAT ( _v, "€#,0;-€#,0" ), "%", "%25" )
VAR _sub = SUBSTITUTE ( "Margin " & FORMAT ( [Contribution Margin %], "0.0%" ), "%", "%25" )
VAR _sc = IF ( [Contribution Margin %] < [Margin Threshold], "%23D93B3B", "%232E86DE" )
VAR _ac = "%232E86DE"
RETURN
IF ( ISBLANK ( _v ), BLANK (),
"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='360' height='180' viewBox='0 0 360 180'>"
& "<rect x='0.5' y='0.5' width='359' height='179' rx='14' fill='%23FFFFFF' stroke='%23CFE0F1'/>"
& "<rect x='0' y='18' width='5' height='44' rx='2' fill='" & _ac & "'><animate attributeName='height' values='0;44' dur='0.6s' fill='freeze'/></rect>"
& "<text x='22' y='36' font-family='Segoe UI' font-size='15' fill='%235B7290'>Contribution profit</text>"
& "<text x='22' y='82' font-family='Segoe UI Semibold' font-size='36' fill='%230B2545'>" & _val & "<animate attributeName='opacity' values='0;1' dur='0.6s' fill='freeze'/><animateTransform attributeName='transform' type='translate' values='0 14;0 0' dur='0.6s' fill='freeze'/></text>"
& "<text x='22' y='108' font-family='Segoe UI' font-size='13' fill='" & _sc & "'>" & _sub & "<animate attributeName='opacity' values='0;0;1' keyTimes='0;0.45;1' dur='1s' fill='freeze'/></text>"
& "<polygon points='22,172 " & _line & " " & FORMAT ( _lx, "0" ) & ",172' fill='" & _ac & "' fill-opacity='0.16'><animate attributeName='fill-opacity' values='0;0;0.16' keyTimes='0;0.6;1' dur='1.6s' fill='freeze'/></polygon>"
& "<polyline points='" & _line & "' fill='none' stroke='" & _ac & "' stroke-width='2.5' stroke-linejoin='round' stroke-linecap='round' pathLength='1' stroke-dasharray='1'><animate attributeName='stroke-dashoffset' values='1;1;0' keyTimes='0;0.15;1' dur='1.5s' fill='freeze'/></polyline>"
& "<circle cx='" & FORMAT ( _lx, "0" ) & "' cy='" & FORMAT ( _ly, "0" ) & "' r='4.5' fill='" & _ac & "'><animate attributeName='r' values='0;0;6.5;4.5' keyTimes='0;0.75;0.9;1' dur='1.8s' fill='freeze'/></circle>"
& "<text x='338' y='36' text-anchor='end' font-family='Segoe UI' font-size='11' fill='%235B7290'>monthly trend</text>"
& "</svg>" )
```

### SVG KPI Margin

SVG KPI tile: contribution margin vs regular trading with monthly sparkline.

```dax
VAR _v = [Contribution Margin %]
VAR _t = ADDCOLUMNS ( CALCULATETABLE ( VALUES ( DimDate[YearMonthSort] ), FactSales ), "@v", [Contribution Margin %] )
VAR _n = COUNTROWS ( _t )
VAR _mn = MINX ( _t, [@v] )
VAR _mx = MAXX ( _t, [@v] )
VAR _rg = IF ( _mx = _mn, 1, _mx - _mn )
VAR _p = ADDCOLUMNS ( _t, "@x", 22 + DIVIDE ( RANKX ( _t, DimDate[YearMonthSort], , ASC, DENSE ) - 1, MAX ( _n - 1, 1 ) ) * 316, "@y", 166 - DIVIDE ( [@v] - _mn, _rg ) * 44 )
VAR _line = CONCATENATEX ( _p, FORMAT ( [@x], "0" ) & "," & FORMAT ( [@y], "0" ), " ", [@x], ASC )
VAR _lx = MAXX ( _p, [@x] )
VAR _ly = MAXX ( FILTER ( _p, [@x] = _lx ), [@y] )
VAR _val = SUBSTITUTE ( FORMAT ( _v, "0.0%;-0.0%" ), "%", "%25" )
VAR _sub = SUBSTITUTE ( "Threshold " & FORMAT ( [Margin Threshold], "0%" ) & " · regular trading: " & FORMAT ( [Regular Trading Contribution Margin %], "0.0%" ), "%", "%25" )
VAR _sc = IF ( _v < [Margin Threshold], "%23D93B3B", "%235B7290" )
VAR _ac = "%232E86DE"
RETURN
IF ( ISBLANK ( _v ), BLANK (),
"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='360' height='180' viewBox='0 0 360 180'>"
& "<rect x='0.5' y='0.5' width='359' height='179' rx='14' fill='%23FFFFFF' stroke='%23CFE0F1'/>"
& "<rect x='0' y='18' width='5' height='44' rx='2' fill='" & _ac & "'><animate attributeName='height' values='0;44' dur='0.6s' fill='freeze'/></rect>"
& "<text x='22' y='36' font-family='Segoe UI' font-size='15' fill='%235B7290'>Contribution margin</text>"
& "<text x='22' y='82' font-family='Segoe UI Semibold' font-size='36' fill='" & IF ( _v < [Margin Threshold], "%23D93B3B", "%230B2545" ) & "'>" & _val & "<animate attributeName='opacity' values='0;1' dur='0.6s' fill='freeze'/><animateTransform attributeName='transform' type='translate' values='0 14;0 0' dur='0.6s' fill='freeze'/></text>"
& "<text x='22' y='108' font-family='Segoe UI' font-size='13' fill='" & _sc & "'>" & _sub & "<animate attributeName='opacity' values='0;0;1' keyTimes='0;0.45;1' dur='1s' fill='freeze'/></text>"
& "<polygon points='22,172 " & _line & " " & FORMAT ( _lx, "0" ) & ",172' fill='" & _ac & "' fill-opacity='0.16'><animate attributeName='fill-opacity' values='0;0;0.16' keyTimes='0;0.6;1' dur='1.6s' fill='freeze'/></polygon>"
& "<polyline points='" & _line & "' fill='none' stroke='" & _ac & "' stroke-width='2.5' stroke-linejoin='round' stroke-linecap='round' pathLength='1' stroke-dasharray='1'><animate attributeName='stroke-dashoffset' values='1;1;0' keyTimes='0;0.15;1' dur='1.5s' fill='freeze'/></polyline>"
& "<circle cx='" & FORMAT ( _lx, "0" ) & "' cy='" & FORMAT ( _ly, "0" ) & "' r='4.5' fill='" & _ac & "'><animate attributeName='r' values='0;0;6.5;4.5' keyTimes='0;0.75;0.9;1' dur='1.8s' fill='freeze'/></circle>"
& "<text x='338' y='36' text-anchor='end' font-family='Segoe UI' font-size='11' fill='%235B7290'>monthly trend</text>"
& "</svg>" )
```

### SVG KPI Discount

SVG KPI tile: weighted discount with discount amount and monthly sparkline.

```dax
VAR _v = [Weighted Discount %]
VAR _t = ADDCOLUMNS ( CALCULATETABLE ( VALUES ( DimDate[YearMonthSort] ), FactSales ), "@v", [Weighted Discount %] )
VAR _n = COUNTROWS ( _t )
VAR _mn = MINX ( _t, [@v] )
VAR _mx = MAXX ( _t, [@v] )
VAR _rg = IF ( _mx = _mn, 1, _mx - _mn )
VAR _p = ADDCOLUMNS ( _t, "@x", 22 + DIVIDE ( RANKX ( _t, DimDate[YearMonthSort], , ASC, DENSE ) - 1, MAX ( _n - 1, 1 ) ) * 316, "@y", 166 - DIVIDE ( [@v] - _mn, _rg ) * 44 )
VAR _line = CONCATENATEX ( _p, FORMAT ( [@x], "0" ) & "," & FORMAT ( [@y], "0" ), " ", [@x], ASC )
VAR _lx = MAXX ( _p, [@x] )
VAR _ly = MAXX ( FILTER ( _p, [@x] = _lx ), [@y] )
VAR _val = SUBSTITUTE ( FORMAT ( _v, "0.0%" ), "%", "%25" )
VAR _sub = SUBSTITUTE ( FORMAT ( [Discount Amount], "€#,0" ) & " given in discounts", "%", "%25" )
VAR _sc = "%235B7290"
VAR _ac = "%23E08A00"
RETURN
IF ( ISBLANK ( _v ), BLANK (),
"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='360' height='180' viewBox='0 0 360 180'>"
& "<rect x='0.5' y='0.5' width='359' height='179' rx='14' fill='%23FFFFFF' stroke='%23CFE0F1'/>"
& "<rect x='0' y='18' width='5' height='44' rx='2' fill='" & _ac & "'><animate attributeName='height' values='0;44' dur='0.6s' fill='freeze'/></rect>"
& "<text x='22' y='36' font-family='Segoe UI' font-size='15' fill='%235B7290'>Weighted discount</text>"
& "<text x='22' y='82' font-family='Segoe UI Semibold' font-size='36' fill='%230B2545'>" & _val & "<animate attributeName='opacity' values='0;1' dur='0.6s' fill='freeze'/><animateTransform attributeName='transform' type='translate' values='0 14;0 0' dur='0.6s' fill='freeze'/></text>"
& "<text x='22' y='108' font-family='Segoe UI' font-size='13' fill='" & _sc & "'>" & _sub & "<animate attributeName='opacity' values='0;0;1' keyTimes='0;0.45;1' dur='1s' fill='freeze'/></text>"
& "<polygon points='22,172 " & _line & " " & FORMAT ( _lx, "0" ) & ",172' fill='" & _ac & "' fill-opacity='0.16'><animate attributeName='fill-opacity' values='0;0;0.16' keyTimes='0;0.6;1' dur='1.6s' fill='freeze'/></polygon>"
& "<polyline points='" & _line & "' fill='none' stroke='" & _ac & "' stroke-width='2.5' stroke-linejoin='round' stroke-linecap='round' pathLength='1' stroke-dasharray='1'><animate attributeName='stroke-dashoffset' values='1;1;0' keyTimes='0;0.15;1' dur='1.5s' fill='freeze'/></polyline>"
& "<circle cx='" & FORMAT ( _lx, "0" ) & "' cy='" & FORMAT ( _ly, "0" ) & "' r='4.5' fill='" & _ac & "'><animate attributeName='r' values='0;0;6.5;4.5' keyTimes='0;0.75;0.9;1' dur='1.8s' fill='freeze'/></circle>"
& "<text x='338' y='36' text-anchor='end' font-family='Segoe UI' font-size='11' fill='%235B7290'>monthly trend</text>"
& "</svg>" )
```

### SVG KPI Return Rate

SVG KPI tile: unit return rate with refunds and monthly sparkline.

```dax
VAR _v = [Return Rate %]
VAR _t = ADDCOLUMNS ( CALCULATETABLE ( VALUES ( DimDate[YearMonthSort] ), FactSales ), "@v", [Return Rate %] )
VAR _n = COUNTROWS ( _t )
VAR _mn = MINX ( _t, [@v] )
VAR _mx = MAXX ( _t, [@v] )
VAR _rg = IF ( _mx = _mn, 1, _mx - _mn )
VAR _p = ADDCOLUMNS ( _t, "@x", 22 + DIVIDE ( RANKX ( _t, DimDate[YearMonthSort], , ASC, DENSE ) - 1, MAX ( _n - 1, 1 ) ) * 316, "@y", 166 - DIVIDE ( [@v] - _mn, _rg ) * 44 )
VAR _line = CONCATENATEX ( _p, FORMAT ( [@x], "0" ) & "," & FORMAT ( [@y], "0" ), " ", [@x], ASC )
VAR _lx = MAXX ( _p, [@x] )
VAR _ly = MAXX ( FILTER ( _p, [@x] = _lx ), [@y] )
VAR _val = SUBSTITUTE ( FORMAT ( _v, "0.0%" ), "%", "%25" )
VAR _sub = SUBSTITUTE ( "Refunds " & FORMAT ( [Refunds], "€#,0" ), "%", "%25" )
VAR _sc = "%235B7290"
VAR _ac = "%237B5CD6"
RETURN
IF ( ISBLANK ( _v ), BLANK (),
"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='360' height='180' viewBox='0 0 360 180'>"
& "<rect x='0.5' y='0.5' width='359' height='179' rx='14' fill='%23FFFFFF' stroke='%23CFE0F1'/>"
& "<rect x='0' y='18' width='5' height='44' rx='2' fill='" & _ac & "'><animate attributeName='height' values='0;44' dur='0.6s' fill='freeze'/></rect>"
& "<text x='22' y='36' font-family='Segoe UI' font-size='15' fill='%235B7290'>Return rate</text>"
& "<text x='22' y='82' font-family='Segoe UI Semibold' font-size='36' fill='%230B2545'>" & _val & "<animate attributeName='opacity' values='0;1' dur='0.6s' fill='freeze'/><animateTransform attributeName='transform' type='translate' values='0 14;0 0' dur='0.6s' fill='freeze'/></text>"
& "<text x='22' y='108' font-family='Segoe UI' font-size='13' fill='" & _sc & "'>" & _sub & "<animate attributeName='opacity' values='0;0;1' keyTimes='0;0.45;1' dur='1s' fill='freeze'/></text>"
& "<polygon points='22,172 " & _line & " " & FORMAT ( _lx, "0" ) & ",172' fill='" & _ac & "' fill-opacity='0.16'><animate attributeName='fill-opacity' values='0;0;0.16' keyTimes='0;0.6;1' dur='1.6s' fill='freeze'/></polygon>"
& "<polyline points='" & _line & "' fill='none' stroke='" & _ac & "' stroke-width='2.5' stroke-linejoin='round' stroke-linecap='round' pathLength='1' stroke-dasharray='1'><animate attributeName='stroke-dashoffset' values='1;1;0' keyTimes='0;0.15;1' dur='1.5s' fill='freeze'/></polyline>"
& "<circle cx='" & FORMAT ( _lx, "0" ) & "' cy='" & FORMAT ( _ly, "0" ) & "' r='4.5' fill='" & _ac & "'><animate attributeName='r' values='0;0;6.5;4.5' keyTimes='0;0.75;0.9;1' dur='1.8s' fill='freeze'/></circle>"
& "<text x='338' y='36' text-anchor='end' font-family='Segoe UI' font-size='11' fill='%235B7290'>monthly trend</text>"
& "</svg>" )
```

### SVG KPI Campaign Spend

SVG KPI tile: allocated campaign spend with share of sales and monthly sparkline.

```dax
VAR _v = [Campaign Spend]
VAR _t = ADDCOLUMNS ( CALCULATETABLE ( VALUES ( DimDate[YearMonthSort] ), FactSales ), "@v", [Campaign Spend] )
VAR _n = COUNTROWS ( _t )
VAR _mn = MINX ( _t, [@v] )
VAR _mx = MAXX ( _t, [@v] )
VAR _rg = IF ( _mx = _mn, 1, _mx - _mn )
VAR _p = ADDCOLUMNS ( _t, "@x", 22 + DIVIDE ( RANKX ( _t, DimDate[YearMonthSort], , ASC, DENSE ) - 1, MAX ( _n - 1, 1 ) ) * 316, "@y", 166 - DIVIDE ( [@v] - _mn, _rg ) * 44 )
VAR _line = CONCATENATEX ( _p, FORMAT ( [@x], "0" ) & "," & FORMAT ( [@y], "0" ), " ", [@x], ASC )
VAR _lx = MAXX ( _p, [@x] )
VAR _ly = MAXX ( FILTER ( _p, [@x] = _lx ), [@y] )
VAR _val = SUBSTITUTE ( FORMAT ( _v, "€#,0" ), "%", "%25" )
VAR _sub = SUBSTITUTE ( FORMAT ( [Campaign Spend % of Net Sales], "0.0%" ) & " of net sales", "%", "%25" )
VAR _sc = "%235B7290"
VAR _ac = "%238AA4BF"
RETURN
IF ( ISBLANK ( _v ), BLANK (),
"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='360' height='180' viewBox='0 0 360 180'>"
& "<rect x='0.5' y='0.5' width='359' height='179' rx='14' fill='%23FFFFFF' stroke='%23CFE0F1'/>"
& "<rect x='0' y='18' width='5' height='44' rx='2' fill='" & _ac & "'><animate attributeName='height' values='0;44' dur='0.6s' fill='freeze'/></rect>"
& "<text x='22' y='36' font-family='Segoe UI' font-size='15' fill='%235B7290'>Campaign spend</text>"
& "<text x='22' y='82' font-family='Segoe UI Semibold' font-size='36' fill='%230B2545'>" & _val & "<animate attributeName='opacity' values='0;1' dur='0.6s' fill='freeze'/><animateTransform attributeName='transform' type='translate' values='0 14;0 0' dur='0.6s' fill='freeze'/></text>"
& "<text x='22' y='108' font-family='Segoe UI' font-size='13' fill='" & _sc & "'>" & _sub & "<animate attributeName='opacity' values='0;0;1' keyTimes='0;0.45;1' dur='1s' fill='freeze'/></text>"
& "<polygon points='22,172 " & _line & " " & FORMAT ( _lx, "0" ) & ",172' fill='" & _ac & "' fill-opacity='0.16'><animate attributeName='fill-opacity' values='0;0;0.16' keyTimes='0;0.6;1' dur='1.6s' fill='freeze'/></polygon>"
& "<polyline points='" & _line & "' fill='none' stroke='" & _ac & "' stroke-width='2.5' stroke-linejoin='round' stroke-linecap='round' pathLength='1' stroke-dasharray='1'><animate attributeName='stroke-dashoffset' values='1;1;0' keyTimes='0;0.15;1' dur='1.5s' fill='freeze'/></polyline>"
& "<circle cx='" & FORMAT ( _lx, "0" ) & "' cy='" & FORMAT ( _ly, "0" ) & "' r='4.5' fill='" & _ac & "'><animate attributeName='r' values='0;0;6.5;4.5' keyTimes='0;0.75;0.9;1' dur='1.8s' fill='freeze'/></circle>"
& "<text x='338' y='36' text-anchor='end' font-family='Segoe UI' font-size='11' fill='%235B7290'>monthly trend</text>"
& "</svg>" )
```

### SVG KPI Sales per Day

SVG KPI tile: daily net sales vs regular trading with monthly sparkline.

```dax
VAR _v = [Net Sales per Day]
VAR _t = ADDCOLUMNS ( CALCULATETABLE ( VALUES ( DimDate[YearMonthSort] ), FactSales ), "@v", [Net Sales per Day] )
VAR _n = COUNTROWS ( _t )
VAR _mn = MINX ( _t, [@v] )
VAR _mx = MAXX ( _t, [@v] )
VAR _rg = IF ( _mx = _mn, 1, _mx - _mn )
VAR _p = ADDCOLUMNS ( _t, "@x", 22 + DIVIDE ( RANKX ( _t, DimDate[YearMonthSort], , ASC, DENSE ) - 1, MAX ( _n - 1, 1 ) ) * 316, "@y", 166 - DIVIDE ( [@v] - _mn, _rg ) * 44 )
VAR _line = CONCATENATEX ( _p, FORMAT ( [@x], "0" ) & "," & FORMAT ( [@y], "0" ), " ", [@x], ASC )
VAR _lx = MAXX ( _p, [@x] )
VAR _ly = MAXX ( FILTER ( _p, [@x] = _lx ), [@y] )
VAR _val = SUBSTITUTE ( FORMAT ( _v, "€#,0" ), "%", "%25" )
VAR _sub = SUBSTITUTE ( FORMAT ( [Daily Sales vs Regular Trading], "+0%;-0%;0%" ) & " vs a regular trading day", "%", "%25" )
VAR _sc = "%235B7290"
VAR _ac = "%234A9EE0"
RETURN
IF ( ISBLANK ( _v ), BLANK (),
"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='360' height='180' viewBox='0 0 360 180'>"
& "<rect x='0.5' y='0.5' width='359' height='179' rx='14' fill='%23FFFFFF' stroke='%23CFE0F1'/>"
& "<rect x='0' y='18' width='5' height='44' rx='2' fill='" & _ac & "'><animate attributeName='height' values='0;44' dur='0.6s' fill='freeze'/></rect>"
& "<text x='22' y='36' font-family='Segoe UI' font-size='15' fill='%235B7290'>Net sales per trading day</text>"
& "<text x='22' y='82' font-family='Segoe UI Semibold' font-size='36' fill='%230B2545'>" & _val & "<animate attributeName='opacity' values='0;1' dur='0.6s' fill='freeze'/><animateTransform attributeName='transform' type='translate' values='0 14;0 0' dur='0.6s' fill='freeze'/></text>"
& "<text x='22' y='108' font-family='Segoe UI' font-size='13' fill='" & _sc & "'>" & _sub & "<animate attributeName='opacity' values='0;0;1' keyTimes='0;0.45;1' dur='1s' fill='freeze'/></text>"
& "<polygon points='22,172 " & _line & " " & FORMAT ( _lx, "0" ) & ",172' fill='" & _ac & "' fill-opacity='0.16'><animate attributeName='fill-opacity' values='0;0;0.16' keyTimes='0;0.6;1' dur='1.6s' fill='freeze'/></polygon>"
& "<polyline points='" & _line & "' fill='none' stroke='" & _ac & "' stroke-width='2.5' stroke-linejoin='round' stroke-linecap='round' pathLength='1' stroke-dasharray='1'><animate attributeName='stroke-dashoffset' values='1;1;0' keyTimes='0;0.15;1' dur='1.5s' fill='freeze'/></polyline>"
& "<circle cx='" & FORMAT ( _lx, "0" ) & "' cy='" & FORMAT ( _ly, "0" ) & "' r='4.5' fill='" & _ac & "'><animate attributeName='r' values='0;0;6.5;4.5' keyTimes='0;0.75;0.9;1' dur='1.8s' fill='freeze'/></circle>"
& "<text x='338' y='36' text-anchor='end' font-family='Segoe UI' font-size='11' fill='%235B7290'>monthly trend</text>"
& "</svg>" )
```

### SVG KPI Profit per Day

SVG KPI tile: daily contribution with margin gap to regular trading.

```dax
VAR _v = [Contribution Profit per Day]
VAR _t = ADDCOLUMNS ( CALCULATETABLE ( VALUES ( DimDate[YearMonthSort] ), FactSales ), "@v", [Contribution Profit per Day] )
VAR _n = COUNTROWS ( _t )
VAR _mn = MINX ( _t, [@v] )
VAR _mx = MAXX ( _t, [@v] )
VAR _rg = IF ( _mx = _mn, 1, _mx - _mn )
VAR _p = ADDCOLUMNS ( _t, "@x", 22 + DIVIDE ( RANKX ( _t, DimDate[YearMonthSort], , ASC, DENSE ) - 1, MAX ( _n - 1, 1 ) ) * 316, "@y", 166 - DIVIDE ( [@v] - _mn, _rg ) * 44 )
VAR _line = CONCATENATEX ( _p, FORMAT ( [@x], "0" ) & "," & FORMAT ( [@y], "0" ), " ", [@x], ASC )
VAR _lx = MAXX ( _p, [@x] )
VAR _ly = MAXX ( FILTER ( _p, [@x] = _lx ), [@y] )
VAR _val = SUBSTITUTE ( FORMAT ( _v, "€#,0;-€#,0" ), "%", "%25" )
VAR _gap = [Margin Gap vs Regular Trading (pp)]
VAR _sub = SUBSTITUTE ( "Margin gap " & FORMAT ( _gap, "+0.0;-0.0;0.0" ) & " pp vs regular", "%", "%25" )
VAR _sc = IF ( _gap < 0, "%23D93B3B", "%232E86DE" )
VAR _ac = "%232E86DE"
RETURN
IF ( ISBLANK ( _v ), BLANK (),
"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='360' height='180' viewBox='0 0 360 180'>"
& "<rect x='0.5' y='0.5' width='359' height='179' rx='14' fill='%23FFFFFF' stroke='%23CFE0F1'/>"
& "<rect x='0' y='18' width='5' height='44' rx='2' fill='" & _ac & "'><animate attributeName='height' values='0;44' dur='0.6s' fill='freeze'/></rect>"
& "<text x='22' y='36' font-family='Segoe UI' font-size='15' fill='%235B7290'>Contribution per trading day</text>"
& "<text x='22' y='82' font-family='Segoe UI Semibold' font-size='36' fill='%230B2545'>" & _val & "<animate attributeName='opacity' values='0;1' dur='0.6s' fill='freeze'/><animateTransform attributeName='transform' type='translate' values='0 14;0 0' dur='0.6s' fill='freeze'/></text>"
& "<text x='22' y='108' font-family='Segoe UI' font-size='13' fill='" & _sc & "'>" & _sub & "<animate attributeName='opacity' values='0;0;1' keyTimes='0;0.45;1' dur='1s' fill='freeze'/></text>"
& "<polygon points='22,172 " & _line & " " & FORMAT ( _lx, "0" ) & ",172' fill='" & _ac & "' fill-opacity='0.16'><animate attributeName='fill-opacity' values='0;0;0.16' keyTimes='0;0.6;1' dur='1.6s' fill='freeze'/></polygon>"
& "<polyline points='" & _line & "' fill='none' stroke='" & _ac & "' stroke-width='2.5' stroke-linejoin='round' stroke-linecap='round' pathLength='1' stroke-dasharray='1'><animate attributeName='stroke-dashoffset' values='1;1;0' keyTimes='0;0.15;1' dur='1.5s' fill='freeze'/></polyline>"
& "<circle cx='" & FORMAT ( _lx, "0" ) & "' cy='" & FORMAT ( _ly, "0" ) & "' r='4.5' fill='" & _ac & "'><animate attributeName='r' values='0;0;6.5;4.5' keyTimes='0;0.75;0.9;1' dur='1.8s' fill='freeze'/></circle>"
& "<text x='338' y='36' text-anchor='end' font-family='Segoe UI' font-size='11' fill='%235B7290'>monthly trend</text>"
& "</svg>" )
```

### SVG KPI Loss Lines

SVG KPI tile: share of loss-making lines with their net sales.

```dax
VAR _v = [Loss-Making Lines %]
VAR _t = ADDCOLUMNS ( CALCULATETABLE ( VALUES ( DimDate[YearMonthSort] ), FactSales ), "@v", [Loss-Making Lines %] )
VAR _n = COUNTROWS ( _t )
VAR _mn = MINX ( _t, [@v] )
VAR _mx = MAXX ( _t, [@v] )
VAR _rg = IF ( _mx = _mn, 1, _mx - _mn )
VAR _p = ADDCOLUMNS ( _t, "@x", 22 + DIVIDE ( RANKX ( _t, DimDate[YearMonthSort], , ASC, DENSE ) - 1, MAX ( _n - 1, 1 ) ) * 316, "@y", 166 - DIVIDE ( [@v] - _mn, _rg ) * 44 )
VAR _line = CONCATENATEX ( _p, FORMAT ( [@x], "0" ) & "," & FORMAT ( [@y], "0" ), " ", [@x], ASC )
VAR _lx = MAXX ( _p, [@x] )
VAR _ly = MAXX ( FILTER ( _p, [@x] = _lx ), [@y] )
VAR _val = SUBSTITUTE ( FORMAT ( _v, "0.0%" ), "%", "%25" )
VAR _sub = SUBSTITUTE ( FORMAT ( [Net Sales on Loss-Making Lines], "€#,0" ) & " of sales lose money", "%", "%25" )
VAR _sc = "%23D93B3B"
VAR _ac = "%23D93B3B"
RETURN
IF ( ISBLANK ( _v ), BLANK (),
"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='360' height='180' viewBox='0 0 360 180'>"
& "<rect x='0.5' y='0.5' width='359' height='179' rx='14' fill='%23FFFFFF' stroke='%23CFE0F1'/>"
& "<rect x='0' y='18' width='5' height='44' rx='2' fill='" & _ac & "'><animate attributeName='height' values='0;44' dur='0.6s' fill='freeze'/></rect>"
& "<text x='22' y='36' font-family='Segoe UI' font-size='15' fill='%235B7290'>Sales lines at a loss</text>"
& "<text x='22' y='82' font-family='Segoe UI Semibold' font-size='36' fill='%230B2545'>" & _val & "<animate attributeName='opacity' values='0;1' dur='0.6s' fill='freeze'/><animateTransform attributeName='transform' type='translate' values='0 14;0 0' dur='0.6s' fill='freeze'/></text>"
& "<text x='22' y='108' font-family='Segoe UI' font-size='13' fill='" & _sc & "'>" & _sub & "<animate attributeName='opacity' values='0;0;1' keyTimes='0;0.45;1' dur='1s' fill='freeze'/></text>"
& "<polygon points='22,172 " & _line & " " & FORMAT ( _lx, "0" ) & ",172' fill='" & _ac & "' fill-opacity='0.16'><animate attributeName='fill-opacity' values='0;0;0.16' keyTimes='0;0.6;1' dur='1.6s' fill='freeze'/></polygon>"
& "<polyline points='" & _line & "' fill='none' stroke='" & _ac & "' stroke-width='2.5' stroke-linejoin='round' stroke-linecap='round' pathLength='1' stroke-dasharray='1'><animate attributeName='stroke-dashoffset' values='1;1;0' keyTimes='0;0.15;1' dur='1.5s' fill='freeze'/></polyline>"
& "<circle cx='" & FORMAT ( _lx, "0" ) & "' cy='" & FORMAT ( _ly, "0" ) & "' r='4.5' fill='" & _ac & "'><animate attributeName='r' values='0;0;6.5;4.5' keyTimes='0;0.75;0.9;1' dur='1.8s' fill='freeze'/></circle>"
& "<text x='338' y='36' text-anchor='end' font-family='Segoe UI' font-size='11' fill='%235B7290'>monthly trend</text>"
& "</svg>" )
```

### SVG KPI Gross Margin

SVG KPI tile: gross margin with net COGS share.

```dax
VAR _v = [Gross Margin %]
VAR _t = ADDCOLUMNS ( CALCULATETABLE ( VALUES ( DimDate[YearMonthSort] ), FactSales ), "@v", [Gross Margin %] )
VAR _n = COUNTROWS ( _t )
VAR _mn = MINX ( _t, [@v] )
VAR _mx = MAXX ( _t, [@v] )
VAR _rg = IF ( _mx = _mn, 1, _mx - _mn )
VAR _p = ADDCOLUMNS ( _t, "@x", 22 + DIVIDE ( RANKX ( _t, DimDate[YearMonthSort], , ASC, DENSE ) - 1, MAX ( _n - 1, 1 ) ) * 316, "@y", 166 - DIVIDE ( [@v] - _mn, _rg ) * 44 )
VAR _line = CONCATENATEX ( _p, FORMAT ( [@x], "0" ) & "," & FORMAT ( [@y], "0" ), " ", [@x], ASC )
VAR _lx = MAXX ( _p, [@x] )
VAR _ly = MAXX ( FILTER ( _p, [@x] = _lx ), [@y] )
VAR _val = SUBSTITUTE ( FORMAT ( _v, "0.0%" ), "%", "%25" )
VAR _sub = SUBSTITUTE ( "Net COGS " & FORMAT ( [Net COGS % of Net Sales], "0.0%" ) & " of net sales", "%", "%25" )
VAR _sc = "%235B7290"
VAR _ac = "%234A9EE0"
RETURN
IF ( ISBLANK ( _v ), BLANK (),
"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='360' height='180' viewBox='0 0 360 180'>"
& "<rect x='0.5' y='0.5' width='359' height='179' rx='14' fill='%23FFFFFF' stroke='%23CFE0F1'/>"
& "<rect x='0' y='18' width='5' height='44' rx='2' fill='" & _ac & "'><animate attributeName='height' values='0;44' dur='0.6s' fill='freeze'/></rect>"
& "<text x='22' y='36' font-family='Segoe UI' font-size='15' fill='%235B7290'>Gross margin</text>"
& "<text x='22' y='82' font-family='Segoe UI Semibold' font-size='36' fill='%230B2545'>" & _val & "<animate attributeName='opacity' values='0;1' dur='0.6s' fill='freeze'/><animateTransform attributeName='transform' type='translate' values='0 14;0 0' dur='0.6s' fill='freeze'/></text>"
& "<text x='22' y='108' font-family='Segoe UI' font-size='13' fill='" & _sc & "'>" & _sub & "<animate attributeName='opacity' values='0;0;1' keyTimes='0;0.45;1' dur='1s' fill='freeze'/></text>"
& "<polygon points='22,172 " & _line & " " & FORMAT ( _lx, "0" ) & ",172' fill='" & _ac & "' fill-opacity='0.16'><animate attributeName='fill-opacity' values='0;0;0.16' keyTimes='0;0.6;1' dur='1.6s' fill='freeze'/></polygon>"
& "<polyline points='" & _line & "' fill='none' stroke='" & _ac & "' stroke-width='2.5' stroke-linejoin='round' stroke-linecap='round' pathLength='1' stroke-dasharray='1'><animate attributeName='stroke-dashoffset' values='1;1;0' keyTimes='0;0.15;1' dur='1.5s' fill='freeze'/></polyline>"
& "<circle cx='" & FORMAT ( _lx, "0" ) & "' cy='" & FORMAT ( _ly, "0" ) & "' r='4.5' fill='" & _ac & "'><animate attributeName='r' values='0;0;6.5;4.5' keyTimes='0;0.75;0.9;1' dur='1.8s' fill='freeze'/></circle>"
& "<text x='338' y='36' text-anchor='end' font-family='Segoe UI' font-size='11' fill='%235B7290'>monthly trend</text>"
& "</svg>" )
```

### SVG KPI Order Value

SVG KPI tile: average order value with order count.

```dax
VAR _v = [Average Order Value]
VAR _t = ADDCOLUMNS ( CALCULATETABLE ( VALUES ( DimDate[YearMonthSort] ), FactSales ), "@v", [Average Order Value] )
VAR _n = COUNTROWS ( _t )
VAR _mn = MINX ( _t, [@v] )
VAR _mx = MAXX ( _t, [@v] )
VAR _rg = IF ( _mx = _mn, 1, _mx - _mn )
VAR _p = ADDCOLUMNS ( _t, "@x", 22 + DIVIDE ( RANKX ( _t, DimDate[YearMonthSort], , ASC, DENSE ) - 1, MAX ( _n - 1, 1 ) ) * 316, "@y", 166 - DIVIDE ( [@v] - _mn, _rg ) * 44 )
VAR _line = CONCATENATEX ( _p, FORMAT ( [@x], "0" ) & "," & FORMAT ( [@y], "0" ), " ", [@x], ASC )
VAR _lx = MAXX ( _p, [@x] )
VAR _ly = MAXX ( FILTER ( _p, [@x] = _lx ), [@y] )
VAR _val = SUBSTITUTE ( FORMAT ( _v, "€#,0.00" ), "%", "%25" )
VAR _sub = SUBSTITUTE ( FORMAT ( [Orders], "#,0" ) & " orders", "%", "%25" )
VAR _sc = "%235B7290"
VAR _ac = "%234A9EE0"
RETURN
IF ( ISBLANK ( _v ), BLANK (),
"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='360' height='180' viewBox='0 0 360 180'>"
& "<rect x='0.5' y='0.5' width='359' height='179' rx='14' fill='%23FFFFFF' stroke='%23CFE0F1'/>"
& "<rect x='0' y='18' width='5' height='44' rx='2' fill='" & _ac & "'><animate attributeName='height' values='0;44' dur='0.6s' fill='freeze'/></rect>"
& "<text x='22' y='36' font-family='Segoe UI' font-size='15' fill='%235B7290'>Average order value</text>"
& "<text x='22' y='82' font-family='Segoe UI Semibold' font-size='36' fill='%230B2545'>" & _val & "<animate attributeName='opacity' values='0;1' dur='0.6s' fill='freeze'/><animateTransform attributeName='transform' type='translate' values='0 14;0 0' dur='0.6s' fill='freeze'/></text>"
& "<text x='22' y='108' font-family='Segoe UI' font-size='13' fill='" & _sc & "'>" & _sub & "<animate attributeName='opacity' values='0;0;1' keyTimes='0;0.45;1' dur='1s' fill='freeze'/></text>"
& "<polygon points='22,172 " & _line & " " & FORMAT ( _lx, "0" ) & ",172' fill='" & _ac & "' fill-opacity='0.16'><animate attributeName='fill-opacity' values='0;0;0.16' keyTimes='0;0.6;1' dur='1.6s' fill='freeze'/></polygon>"
& "<polyline points='" & _line & "' fill='none' stroke='" & _ac & "' stroke-width='2.5' stroke-linejoin='round' stroke-linecap='round' pathLength='1' stroke-dasharray='1'><animate attributeName='stroke-dashoffset' values='1;1;0' keyTimes='0;0.15;1' dur='1.5s' fill='freeze'/></polyline>"
& "<circle cx='" & FORMAT ( _lx, "0" ) & "' cy='" & FORMAT ( _ly, "0" ) & "' r='4.5' fill='" & _ac & "'><animate attributeName='r' values='0;0;6.5;4.5' keyTimes='0;0.75;0.9;1' dur='1.8s' fill='freeze'/></circle>"
& "<text x='338' y='36' text-anchor='end' font-family='Segoe UI' font-size='11' fill='%235B7290'>monthly trend</text>"
& "</svg>" )
```

### SVG Margin Bar

SVG diverging bar of contribution margin (green = profit, red = loss), fixed ±50% scale.

```dax
VAR _m = [Contribution Margin %]
VAR _w = MAX ( MIN ( ABS ( _m ), 0.5 ) / 0.5 * 100, 1 )
VAR _c = IF ( _m < [Margin Threshold], "%23D93B3B", "%232E86DE" )
VAR _x = IF ( _m < 0, 130 - _w, 130 )
VAR _tx = IF ( _m < 0, 138, 130 + _w + 8 )
VAR _t = SUBSTITUTE ( FORMAT ( _m, "0.0%;-0.0%" ), "%", "%25" )
VAR _tc = IF ( _m < [Margin Threshold], "%23D93B3B", "%230B2545" )
RETURN
IF ( ISBLANK ( _m ), BLANK (),
"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='300' height='32' viewBox='0 0 300 32'>"
& "<line x1='130' y1='2' x2='130' y2='30' stroke='%23A9C1D9' stroke-width='1.5'/>"
& "<rect x='" & FORMAT ( _x, "0" ) & "' y='8' width='" & FORMAT ( _w, "0" ) & "' height='16' rx='8' fill='" & _c & "'><animate attributeName='width' values='0;" & FORMAT ( _w, "0" ) & "' dur='0.8s' fill='freeze'/><animate attributeName='x' values='130;" & FORMAT ( _x, "0" ) & "' dur='0.8s' fill='freeze'/></rect>"
& "<text x='" & FORMAT ( _tx, "0" ) & "' y='21' font-family='Segoe UI Semibold' font-size='13' fill='" & _tc & "'>" & _t & "<animate attributeName='opacity' values='0;0;1' keyTimes='0;0.6;1' dur='1.1s' fill='freeze'/></text>"
& "</svg>" )
```

### SVG Daily Sales Bar

SVG bar of net sales per trading day, with an amber tick at the regular-trading daily benchmark.

```dax
VAR _v = [Net Sales per Day]
VAR _mx = MAXX ( ALLSELECTED ( DimCampaign[CampaignName] ), [Net Sales per Day] )
VAR _r = [Regular Trading Net Sales per Day]
VAR _w = MAX ( DIVIDE ( _v, _mx ) * 190, 1 )
VAR _rx = 4 + DIVIDE ( _r, _mx ) * 190
VAR _t = FORMAT ( _v, "€#,0" )
RETURN
IF ( ISBLANK ( _v ), BLANK (),
"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='300' height='32' viewBox='0 0 300 32'>"
& "<rect x='4' y='8' width='" & FORMAT ( _w, "0" ) & "' height='16' rx='8' fill='%234A9EE0'><animate attributeName='width' values='0;" & FORMAT ( _w, "0" ) & "' dur='0.8s' fill='freeze'/></rect>"
& "<line x1='" & FORMAT ( _rx, "0" ) & "' y1='3' x2='" & FORMAT ( _rx, "0" ) & "' y2='29' stroke='%23E08A00' stroke-width='3'><animate attributeName='opacity' values='0;0;1' keyTimes='0;0.6;1' dur='1.1s' fill='freeze'/></line>"
& "<text x='" & FORMAT ( 4 + _w + 8, "0" ) & "' y='21' font-family='Segoe UI Semibold' font-size='13' fill='%230B2545'>" & _t & "<animate attributeName='opacity' values='0;0;1' keyTimes='0;0.6;1' dur='1.1s' fill='freeze'/></text>"
& "</svg>" )
```

### SVG Profit Bar

SVG diverging bar of contribution profit per subcategory (red = loss), scaled to the largest subcategory.

```dax
VAR _v = [Contribution Profit]
VAR _mx = MAXX ( ALLSELECTED ( DimProduct[Subcategory] ), ABS ( [Contribution Profit] ) )
VAR _s = DIVIDE ( 150, _mx )
VAR _w = MAX ( MIN ( ABS ( _v ) * _s, IF ( _v < 0, 80, 150 ) ), 1 )
VAR _x = IF ( _v < 0, 90 - _w, 90 )
VAR _tx = IF ( _v < 0, 98, 90 + _w + 8 )
VAR _c = IF ( _v < 0, "%23D93B3B", "%232E86DE" )
VAR _tc = IF ( _v < 0, "%23D93B3B", "%230B2545" )
VAR _t = FORMAT ( _v / 1000, "€#,0.0K;-€#,0.0K" )
RETURN
IF ( ISBLANK ( _v ), BLANK (),
"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='300' height='32' viewBox='0 0 300 32'>"
& "<line x1='90' y1='2' x2='90' y2='30' stroke='%23A9C1D9' stroke-width='1.5'/>"
& "<rect x='" & FORMAT ( _x, "0" ) & "' y='8' width='" & FORMAT ( _w, "0" ) & "' height='16' rx='8' fill='" & _c & "'><animate attributeName='width' values='0;" & FORMAT ( _w, "0" ) & "' dur='0.8s' fill='freeze'/><animate attributeName='x' values='90;" & FORMAT ( _x, "0" ) & "' dur='0.8s' fill='freeze'/></rect>"
& "<text x='" & FORMAT ( _tx, "0" ) & "' y='21' font-family='Segoe UI Semibold' font-size='13' fill='" & _tc & "'>" & _t & "<animate attributeName='opacity' values='0;0;1' keyTimes='0;0.6;1' dur='1.1s' fill='freeze'/></text>"
& "</svg>" )
```

### SVG Tooltip Card

SVG card used on the hover tooltip page: sales, contribution, margin, discount and return rate for the hovered item.

```dax
VAR _ns = FORMAT ( [Net Sales], "€#,0" )
VAR _cp = [Contribution Profit]
VAR _cm = [Contribution Margin %]
VAR _w = MAX ( MIN ( ABS ( _cm ), 0.5 ) / 0.5 * 120, 1 )
VAR _c = IF ( _cm < [Margin Threshold], "%23D93B3B", "%232E86DE" )
VAR _x = IF ( _cm < 0, 160 - _w, 160 )
VAR _cmt = SUBSTITUTE ( FORMAT ( _cm, "0.0%;-0.0%" ), "%", "%25" )
VAR _dt = SUBSTITUTE ( FORMAT ( [Weighted Discount %], "0.0%" ), "%", "%25" )
VAR _rt = SUBSTITUTE ( FORMAT ( [Return Rate %], "0.0%" ), "%", "%25" )
VAR _pd = FORMAT ( [Net Sales per Day], "€#,0" )
RETURN
IF ( ISBLANK ( [Net Sales] ), BLANK (),
"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='320' height='240' viewBox='0 0 320 240'>"
& "<rect x='0.5' y='0.5' width='319' height='239' rx='12' fill='%23FFFFFF' stroke='%23CFE0F1'/>"
& "<text x='18' y='30' font-family='Segoe UI Semibold' font-size='14' fill='%235B7290'>PROFIT CHECK</text>"
& "<text x='18' y='62' font-family='Segoe UI' font-size='12' fill='%235B7290'>Net sales</text>"
& "<text x='18' y='86' font-family='Segoe UI Semibold' font-size='22' fill='%230B2545'>" & _ns & "</text>"
& "<text x='170' y='62' font-family='Segoe UI' font-size='12' fill='%235B7290'>Contribution</text>"
& "<text x='170' y='86' font-family='Segoe UI Semibold' font-size='22' fill='" & _c & "'>" & FORMAT ( _cp, "€#,0;-€#,0" ) & "</text>"
& "<text x='18' y='118' font-family='Segoe UI' font-size='12' fill='%235B7290'>Contribution margin</text>"
& "<line x1='160' y1='126' x2='160' y2='150' stroke='%23A9C1D9' stroke-width='1.5'/>"
& "<rect x='" & FORMAT ( _x, "0" ) & "' y='130' width='" & FORMAT ( _w, "0" ) & "' height='16' rx='8' fill='" & _c & "'><animate attributeName='width' values='0;" & FORMAT ( _w, "0" ) & "' dur='0.8s' fill='freeze'/><animate attributeName='x' values='160;" & FORMAT ( _x, "0" ) & "' dur='0.8s' fill='freeze'/></rect>"
& "<text x='18' y='144' font-family='Segoe UI Semibold' font-size='16' fill='%230B2545'>" & _cmt & "</text>"
& "<text x='18' y='184' font-family='Segoe UI' font-size='12' fill='%235B7290'>Discount</text>"
& "<text x='18' y='208' font-family='Segoe UI Semibold' font-size='18' fill='%23E08A00'>" & _dt & "</text>"
& "<text x='118' y='184' font-family='Segoe UI' font-size='12' fill='%235B7290'>Return rate</text>"
& "<text x='118' y='208' font-family='Segoe UI Semibold' font-size='18' fill='%237B5CD6'>" & _rt & "</text>"
& "<text x='218' y='184' font-family='Segoe UI' font-size='12' fill='%235B7290'>Sales / day</text>"
& "<text x='218' y='208' font-family='Segoe UI Semibold' font-size='18' fill='%234A9EE0'>" & _pd & "</text>"
& "</svg>" )
```

### SVG Chart Pulse

Animated SVG line chart: daily net sales by day of the Oct-Jan window, one line per season, campaign periods shaded, peak called out.

```dax
VAR _vW = 1610
VAR _vH = 315
VAR _mL = 64
VAR _mR = 20
VAR _mT = 46
VAR _mB = 34
VAR _PW = _vW - _mL - _mR
VAR _PH = _vH - _mT - _mB
VAR _t = FILTER ( ADDCOLUMNS ( CROSSJOIN ( VALUES ( DimDate[HolidaySeason] ), VALUES ( DimDate[SeasonDay] ) ), "@v", [Net Sales] ), NOT ISBLANK ( [@v] ) )
VAR _mx = MAXX ( _t, [@v] )
VAR _top = IF ( _mx > 0, _mx * 1.15, 1 )
VAR _seasons = SUMMARIZE ( _t, DimDate[HolidaySeason] )
VAR _si = ADDCOLUMNS ( _seasons, "@i", VAR _x = DimDate[HolidaySeason] RETURN COUNTROWS ( FILTER ( _seasons, DimDate[HolidaySeason] <= _x ) ) )
VAR _X1 = 1 / 122 * _PW
VAR _grid = CONCATENATEX ( GENERATESERIES ( 0, 4, 1 ),
    VAR _y = _mT + _PH - [Value] / 4 * _PH
    RETURN "<text x='" & ( _mL - 8 ) & "' y='" & FORMAT ( _y + 4, "0.0" ) & "' text-anchor='end' font-size='11' fill='%235B7290'>" & FORMAT ( _top * [Value] / 4 / 1000, "€#,0" ) & "K</text>", "" )
VAR _band = ( "<rect x='" & FORMAT ( _mL + 54 * _X1, "0" ) & "' y='" & _mT & "' width='" & FORMAT ( 11 * _X1, "0" ) & "' height='" & _PH & "' rx='6' fill='%23EAF3FB'/>"
    & "<rect x='" & FORMAT ( _mL + 70 * _X1, "0" ) & "' y='" & _mT & "' width='" & FORMAT ( 17 * _X1, "0" ) & "' height='" & _PH & "' rx='6' fill='%23EAF3FB'/>"
    & "<rect x='" & FORMAT ( _mL + 92 * _X1, "0" ) & "' y='" & _mT & "' width='" & FORMAT ( 15 * _X1, "0" ) & "' height='" & _PH & "' rx='6' fill='%23EAF3FB'/>"
    & "<text x='" & FORMAT ( _mL + 59.5 * _X1, "0" ) & "' y='" & ( _mT - 8 ) & "' text-anchor='middle' font-size='11' fill='%235B7290'>Black Friday · Cyber Monday</text>"
    & "<text x='" & FORMAT ( _mL + 78.5 * _X1, "0" ) & "' y='" & ( _mT - 8 ) & "' text-anchor='middle' font-size='11' fill='%235B7290'>Christmas</text>"
    & "<text x='" & FORMAT ( _mL + 99.5 * _X1, "0" ) & "' y='" & ( _mT - 8 ) & "' text-anchor='middle' font-size='11' fill='%235B7290'>New Year</text>" )
VAR _months = "<text x='" & FORMAT ( _mL, "0" ) & "' y='" & ( _vH - 10 ) & "' font-size='12' fill='%235B7290'>1 Oct</text>"
    & "<text x='" & FORMAT ( _mL + 31 * _X1, "0" ) & "' y='" & ( _vH - 10 ) & "' font-size='12' fill='%235B7290'>1 Nov</text>"
    & "<text x='" & FORMAT ( _mL + 61 * _X1, "0" ) & "' y='" & ( _vH - 10 ) & "' font-size='12' fill='%235B7290'>1 Dec</text>"
    & "<text x='" & FORMAT ( _mL + 92 * _X1, "0" ) & "' y='" & ( _vH - 10 ) & "' font-size='12' fill='%235B7290'>1 Jan</text>"
    & "<text x='" & ( _vW - _mR ) & "' y='" & ( _vH - 10 ) & "' text-anchor='end' font-size='12' fill='%235B7290'>31 Jan</text>"
VAR _lines = CONCATENATEX ( _si,
    VAR _s = DimDate[HolidaySeason]
    VAR _i = [@i]
    VAR _c = SWITCH ( _i, 1, "%238AA4BF", 2, "%234A9EE0", "%23E08A00" )
    VAR _pts = CONCATENATEX ( FILTER ( _t, DimDate[HolidaySeason] = _s ),
        FORMAT ( _mL + ( DimDate[SeasonDay] - 1 ) * _X1, "0.0" ) & "," & FORMAT ( _mT + _PH - [@v] / _top * _PH, "0.0" ), " ", DimDate[SeasonDay], ASC )
    VAR _del = ( _i - 1 ) * 0.45
    VAR _dur = _del + 2.2
    RETURN "<polyline points='" & _pts & "' fill='none' stroke='" & _c & "' stroke-width='2.2' stroke-linejoin='round' stroke-linecap='round' pathLength='1' stroke-dasharray='1'>"
        & "<animate attributeName='stroke-dashoffset' values='1;1;0' keyTimes='0;" & FORMAT ( _del / _dur, "0.000" ) & ";1' dur='" & FORMAT ( _dur, "0.00" ) & "s' fill='freeze'/></polyline>"
        & "<rect x='" & FORMAT ( _vW - _mR - 300 + ( _i - 1 ) * 100, "0" ) & "' y='10' width='16' height='5' rx='2.5' fill='" & _c & "'/>"
        & "<text x='" & FORMAT ( _vW - _mR - 278 + ( _i - 1 ) * 100, "0" ) & "' y='16' font-size='12' fill='%230B2545'>" & _s & "</text>",
    "", DimDate[HolidaySeason], ASC )
VAR _pk = TOPN ( 1, _t, [@v], DESC )
VAR _pd = MAXX ( _pk, DimDate[SeasonDay] )
VAR _pv = MAXX ( _pk, [@v] )
VAR _ps = MAXX ( _pk, DimDate[HolidaySeason] )
VAR _px = _mL + ( _pd - 1 ) * _X1
VAR _py = _mT + _PH - _pv / _top * _PH
VAR _peak = "<circle cx='" & FORMAT ( _px, "0.0" ) & "' cy='" & FORMAT ( _py, "0.0" ) & "' r='5' fill='%230B2545'><animate attributeName='r' values='0;0;8;5' keyTimes='0;0.8;0.9;1' dur='3.2s' fill='freeze'/></circle>"
    & "<text x='" & FORMAT ( _px + 12, "0" ) & "' y='" & FORMAT ( _py + 4, "0" ) & "' font-size='12' font-weight='600' fill='%230B2545'>Peak " & FORMAT ( _pv / 1000, "€#,0.0" ) & "K · " & _ps & "<animate attributeName='opacity' values='0;0;1' keyTimes='0;" & FORMAT ( 2.6 / ( 3.2 ), "0.000" ) & ";1' dur='" & FORMAT ( 3.2, "0.00" ) & "s' fill='freeze'/>" & "</text>"
RETURN
IF ( ISBLANK ( _mx ), BLANK (),
"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='1610' height='315' viewBox='0 0 1610 315' font-family='Segoe UI'>"
& _band & _grid & _months
& "<line x1='" & _mL & "' y1='" & ( _mT + _PH ) & "' x2='" & ( _vW - _mR ) & "' y2='" & ( _mT + _PH ) & "' stroke='%23A9C1D9' stroke-width='1.5'/>"
& _lines & _peak
& "</svg>" )
```

### SVG Chart Waterfall

Animated SVG waterfall with rounded bars: gross sales through each deduction to contribution profit.

```dax
VAR _vW = 980
VAR _vH = 380
VAR _mL = 58
VAR _mR = 16
VAR _mT = 34
VAR _mB = 48
VAR _PW = _vW - _mL - _mR
VAR _PH = _vH - _mT - _mB
VAR _steps = ADDCOLUMNS ( FILTER ( ALL ( 'Profit Steps' ), 'Profit Steps'[Step] <> "Contribution Profit" ), "@v", [Profit Step Value] )
VAR _rows = ADDCOLUMNS ( _steps, "@start", VAR _o = 'Profit Steps'[Sort] RETURN SUMX ( FILTER ( _steps, 'Profit Steps'[Sort] < _o ), [@v] ) )
VAR _gross = [Gross Sales]
VAR _cp = [Contribution Profit]
VAR _max = IF ( _gross > 0, _gross * 1.08, 1 )
VAR _n = 9
VAR _slot = _PW / _n
VAR _bw = _slot * 0.62
VAR _grid = CONCATENATEX ( GENERATESERIES ( 0, 4, 1 ),
    VAR _y = _mT + _PH - [Value] / 4 * _PH
    RETURN "<text x='" & ( _mL - 8 ) & "' y='" & FORMAT ( _y + 4, "0.0" ) & "' text-anchor='end' font-size='11' fill='%235B7290'>" & FORMAT ( _max * [Value] / 4 / 1000000, "€#,0.0" ) & "M</text>", "" )
VAR _bars = CONCATENATEX ( _rows,
    VAR _i = 'Profit Steps'[Sort]
    VAR _v = [@v]
    VAR _a = [@start]
    VAR _b = _a + _v
    VAR _hiV = MAX ( _a, _b )
    VAR _loV = MIN ( _a, _b )
    VAR _y = _mT + _PH - _hiV / _max * _PH
    VAR _h = MAX ( ( _hiV - _loV ) / _max * _PH, 3 )
    VAR _x = _mL + ( _i - 1 ) * _slot + ( _slot - _bw ) / 2
    VAR _c = IF ( _v < 0, "%23D93B3B", "%234A9EE0" )
    VAR _del = ( _i - 1 ) * 0.14
    VAR _dur = _del + 0.7
    VAR _k = FORMAT ( _del / _dur, "0.000" )
    VAR _yFrom = IF ( _v >= 0, _y + _h, _y )
    VAR _ly = IF ( _v >= 0, _y - 8, _y + _h + 16 )
    VAR _next = _mL + _i * _slot + ( _slot - _bw ) / 2
    VAR _cy = _mT + _PH - _b / _max * _PH
    RETURN "<rect x='" & FORMAT ( _x, "0.0" ) & "' y='" & FORMAT ( _y, "0.0" ) & "' width='" & FORMAT ( _bw, "0.0" ) & "' height='" & FORMAT ( _h, "0.0" ) & "' rx='8' fill='" & _c & "'>"
        & "<animate attributeName='height' values='0;0;" & FORMAT ( _h, "0.0" ) & "' keyTimes='0;" & _k & ";1' dur='" & FORMAT ( _dur, "0.00" ) & "s' fill='freeze'/>"
        & "<animate attributeName='y' values='" & FORMAT ( _yFrom, "0.0" ) & ";" & FORMAT ( _yFrom, "0.0" ) & ";" & FORMAT ( _y, "0.0" ) & "' keyTimes='0;" & _k & ";1' dur='" & FORMAT ( _dur, "0.00" ) & "s' fill='freeze'/></rect>"
        & "<line x1='" & FORMAT ( _x + _bw, "0.0" ) & "' y1='" & FORMAT ( _cy, "0.0" ) & "' x2='" & FORMAT ( _next, "0.0" ) & "' y2='" & FORMAT ( _cy, "0.0" ) & "' stroke='%23A9C1D9' stroke-dasharray='3 3'>" & "<animate attributeName='opacity' values='0;0;1' keyTimes='0;" & FORMAT ( _del + 0.5 / ( _dur + 0.5 ), "0.000" ) & ";1' dur='" & FORMAT ( _dur + 0.5, "0.00" ) & "s' fill='freeze'/>" & "</line>"
        & "<text x='" & FORMAT ( _x + _bw / 2, "0.0" ) & "' y='" & FORMAT ( _ly, "0.0" ) & "' text-anchor='middle' font-size='12' font-weight='600' fill='" & IF ( _v < 0, "%23D93B3B", "%230B2545" ) & "'>" & FORMAT ( _v / 1000, "€#,0K;-€#,0K" ) & "<animate attributeName='opacity' values='0;0;1' keyTimes='0;" & FORMAT ( _del + 0.4 / ( _dur + 0.4 ), "0.000" ) & ";1' dur='" & FORMAT ( _dur + 0.4, "0.00" ) & "s' fill='freeze'/>" & "</text>"
        & "<text x='" & FORMAT ( _x + _bw / 2, "0.0" ) & "' y='" & ( _vH - 22 ) & "' text-anchor='middle' font-size='12' fill='%235B7290'>" & 'Profit Steps'[Step] & "</text>",
    "", 'Profit Steps'[Sort], ASC )
VAR _tx = _mL + 8 * _slot + ( _slot - _bw ) / 2
VAR _ty = _mT + _PH - MAX ( _cp, 0 ) / _max * _PH
VAR _th = MAX ( ABS ( _cp ) / _max * _PH, 3 )
VAR _tc = IF ( _cp < 0, "%23D93B3B", "%231F6FB5" )
VAR _total = "<rect x='" & FORMAT ( _tx, "0.0" ) & "' y='" & FORMAT ( _ty, "0.0" ) & "' width='" & FORMAT ( _bw, "0.0" ) & "' height='" & FORMAT ( _th, "0.0" ) & "' rx='8' fill='" & _tc & "'>"
    & "<animate attributeName='height' values='0;0;" & FORMAT ( _th, "0.0" ) & "' keyTimes='0;0.65;1' dur='1.8s' fill='freeze'/>"
    & "<animate attributeName='y' values='" & FORMAT ( _ty + _th, "0.0" ) & ";" & FORMAT ( _ty + _th, "0.0" ) & ";" & FORMAT ( _ty, "0.0" ) & "' keyTimes='0;0.65;1' dur='1.8s' fill='freeze'/></rect>"
    & "<text x='" & FORMAT ( _tx + _bw / 2, "0.0" ) & "' y='" & FORMAT ( _ty - 8, "0.0" ) & "' text-anchor='middle' font-size='13' font-weight='700' fill='" & _tc & "'>" & FORMAT ( _cp / 1000, "€#,0K;-€#,0K" ) & "<animate attributeName='opacity' values='0;0;1' keyTimes='0;" & FORMAT ( 1.6 / ( 2.1 ), "0.000" ) & ";1' dur='" & FORMAT ( 2.1, "0.00" ) & "s' fill='freeze'/>" & "</text>"
    & "<text x='" & FORMAT ( _tx + _bw / 2, "0.0" ) & "' y='" & ( _vH - 22 ) & "' text-anchor='middle' font-size='12' font-weight='600' fill='%230B2545'>Contribution</text>"
    & "<text x='" & FORMAT ( _tx + _bw / 2, "0.0" ) & "' y='" & ( _vH - 7 ) & "' text-anchor='middle' font-size='12' font-weight='600' fill='%230B2545'>profit</text>"
RETURN
IF ( ISBLANK ( _gross ), BLANK (),
"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='980' height='380' viewBox='0 0 980 380' font-family='Segoe UI'>"
& _grid
& "<line x1='" & _mL & "' y1='" & ( _mT + _PH ) & "' x2='" & ( _vW - _mR ) & "' y2='" & ( _mT + _PH ) & "' stroke='%23A9C1D9' stroke-width='1.5'/>"
& _bars & _total
& "</svg>" )
```

### SVG Chart Spend Effect

Animated SVG column chart with rounded bars: contribution before (ghost) and after (solid; red = loss) campaign spend by campaign type.

```dax
VAR _vW = 524
VAR _vH = 340
VAR _mL = 8
VAR _mR = 8
VAR _mT = 30
VAR _mB = 40
VAR _PW = _vW - _mL - _mR
VAR _PH = _vH - _mT - _mB
VAR _t = FILTER ( ADDCOLUMNS ( VALUES ( DimCampaign[CampaignType] ),
    "@o", CALCULATE ( MIN ( DimCampaign[Campaign Type Order] ) ),
    "@a", [Contribution Profit],
    "@b", [Contribution Before Campaign Spend] ), NOT ISBLANK ( [@a] ) )
VAR _hi = MAX ( MAXX ( _t, MAX ( [@a], [@b] ) ), 0 )
VAR _lo = MIN ( MINX ( _t, MIN ( [@a], [@b] ) ), 0 )
VAR _rng = IF ( _hi - _lo = 0, 1, ( _hi - _lo ) * 1.12 )
VAR _top = _hi + ( _rng / 1.12 ) * 0.08
VAR _n = COUNTROWS ( _t )
VAR _slot = _PW / MAX ( _n, 1 )
VAR _bw = MIN ( _slot * 0.3, 40 )
VAR _y0 = _mT + ( _top - 0 ) / _rng * _PH
VAR _bars = CONCATENATEX ( _t,
    VAR _o = [@o]
    VAR _i = COUNTROWS ( FILTER ( _t, [@o] <= _o ) )
    VAR _cx = _mL + ( _i - 0.5 ) * _slot
    VAR _a = [@a]
    VAR _b = [@b]
    VAR _ya = _mT + ( _top - MAX ( _a, 0 ) ) / _rng * _PH
    VAR _ha = MAX ( ABS ( _a ) / _rng * _PH, 3 )
    VAR _yb = _mT + ( _top - MAX ( _b, 0 ) ) / _rng * _PH
    VAR _hb = MAX ( ABS ( _b ) / _rng * _PH, 3 )
    VAR _c = IF ( _a < 0, "%23D93B3B", "%231F6FB5" )
    VAR _del = ( _i - 1 ) * 0.15
    VAR _dur = _del + 0.8
    VAR _k = FORMAT ( _del / _dur, "0.000" )
    VAR _yaFrom = IF ( _a >= 0, _ya + _ha, _ya )
    VAR _ybFrom = IF ( _b >= 0, _yb + _hb, _yb )
    VAR _lab = IF ( _a >= 0, _ya - 7, _ya + _ha + 15 )
    RETURN "<rect x='" & FORMAT ( _cx - _bw - 2, "0.0" ) & "' y='" & FORMAT ( _yb, "0.0" ) & "' width='" & FORMAT ( _bw, "0.0" ) & "' height='" & FORMAT ( _hb, "0.0" ) & "' rx='8' fill='%23BFD9F2'>"
        & "<animate attributeName='height' values='0;0;" & FORMAT ( _hb, "0.0" ) & "' keyTimes='0;" & _k & ";1' dur='" & FORMAT ( _dur, "0.00" ) & "s' fill='freeze'/>"
        & "<animate attributeName='y' values='" & FORMAT ( _ybFrom, "0.0" ) & ";" & FORMAT ( _ybFrom, "0.0" ) & ";" & FORMAT ( _yb, "0.0" ) & "' keyTimes='0;" & _k & ";1' dur='" & FORMAT ( _dur, "0.00" ) & "s' fill='freeze'/></rect>"
        & "<rect x='" & FORMAT ( _cx + 2, "0.0" ) & "' y='" & FORMAT ( _ya, "0.0" ) & "' width='" & FORMAT ( _bw, "0.0" ) & "' height='" & FORMAT ( _ha, "0.0" ) & "' rx='8' fill='" & _c & "'>"
        & "<animate attributeName='height' values='0;0;" & FORMAT ( _ha, "0.0" ) & "' keyTimes='0;" & FORMAT ( ( _del + 0.2 ) / ( _dur + 0.2 ), "0.000" ) & ";1' dur='" & FORMAT ( _dur + 0.2, "0.00" ) & "s' fill='freeze'/>"
        & "<animate attributeName='y' values='" & FORMAT ( _yaFrom, "0.0" ) & ";" & FORMAT ( _yaFrom, "0.0" ) & ";" & FORMAT ( _ya, "0.0" ) & "' keyTimes='0;" & FORMAT ( ( _del + 0.2 ) / ( _dur + 0.2 ), "0.000" ) & ";1' dur='" & FORMAT ( _dur + 0.2, "0.00" ) & "s' fill='freeze'/></rect>"
        & "<text x='" & FORMAT ( _cx + 2 + _bw / 2, "0.0" ) & "' y='" & FORMAT ( _lab, "0.0" ) & "' text-anchor='middle' font-size='12' font-weight='600' fill='" & _c & "'>" & FORMAT ( _a / 1000, "€#,0K;-€#,0K" ) & "<animate attributeName='opacity' values='0;0;1' keyTimes='0;" & FORMAT ( _del + 0.6 / ( _dur + 0.6 ), "0.000" ) & ";1' dur='" & FORMAT ( _dur + 0.6, "0.00" ) & "s' fill='freeze'/>" & "</text>"
        & "<text x='" & FORMAT ( _cx, "0.0" ) & "' y='" & ( _vH - 14 ) & "' text-anchor='middle' font-size='12' fill='%235B7290'>" & DimCampaign[CampaignType] & "</text>",
    "", [@o], ASC )
RETURN
IF ( ISBLANK ( _n ), BLANK (),
"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='524' height='340' viewBox='0 0 524 340' font-family='Segoe UI'>"
& "<rect x='" & ( _vW - 250 ) & "' y='6' width='14' height='10' rx='4' fill='%23BFD9F2'/><text x='" & ( _vW - 230 ) & "' y='15' font-size='11' fill='%235B7290'>before spend</text>"
& "<rect x='" & ( _vW - 140 ) & "' y='6' width='14' height='10' rx='4' fill='%231F6FB5'/><text x='" & ( _vW - 120 ) & "' y='15' font-size='11' fill='%235B7290'>after spend</text>"
& "<line x1='" & _mL & "' y1='" & FORMAT ( _y0, "0.0" ) & "' x2='" & ( _vW - _mR ) & "' y2='" & FORMAT ( _y0, "0.0" ) & "' stroke='%23A9C1D9' stroke-width='1.5'/>"
& _bars
& "</svg>" )
```

### SVG Chart Daily Sales

Animated SVG column chart with rounded bars: net sales per trading day for every campaign; red bars = negative contribution.

```dax
VAR _vW = 1610
VAR _vH = 285
VAR _mL = 56
VAR _mR = 10
VAR _mT = 26
VAR _mB = 46
VAR _PW = _vW - _mL - _mR
VAR _PH = _vH - _mT - _mB
VAR _t = FILTER ( ADDCOLUMNS ( VALUES ( DimCampaign[CampaignName] ),
    "@o", CALCULATE ( MIN ( DimCampaign[CampaignKey] ) ),
    "@v", [Net Sales per Day],
    "@p", [Contribution Profit per Day] ), NOT ISBLANK ( [@v] ) )
VAR _mx = MAXX ( _t, [@v] )
VAR _top = IF ( _mx > 0, _mx * 1.12, 1 )
VAR _n = COUNTROWS ( _t )
VAR _slot = _PW / MAX ( _n, 1 )
VAR _bw = MIN ( _slot * 0.56, 70 )
VAR _grid = CONCATENATEX ( GENERATESERIES ( 0, 4, 1 ),
    VAR _y = _mT + _PH - [Value] / 4 * _PH
    RETURN "<text x='" & ( _mL - 8 ) & "' y='" & FORMAT ( _y + 4, "0.0" ) & "' text-anchor='end' font-size='11' fill='%235B7290'>" & FORMAT ( _top * [Value] / 4 / 1000, "€#,0" ) & "K</text>", "" )
VAR _bars = CONCATENATEX ( _t,
    VAR _o = [@o]
    VAR _i = COUNTROWS ( FILTER ( _t, [@o] <= _o ) )
    VAR _v = [@v]
    VAR _h = MAX ( _v / _top * _PH, 3 )
    VAR _y = _mT + _PH - _h
    VAR _x = _mL + ( _i - 1 ) * _slot + ( _slot - _bw ) / 2
    VAR _c = IF ( [@p] < 0, "%23D93B3B", "%234A9EE0" )
    VAR _del = ( _i - 1 ) * 0.08
    VAR _dur = _del + 0.8
    VAR _k = FORMAT ( _del / _dur, "0.000" )
    VAR _name = DimCampaign[CampaignName]
    VAR _hasYear = LEN ( _name ) > 5 && ISNUMBER ( SEARCH ( "20", RIGHT ( _name, 4 ), 1, BLANK () ) )
    VAR _l1 = IF ( _hasYear, LEFT ( _name, LEN ( _name ) - 5 ), "Regular" )
    VAR _l2 = IF ( _hasYear, RIGHT ( _name, 4 ), "trading" )
    RETURN "<rect x='" & FORMAT ( _x, "0.0" ) & "' y='" & FORMAT ( _y, "0.0" ) & "' width='" & FORMAT ( _bw, "0.0" ) & "' height='" & FORMAT ( _h, "0.0" ) & "' rx='9' fill='" & _c & "'>"
        & "<animate attributeName='height' values='0;0;" & FORMAT ( _h, "0.0" ) & "' keyTimes='0;" & _k & ";1' dur='" & FORMAT ( _dur, "0.00" ) & "s' fill='freeze'/>"
        & "<animate attributeName='y' values='" & FORMAT ( _mT + _PH, "0.0" ) & ";" & FORMAT ( _mT + _PH, "0.0" ) & ";" & FORMAT ( _y, "0.0" ) & "' keyTimes='0;" & _k & ";1' dur='" & FORMAT ( _dur, "0.00" ) & "s' fill='freeze'/></rect>"
        & "<text x='" & FORMAT ( _x + _bw / 2, "0.0" ) & "' y='" & FORMAT ( _y - 7, "0.0" ) & "' text-anchor='middle' font-size='12' font-weight='600' fill='" & IF ( [@p] < 0, "%23D93B3B", "%230B2545" ) & "'>" & FORMAT ( _v / 1000, "€#,0.0" ) & "K" & "<animate attributeName='opacity' values='0;0;1' keyTimes='0;" & FORMAT ( _del + 0.6 / ( _dur + 0.6 ), "0.000" ) & ";1' dur='" & FORMAT ( _dur + 0.6, "0.00" ) & "s' fill='freeze'/>" & "</text>"
        & "<text x='" & FORMAT ( _x + _bw / 2, "0.0" ) & "' y='" & ( _vH - 26 ) & "' text-anchor='middle' font-size='11' fill='%230B2545'>" & _l1 & "</text>"
        & "<text x='" & FORMAT ( _x + _bw / 2, "0.0" ) & "' y='" & ( _vH - 11 ) & "' text-anchor='middle' font-size='11' fill='%235B7290'>" & _l2 & "</text>",
    "", [@o], ASC )
RETURN
IF ( ISBLANK ( _mx ), BLANK (),
"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='1610' height='285' viewBox='0 0 1610 285' font-family='Segoe UI'>"
& _grid
& "<line x1='" & _mL & "' y1='" & ( _mT + _PH ) & "' x2='" & ( _vW - _mR ) & "' y2='" & ( _mT + _PH ) & "' stroke='%23A9C1D9' stroke-width='1.5'/>"
& _bars
& "<rect x='" & ( _vW - 330 ) & "' y='4' width='14' height='10' rx='4' fill='%234A9EE0'/><text x='" & ( _vW - 310 ) & "' y='13' font-size='11' fill='%235B7290'>contribution at or above €0</text>"
& "<rect x='" & ( _vW - 150 ) & "' y='4' width='14' height='10' rx='4' fill='%23D93B3B'/><text x='" & ( _vW - 130 ) & "' y='13' font-size='11' fill='%235B7290'>campaign lost money</text>"
& "</svg>" )
```

