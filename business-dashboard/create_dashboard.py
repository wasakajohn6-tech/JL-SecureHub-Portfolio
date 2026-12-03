import json
from openpyxl import Workbook
from openpyxl.styles import Font, PatternFill, Alignment, Border, Side
from openpyxl.chart import BarChart, LineChart, Reference
from openpyxl.worksheet.table import Table, TableStyleInfo
from openpyxl.formatting.rule import CellIsRule
from openpyxl.utils import get_column_letter
from datetime import date, timedelta
from random import choice, randint, seed

seed(42)

wb = Workbook()
dashboard = wb.active
dashboard.title = "Dashboard"
sales = wb.create_sheet("Sales Data")
monthly = wb.create_sheet("Monthly Summary")
products = wb.create_sheet("Product Analysis")

navy = "14243A"
cyan = "00B8D9"
white = "FFFFFF"
light = "EAF3F8"
green = "D9EAD3"
red = "F4CCCC"

currency_fmt = '"KES " #,##0.00'
header_fill = PatternFill("solid", fgColor=navy)

def style_header(ws, row, start, end):
    for col in range(start, end + 1):
        cell = ws.cell(row, col)
        cell.fill = header_fill
        cell.font = Font(color=white, bold=True)
        cell.alignment = Alignment(horizontal="center")

# ---------------- SALES DATA ----------------

headers = [
    "Date", "Invoice ID", "Product", "Category",
    "Units Sold", "Unit Price (KES)", "Unit Cost (KES)",
    "Revenue (KES)", "Total Cost (KES)", "Profit (KES)"
]

sales.append(headers)

items = [
    ("Dell Laptop", "Electronics", 50000, 35000),
    ("HP Printer", "Electronics", 15000, 10000),
    ("Wireless Mouse", "Accessories", 1200, 650),
    ("Keyboard", "Accessories", 1800, 950),
    ("Monitor", "Electronics", 22000, 15500),
    ("Router", "Networking", 6500, 4200),
]

start_date = date(2026, 1, 1)
records = []

for i in range(1, 61):
    product, category, price, cost = choice(items)
    units = randint(1, 8)
    sale_date = start_date + timedelta(days=randint(0, 329))
    row = i + 1

    sales.append([
        sale_date,
        f"INV-{i:04d}",
        product,
        category,
        units,
        price,
        cost,
        f"=E{row}*F{row}",
        f"=E{row}*G{row}",
        f"=H{row}-I{row}"
    ])

    records.append({
        "date": sale_date.isoformat(),
        "invoice_id": f"INV-{i:04d}",
        "product": product,
        "category": category,
        "units": units,
        "unit_price": price,
        "unit_cost": cost,
        "revenue": units * price,
        "total_cost": units * cost,
        "profit": units * (price - cost)
    })

for cell in sales[1]:
    cell.fill = header_fill
    cell.font = Font(color=white, bold=True)

for row in range(2, 62):
    sales.cell(row, 1).number_format = "dd-mmm-yyyy"
    for col in range(6, 11):
        sales.cell(row, col).number_format = currency_fmt

tab = Table(displayName="SalesTable", ref="A1:J61")
tab.tableStyleInfo = TableStyleInfo(
    name="TableStyleMedium2",
    showRowStripes=True,
    showColumnStripes=False
)
sales.add_table(tab)
sales.freeze_panes = "A2"

# ---------------- MONTHLY SUMMARY ----------------

monthly.append([
    "Month", "Revenue (KES)", "Cost (KES)", "Profit (KES)"
])

for month in range(1, 13):
    row = month + 1
    monthly.cell(row, 1, date(2026, month, 1))
    monthly.cell(row, 1).number_format = "mmm yyyy"
    monthly.cell(
        row, 2,
        f'=SUMIFS(\'Sales Data\'!$H$2:$H$61,'
        f'\'Sales Data\'!$A$2:$A$61,">="&A{row},'
        f'\'Sales Data\'!$A$2:$A$61,"<"&EDATE(A{row},1))'
    )
    monthly.cell(
        row, 3,
        f'=SUMIFS(\'Sales Data\'!$I$2:$I$61,'
        f'\'Sales Data\'!$A$2:$A$61,">="&A{row},'
        f'\'Sales Data\'!$A$2:$A$61,"<"&EDATE(A{row},1))'
    )
    monthly.cell(row, 4, f"=B{row}-C{row}")

style_header(monthly, 1, 1, 4)

for row in range(2, 14):
    for col in range(2, 5):
        monthly.cell(row, col).number_format = currency_fmt

# ---------------- PRODUCT ANALYSIS ----------------

products.append([
    "Product", "Category", "Units Sold",
    "Revenue (KES)", "Profit (KES)"
])

for index, (name, category, price, cost) in enumerate(items, start=2):
    products.cell(index, 1, name)
    products.cell(index, 2, category)
    products.cell(
        index, 3,
        f'=SUMIF(\'Sales Data\'!$C$2:$C$61,A{index},'
        f'\'Sales Data\'!$E$2:$E$61)'
    )
    products.cell(
        index, 4,
        f'=SUMIF(\'Sales Data\'!$C$2:$C$61,A{index},'
        f'\'Sales Data\'!$H$2:$H$61)'
    )
    products.cell(
        index, 5,
        f'=SUMIF(\'Sales Data\'!$C$2:$C$61,A{index},'
        f'\'Sales Data\'!$J$2:$J$61)'
    )

style_header(products, 1, 1, 5)

for row in range(2, 8):
    for col in (4, 5):
        products.cell(row, col).number_format = currency_fmt

# ---------------- MAIN DASHBOARD ----------------

dashboard.merge_cells("A1:H2")
dashboard["A1"] = "JL SECUREHUB | BUSINESS ANALYTICS"
dashboard["A1"].font = Font(size=20, bold=True, color=white)
dashboard["A1"].fill = header_fill
dashboard["A1"].alignment = Alignment(horizontal="center", vertical="center")

dashboard.merge_cells("A3:H3")
dashboard["A3"] = "SALES PERFORMANCE REPORT | 2026"
dashboard["A3"].font = Font(size=11, bold=True, color=cyan)
dashboard["A3"].alignment = Alignment(horizontal="center")

kpis = [
    ("A5:B5", "A6:B7", "TOTAL REVENUE",
     "='Sales Data'!H62", currency_fmt),
    ("C5:D5", "C6:D7", "TOTAL PROFIT",
     "='Sales Data'!J62", currency_fmt),
    ("E5:F5", "E6:F7", "UNITS SOLD",
     "=SUM('Sales Data'!E2:E61)", "#,##0"),
    ("G5:H5", "G6:H7", "TRANSACTIONS",
     "=COUNTA('Sales Data'!B2:B61)", "#,##0"),
]

# Add total formulas in row 62
sales["A62"] = "TOTAL"
sales["H62"] = "=SUM(H2:H61)"
sales["I62"] = "=SUM(I2:I61)"
sales["J62"] = "=SUM(J2:J61)"

for label_range, value_range, label, formula, fmt in kpis:
    dashboard.merge_cells(label_range)
    dashboard.merge_cells(value_range)
    label_cell = dashboard[label_range.split(":")[0]]
    value_cell = dashboard[value_range.split(":")[0]]

    label_cell.value = label
    label_cell.fill = PatternFill("solid", fgColor=navy)
    label_cell.font = Font(color=white, bold=True)
    label_cell.alignment = Alignment(horizontal="center")

    value_cell.value = formula
    value_cell.fill = PatternFill("solid", fgColor=light)
    value_cell.font = Font(size=17, bold=True, color=navy)
    value_cell.alignment = Alignment(horizontal="center", vertical="center")
    value_cell.number_format = fmt

dashboard.merge_cells("A9:H9")
dashboard["A9"] = "MONTHLY SALES AND PROFIT PERFORMANCE"
dashboard["A9"].font = Font(bold=True, color=navy, size=12)

chart = LineChart()
chart.title = "Monthly Revenue and Profit"
chart.y_axis.title = "KES"
chart.x_axis.title = "Month"
chart.height = 9
chart.width = 17

data = Reference(monthly, min_col=2, max_col=4, min_row=1, max_row=13)
categories = Reference(monthly, min_col=1, min_row=2, max_row=13)
chart.add_data(data, titles_from_data=True)
chart.set_categories(categories)
dashboard.add_chart(chart, "A10")

bar = BarChart()
bar.type = "bar"
bar.style = 10
bar.title = "Revenue by Product"
bar.x_axis.title = "KES"
bar.y_axis.title = "Product"
bar.height = 9
bar.width = 17

bar_data = Reference(products, min_col=4, min_row=1, max_row=7)
bar_categories = Reference(products, min_col=1, min_row=2, max_row=7)
bar.add_data(bar_data, titles_from_data=True)
bar.set_categories(bar_categories)
dashboard.add_chart(bar, "J10")

dashboard.merge_cells("A28:H29")
dashboard["A28"] = (
    "JL SecureHub | Cybersecurity & Software Solutions\n"
    "Demonstration dashboard using sample business sales data."
)
dashboard["A28"].alignment = Alignment(horizontal="center", vertical="center", wrap_text=True)
dashboard["A28"].font = Font(italic=True, color=navy)

# ---------------- FORMATTING ----------------

for ws in [sales, monthly, products]:
    for column in ws.columns:
        letter = get_column_letter(column[0].column)
        max_length = max(
            len(str(cell.value or "")) if cell.data_type != "f" else 18
            for cell in column
        )
        ws.column_dimensions[letter].width = min(max(max_length + 3, 14), 25)

for col in range(1, 17):
    dashboard.column_dimensions[get_column_letter(col)].width = 16

dashboard.sheet_view.showGridLines = False
dashboard.freeze_panes = "A5"

sales.conditional_formatting.add(
    "J2:J61",
    CellIsRule(
        operator="lessThan",
        formula=["0"],
        fill=PatternFill("solid", fgColor=red)
    )
)

# Set workbook calculation mode to automatic
try:
    wb.calculation.fullCalcOnLoad = True
    wb.calculation.forceFullCalc = True
    wb.calculation.calcMode = "auto"
except AttributeError:
    pass

filename = "JL_SecureHub_Business_Analytics.xlsx"
wb.save(filename)

with open("sales_data.json", "w", encoding="utf-8") as file:
    json.dump(records, file, indent=2)

print("SUCCESS: Business dashboard workbook created!")
print(f"File: {filename}")
print("Sheets: Dashboard, Sales Data, Monthly Summary, Product Analysis")
print("Sample sales records: 60")
