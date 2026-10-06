# -*- coding: utf-8 -*-
"""
FreshTrack AI - Sample Dataset Generator
Creates comprehensive Excel workbooks with realistic MQ-137 sensor readings
covering all food types, spoilage stages, and HACCP compliance records.
"""

import openpyxl
from openpyxl.styles import (
    Font, PatternFill, Alignment, Border, Side, GradientFill
)
from openpyxl.utils import get_column_letter
from openpyxl.chart import LineChart, Reference, BarChart
from openpyxl.chart.series import DataPoint
import random
import math
import datetime
import os
import sys
import io
sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding='utf-8', errors='replace')

random.seed(42)

# ─────────────────────────────────────────────
# COLOUR PALETTE
# ─────────────────────────────────────────────
C_HEADER_BG   = "1E293B"   # dark slate
C_HEADER_FG   = "F8FAFC"
C_FRESH_BG    = "D1FAE5"   # emerald tint
C_FRESH_FG    = "065F46"
C_WARN_BG     = "FEF3C7"   # amber tint
C_WARN_FG     = "92400E"
C_SPOIL_BG    = "FEE2E2"   # rose tint
C_SPOIL_FG    = "991B1B"
C_ALT_ROW     = "F1F5F9"   # subtle alternate row
C_TITLE_BG    = "0F172A"
C_ACCENT      = "6366F1"   # indigo accent

def hdr_style(ws, cell_ref, text, wrap=False):
    c = ws[cell_ref]
    c.value = text
    c.font  = Font(bold=True, color=C_HEADER_FG, name="Calibri", size=11)
    c.fill  = PatternFill("solid", fgColor=C_HEADER_BG)
    c.alignment = Alignment(horizontal="center", vertical="center", wrap_text=wrap)
    return c

def title_cell(ws, cell_ref, text, size=14):
    c = ws[cell_ref]
    c.value = text
    c.font  = Font(bold=True, color="FFFFFF", name="Calibri", size=size)
    c.fill  = PatternFill("solid", fgColor=C_TITLE_BG)
    c.alignment = Alignment(horizontal="left", vertical="center")
    return c

def verdict_fill(verdict):
    if verdict == "FRESH":
        return PatternFill("solid", fgColor=C_FRESH_BG), Font(color=C_FRESH_FG, bold=True, name="Calibri")
    elif verdict == "CONSUME SOON":
        return PatternFill("solid", fgColor=C_WARN_BG),  Font(color=C_WARN_FG,  bold=True, name="Calibri")
    else:
        return PatternFill("solid", fgColor=C_SPOIL_BG), Font(color=C_SPOIL_FG, bold=True, name="Calibri")

def thin_border():
    s = Side(style="thin", color="CBD5E1")
    return Border(left=s, right=s, top=s, bottom=s)

def set_col_widths(ws, widths: dict):
    for col, w in widths.items():
        ws.column_dimensions[col].width = w

# ─────────────────────────────────────────────
# PHYSICS: MQ-137 Sensor Math
# ─────────────────────────────────────────────
R0      = 32.0   # kΩ clean air baseline
RL      = 47.0   # kΩ load resistor
VREF    = 3.3    # V
ADC_MAX = 4095

def ppm_to_rs(ppm, noise_sd=0.4):
    """MQ-137 power curve: log(ratio) = -0.38*log(ppm) + 0.85"""
    ppm = max(1.0, ppm)
    log_ratio = -0.38 * math.log10(ppm) + 0.85
    ratio = 10 ** log_ratio
    rs    = ratio * R0 * (1 + random.gauss(0, noise_sd / R0))
    return max(1.0, rs)

def rs_to_voltage(rs):
    v = (VREF * RL) / (rs + RL)
    return round(min(VREF, max(0.0, v + random.gauss(0, 0.005))), 4)

def voltage_to_adc(v):
    return int(min(ADC_MAX, max(0, round((v / VREF) * ADC_MAX))))

def classify(ppm, warn, spoil):
    if ppm < warn:    return "FRESH"
    if ppm < spoil:   return "CONSUME SOON"
    return "SPOILED"

def confidence(ppm, warn, spoil):
    if ppm < warn:
        ratio = ppm / warn
        return round(max(82, 99 - ratio * 20) + random.uniform(-1, 1), 1)
    elif ppm < spoil:
        mid = (warn + spoil) / 2
        d   = abs(ppm - mid) / ((spoil - warn) / 2)
        return round(max(78, 88 + d * 10) + random.uniform(-1, 1), 1)
    else:
        over = min(ppm - spoil, 30)
        return round(max(85, 90 + over / 3) + random.uniform(-0.5, 0.5), 1)

# ─────────────────────────────────────────────
# FOOD PROFILES
# ─────────────────────────────────────────────
FOODS = {
    "Chicken / Poultry": {
        "emoji":"🍗", "warn":18, "spoil":35, "baseline":4.2,
        "rate":0.14, "pathogen":"Salmonella / Campylobacter",
        "shelf_fresh":"48–72 h", "shelf_warn":"<12 h (cook >75°C)",
        "volatiles":"Putrescine, Cadaverine, NH₃"
    },
    "Fish & Seafood": {
        "emoji":"🐟", "warn":14, "spoil":28, "baseline":3.6,
        "rate":0.24, "pathogen":"Listeria / Histamine TMA",
        "shelf_fresh":"24–36 h", "shelf_warn":"<6 h (cook immediately)",
        "volatiles":"Trimethylamine (TMA), NH₃, DMA"
    },
    "Beef / Red Meat": {
        "emoji":"🥩", "warn":20, "spoil":42, "baseline":5.1,
        "rate":0.09, "pathogen":"E. coli O157:H7 / Clostridium",
        "shelf_fresh":"72–96 h", "shelf_warn":"<18 h (cook >75°C)",
        "volatiles":"NH₃, H₂S, Cadaverine"
    },
    "Soft Dairy / Cheese": {
        "emoji":"🧀", "warn":22, "spoil":45, "baseline":6.0,
        "rate":0.07, "pathogen":"Listeria / Pseudomonas",
        "shelf_fresh":"5–7 days", "shelf_warn":"<24 h (bake/melt)",
        "volatiles":"NH₃, Butyric Acid, Methyl Amines"
    },
    "Pork / Ham": {
        "emoji":"🥓", "warn":17, "spoil":34, "baseline":4.5,
        "rate":0.12, "pathogen":"Salmonella / Yersinia",
        "shelf_fresh":"48–60 h", "shelf_warn":"<10 h (cook >71°C)",
        "volatiles":"NH₃, Putrescine, Skatole"
    },
    "Leafy Vegetables": {
        "emoji":"🥬", "warn":12, "spoil":22, "baseline":2.8,
        "rate":0.18, "pathogen":"E. coli / Norovirus surface",
        "shelf_fresh":"36–48 h", "shelf_warn":"<8 h (discard or cook)",
        "volatiles":"NH₃, Ethylene, Trimethylamine"
    },
}

OUT_DIR = r"c:\Users\Mahilesh\Desktop\Homescreen\PROJECTS\Food_waste_compliance\datasets"
os.makedirs(OUT_DIR, exist_ok=True)


# ══════════════════════════════════════════════════════════════════════════════
# WORKBOOK 1 — Raw Sensor Time-Series (all food types, 60 readings each)
# ══════════════════════════════════════════════════════════════════════════════
def build_wb1_raw_timeseries():
    wb = openpyxl.Workbook()
    wb.remove(wb.active)   # remove default sheet

    for food_name, fp in FOODS.items():
        safe_title = food_name.replace("/", "-").replace("\\", "-").replace("?","").replace("*","").replace("[","").replace("]","").replace(":","")[:28]
        ws = wb.create_sheet(title=safe_title)

        # ── Title Banner
        ws.merge_cells("A1:L1")
        title_cell(ws, "A1", f"  MQ-137 Raw Sensor Time-Series  |  {food_name}  {fp['emoji']}", size=13)
        ws.row_dimensions[1].height = 28

        ws.merge_cells("A2:L2")
        ws["A2"].value = (
            f"Warn Threshold: {fp['warn']} PPM   |   Spoil Threshold: {fp['spoil']} PPM   |   "
            f"Baseline: {fp['baseline']} PPM   |   Volatiles: {fp['volatiles']}"
        )
        ws["A2"].font      = Font(italic=True, color="64748B", name="Calibri", size=10)
        ws["A2"].alignment = Alignment(horizontal="left", vertical="center")
        ws.row_dimensions[2].height = 18

        # ── Column Headers (row 3)
        headers = [
            "Timestamp", "Elapsed (s)", "NH₃ PPM", "Rs (kΩ)", "Rs/R₀ Ratio",
            "Voltage (V)", "Raw ADC (12-bit)", "ΔPPMrate /min",
            "AI Verdict", "Confidence %", "Pathogen Risk", "Stage Notes"
        ]
        for col, h in enumerate(headers, 1):
            c = ws.cell(row=3, column=col, value=h)
            c.font      = Font(bold=True, color=C_HEADER_FG, name="Calibri", size=10)
            c.fill      = PatternFill("solid", fgColor=C_HEADER_BG)
            c.alignment = Alignment(horizontal="center", vertical="center", wrap_text=True)
            c.border    = thin_border()
        ws.row_dimensions[3].height = 32

        # ── Data Rows (60 readings, ~1 s each)
        base_dt = datetime.datetime(2026, 9, 21, 6, 0, 0)
        ppm = fp["baseline"]
        prev_ppm = ppm

        for i in range(60):
            row   = 4 + i
            elapsed = i + 1
            ts    = base_dt + datetime.timedelta(seconds=elapsed)

            # Sigmoidal degradation + Brownian noise
            target_rate = fp["rate"] * (1.0 + 0.8 * (ppm / fp["spoil"]))
            ppm += target_rate + random.gauss(0, 0.12)
            ppm  = max(fp["baseline"] * 0.8, min(85.0, ppm))

            rs      = ppm_to_rs(ppm)
            ratio   = rs / R0
            voltage = rs_to_voltage(rs)
            adc     = voltage_to_adc(voltage)
            delta   = round((ppm - prev_ppm) * 60, 3)
            verdict = classify(ppm, fp["warn"], fp["spoil"])
            conf    = confidence(ppm, fp["warn"], fp["spoil"])

            if verdict == "FRESH":
                risk_level = "Low"
                note = "Acceptable storage condition"
            elif verdict == "CONSUME SOON":
                risk_level = "Moderate"
                note = "Accelerated amine release; cook immediately"
            else:
                risk_level = "Severe"
                note = "Toxic biogenic amines; condemn batch"

            row_data = [
                ts, elapsed, round(ppm, 2), round(rs, 2),
                round(ratio, 4), voltage, adc, delta,
                verdict, conf, risk_level, note
            ]

            alt_fill = PatternFill("solid", fgColor=C_ALT_ROW) if i % 2 == 1 else None
            vf, vfont = verdict_fill(verdict)

            for col, val in enumerate(row_data, 1):
                c = ws.cell(row=row, column=col, value=val)
                c.border    = thin_border()
                c.font      = Font(name="Calibri", size=10)
                c.alignment = Alignment(horizontal="center", vertical="center")

                if col in (9,):           # Verdict column → colour by stage
                    c.fill = vf
                    c.font = vfont
                elif alt_fill:
                    c.fill = alt_fill

                # Numeric formatting
                if col == 1:
                    c.number_format = "YYYY-MM-DD HH:MM:SS"
                elif col in (3,):
                    c.number_format = "0.00"
                elif col in (4,5):
                    c.number_format = "0.000"
                elif col == 6:
                    c.number_format = "0.0000"

            prev_ppm = ppm

        # ── Column widths
        set_col_widths(ws, {
            "A":22, "B":12, "C":12, "D":12, "E":13,
            "F":13, "G":16, "H":15, "I":14, "J":14,
            "K":14, "L":38
        })

        # ── Freeze panes
        ws.freeze_panes = "A4"

        # ── Inline Line Chart (PPM curve)
        chart = LineChart()
        chart.title        = f"NH₃ PPM – {food_name}"
        chart.style        = 10
        chart.y_axis.title = "NH₃ Concentration (PPM)"
        chart.x_axis.title = "Elapsed Time (s)"
        chart.height       = 12
        chart.width        = 22

        data_ref  = Reference(ws, min_col=3, min_row=3, max_row=63)
        time_ref  = Reference(ws, min_col=2, min_row=4, max_row=63)
        chart.add_data(data_ref, titles_from_data=True)
        chart.set_categories(time_ref)
        chart.series[0].graphicalProperties.line.solidFill = "10B981"
        chart.series[0].graphicalProperties.line.width     = 20000
        ws.add_chart(chart, "N4")

    wb.save(os.path.join(OUT_DIR, "01_Raw_Sensor_TimeSeries.xlsx"))
    print("✓  01_Raw_Sensor_TimeSeries.xlsx")


# ══════════════════════════════════════════════════════════════════════════════
# WORKBOOK 2 — HACCP Compliance Audit Log (200 entries, mixed foods & batches)
# ══════════════════════════════════════════════════════════════════════════════
def build_wb2_haccp_audit():
    wb = openpyxl.Workbook()
    ws = wb.active
    ws.title = "HACCP Audit Log"

    # Title
    ws.merge_cells("A1:M1")
    title_cell(ws, "A1", "  FreshTrack AI  |  HACCP Compliance Audit Registry  |  Sept 2026", size=13)
    ws.row_dimensions[1].height = 30

    ws.merge_cells("A2:M2")
    ws["A2"].value     = "Standard: Codex Alimentarius CAC/RCP 1-1969  |  FSSAI Schedule 4  |  ISO 22000:2018"
    ws["A2"].font      = Font(italic=True, color="64748B", name="Calibri", size=10)
    ws["A2"].alignment = Alignment(horizontal="left", vertical="center")
    ws.row_dimensions[2].height = 16

    headers = [
        "Batch ID", "Inspection Date", "Time", "Inspector ID",
        "Food Category", "Sample Weight (g)", "Storage Temp (°C)",
        "Peak NH₃ (PPM)", "Rs (kΩ)", "AI Verdict",
        "Confidence %", "Action Taken", "Notes / Hazard Control"
    ]
    for col, h in enumerate(headers, 1):
        c = ws.cell(row=3, column=col, value=h)
        c.font      = Font(bold=True, color=C_HEADER_FG, name="Calibri", size=10)
        c.fill      = PatternFill("solid", fgColor=C_HEADER_BG)
        c.alignment = Alignment(horizontal="center", vertical="center", wrap_text=True)
        c.border    = thin_border()
    ws.row_dimensions[3].height = 34

    inspectors = ["INS-001 Meena R.", "INS-002 Arjun K.", "INS-003 Priya S.",
                  "INS-004 Ravi T.", "INS-005 Divya M."]
    food_list  = list(FOODS.items())
    base_date  = datetime.date(2026, 9, 1)
    batch_counter = 8400

    verdict_actions = {
        "FRESH":        "Batch accepted; routed to cold storage (4°C, Rack A)",
        "CONSUME SOON": "Transferred to kitchen prep zone; cook within 4 h at >75°C",
        "SPOILED":      "Batch condemned; quarantined in biohazard bin; lot number logged"
    }
    verdict_notes = {
        "FRESH":        "Aerobic plate count within HACCP CCP limits. TVB-N acceptable.",
        "CONSUME SOON": "Early Enterobacteriaceae activity. Thermal kill step mandatory.",
        "SPOILED":      "Biogenic amines exceed Codex Alimentarius TVB-N limit (35 mg/100g)."
    }

    for i in range(200):
        row  = 4 + i
        food_name, fp = random.choice(food_list)

        # Random day in September 2026
        day_offset = random.randint(0, 20)
        date_val   = base_date + datetime.timedelta(days=day_offset)
        time_val   = datetime.time(
            random.randint(6, 20),
            random.choice([0, 15, 30, 45])
        )

        # Random PPM spanning all three stages (weighted realistic distribution)
        stage_roll = random.random()
        if stage_roll < 0.55:   # 55% fresh
            ppm = random.uniform(fp["baseline"] * 0.9, fp["warn"] * 0.92)
        elif stage_roll < 0.80: # 25% consume-soon
            ppm = random.uniform(fp["warn"], fp["spoil"] * 0.95)
        else:                   # 20% spoiled
            ppm = random.uniform(fp["spoil"], fp["spoil"] * 1.6)

        ppm     = round(ppm, 2)
        rs      = round(ppm_to_rs(ppm, noise_sd=0.8), 2)
        verdict = classify(ppm, fp["warn"], fp["spoil"])
        conf    = confidence(ppm, fp["warn"], fp["spoil"])
        temp    = round(random.uniform(2.0, 8.0) if verdict == "FRESH" else random.uniform(5.0, 18.0), 1)
        weight  = random.choice([250, 500, 750, 1000, 1500, 2000])

        batch_counter += 1
        batch_id   = f"BT-{batch_counter}"
        insp       = random.choice(inspectors)

        row_data = [
            batch_id, date_val, time_val, insp,
            food_name, weight, temp,
            ppm, rs, verdict,
            conf, verdict_actions[verdict], verdict_notes[verdict]
        ]

        alt_fill = PatternFill("solid", fgColor=C_ALT_ROW) if i % 2 == 1 else None
        vf, vfont = verdict_fill(verdict)

        for col, val in enumerate(row_data, 1):
            c = ws.cell(row=row, column=col, value=val)
            c.border    = thin_border()
            c.font      = Font(name="Calibri", size=10)
            c.alignment = Alignment(horizontal="center", vertical="center", wrap_text=(col >= 12))

            if col == 10:   # Verdict
                c.fill = vf
                c.font = vfont
            elif alt_fill:
                c.fill = alt_fill

            if col == 2:  c.number_format = "DD-MMM-YYYY"
            if col == 3:  c.number_format = "HH:MM"
            if col == 8:  c.number_format = "0.00"
            if col == 9:  c.number_format = "0.00"

    set_col_widths(ws, {
        "A":12, "B":16, "C":8, "D":18, "E":22,
        "F":16, "G":16, "H":14, "I":12, "J":15,
        "K":14, "L":40, "M":48
    })
    ws.freeze_panes = "A4"

    # ── Summary Stats sheet
    ws2 = wb.create_sheet("Summary Statistics")
    ws2.merge_cells("A1:E1")
    title_cell(ws2, "A1", "  HACCP Audit Summary — September 2026", size=13)
    ws2.row_dimensions[1].height = 28

    summary_headers = ["Food Category", "Total Batches", "Fresh ✓", "Consume Soon ⚠", "Spoiled ✗"]
    for col, h in enumerate(summary_headers, 1):
        c = ws2.cell(row=2, column=col, value=h)
        c.font      = Font(bold=True, color=C_HEADER_FG, name="Calibri")
        c.fill      = PatternFill("solid", fgColor=C_HEADER_BG)
        c.alignment = Alignment(horizontal="center", vertical="center")
        c.border    = thin_border()
    ws2.row_dimensions[2].height = 28

    # Count from data
    from collections import defaultdict
    counts = defaultdict(lambda: {"FRESH":0,"CONSUME SOON":0,"SPOILED":0})
    for row in ws.iter_rows(min_row=4, max_row=203, values_only=True):
        if row[4] and row[9]:
            counts[row[4]][row[9]] += 1

    for r, (food, vc) in enumerate(counts.items(), 3):
        total = sum(vc.values())
        ws2.cell(row=r, column=1, value=food).border = thin_border()
        ws2.cell(row=r, column=2, value=total).border = thin_border()
        ws2.cell(row=r, column=3, value=vc["FRESH"]).border = thin_border()
        ws2.cell(row=r, column=4, value=vc["CONSUME SOON"]).border = thin_border()
        ws2.cell(row=r, column=5, value=vc["SPOILED"]).border = thin_border()
        for col in range(1, 6):
            ws2.cell(row=r, column=col).font = Font(name="Calibri", size=11)
            ws2.cell(row=r, column=col).alignment = Alignment(horizontal="center")

    set_col_widths(ws2, {"A":26,"B":14,"C":14,"D":18,"E":14})

    wb.save(os.path.join(OUT_DIR, "02_HACCP_Audit_Log.xlsx"))
    print("✓  02_HACCP_Audit_Log.xlsx")


# ══════════════════════════════════════════════════════════════════════════════
# WORKBOOK 3 — Food Type Spoilage Comparison (side-by-side degradation curves)
# ══════════════════════════════════════════════════════════════════════════════
def build_wb3_comparison():
    wb = openpyxl.Workbook()
    ws = wb.active
    ws.title = "Spoilage Curve Comparison"

    ws.merge_cells("A1:I1")
    title_cell(ws, "A1", "  FreshTrack AI  |  Multi-Food Spoilage Degradation Curve Comparison  (120 min simulation)", size=13)
    ws.row_dimensions[1].height = 30

    food_list = list(FOODS.items())
    # Header: Elapsed | F1 ppm | F2 ppm ... for each food
    ws.cell(row=2, column=1, value="Elapsed (s)")
    ws.cell(row=2, column=1).font      = Font(bold=True, color=C_HEADER_FG, name="Calibri", size=10)
    ws.cell(row=2, column=1).fill      = PatternFill("solid", fgColor=C_HEADER_BG)
    ws.cell(row=2, column=1).alignment = Alignment(horizontal="center", vertical="center")
    ws.cell(row=2, column=1).border    = thin_border()

    for col_idx, (food_name, fp) in enumerate(food_list, 2):
        c = ws.cell(row=2, column=col_idx, value=f"{food_name} (PPM)")
        c.font      = Font(bold=True, color=C_HEADER_FG, name="Calibri", size=10)
        c.fill      = PatternFill("solid", fgColor=C_HEADER_BG)
        c.alignment = Alignment(horizontal="center", vertical="center", wrap_text=True)
        c.border    = thin_border()
    ws.row_dimensions[2].height = 32

    # 120 seconds of simulated data
    num_points = 120
    ppm_states = [fp["baseline"] for _, fp in food_list]

    for i in range(num_points):
        row = 3 + i
        ws.cell(row=row, column=1, value=i+1).border = thin_border()
        alt = i % 2 == 1

        for col_idx, (food_name, fp) in enumerate(food_list):
            ppm = ppm_states[col_idx]
            rate = fp["rate"] * (1.0 + 0.6 * (ppm / fp["spoil"]))
            ppm += rate + random.gauss(0, 0.1)
            ppm = max(fp["baseline"] * 0.8, min(85.0, ppm))
            ppm_states[col_idx] = ppm

            verdict = classify(ppm, fp["warn"], fp["spoil"])
            vf, _   = verdict_fill(verdict)

            c = ws.cell(row=row, column=col_idx+2, value=round(ppm, 2))
            c.border    = thin_border()
            c.number_format = "0.00"
            c.alignment = Alignment(horizontal="center")
            c.font      = Font(name="Calibri", size=10)
            c.fill      = vf if verdict != "FRESH" else (PatternFill("solid", fgColor=C_ALT_ROW) if alt else PatternFill())

    # Chart
    chart = LineChart()
    chart.title        = "NH₃ PPM — All Food Types Degradation Curves"
    chart.style        = 10
    chart.y_axis.title = "NH₃ PPM"
    chart.x_axis.title = "Elapsed Time (s)"
    chart.height       = 16
    chart.width        = 28

    colors = ["10B981","F59E0B","EF4444","8B5CF6","06B6D4","F97316"]
    for i in range(len(food_list)):
        ref = Reference(ws, min_col=i+2, min_row=2, max_row=2+num_points)
        chart.add_data(ref, titles_from_data=True)
        chart.series[i].graphicalProperties.line.solidFill = colors[i % len(colors)]
        chart.series[i].graphicalProperties.line.width     = 20000

    time_ref = Reference(ws, min_col=1, min_row=3, max_row=2+num_points)
    chart.set_categories(time_ref)
    ws.add_chart(chart, "A125")

    set_col_widths(ws, {get_column_letter(c): 20 for c in range(1, len(food_list)+2)})
    ws["A1"].alignment = Alignment(horizontal="left", vertical="center")
    ws.freeze_panes = "A3"

    wb.save(os.path.join(OUT_DIR, "03_FoodType_Comparison.xlsx"))
    print("✓  03_FoodType_Comparison.xlsx")


# ══════════════════════════════════════════════════════════════════════════════
# WORKBOOK 4 — ESP32 Raw ADC Calibration Dataset (Sensor Characterisation)
# ══════════════════════════════════════════════════════════════════════════════
def build_wb4_calibration():
    wb = openpyxl.Workbook()
    ws = wb.active
    ws.title = "MQ-137 Calibration Data"

    ws.merge_cells("A1:J1")
    title_cell(ws, "A1", "  FreshTrack AI  |  MQ-137 Sensor Calibration & Characterisation Dataset", size=13)
    ws.row_dimensions[1].height = 28

    ws.merge_cells("A2:J2")
    ws["A2"].value = (
        "R₀ (Clean Air Baseline): 32.0 kΩ   |   RL (Load Resistor): 47 kΩ   |   "
        "Vref: 3.3 V   |   ADC Resolution: 12-bit (4095)   |   "
        "Curve: log(PPM) = (log(Rs/R₀) − 0.85) / −0.38"
    )
    ws["A2"].font      = Font(italic=True, color="64748B", name="Calibri", size=10)
    ws["A2"].alignment = Alignment(horizontal="left", vertical="center")
    ws.row_dimensions[2].height = 16

    headers = [
        "Test NH₃ PPM\n(Known Ref.)", "Rs (kΩ)\n(Measured)",
        "Rs/R₀ Ratio", "Voltage (V)", "Raw ADC",
        "Predicted PPM\n(Curve)", "Error PPM", "Error %",
        "Temp (°C)", "Humidity (%RH)"
    ]
    for col, h in enumerate(headers, 1):
        c = ws.cell(row=3, column=col, value=h)
        c.font      = Font(bold=True, color=C_HEADER_FG, name="Calibri", size=10)
        c.fill      = PatternFill("solid", fgColor=C_HEADER_BG)
        c.alignment = Alignment(horizontal="center", vertical="center", wrap_text=True)
        c.border    = thin_border()
    ws.row_dimensions[3].height = 38

    # PPM reference sweep from 2 to 80 PPM
    ref_ppms = [2, 3, 4, 5, 6, 8, 10, 12, 14, 16, 18, 20, 22,
                25, 28, 30, 32, 35, 38, 40, 42, 45, 48, 50, 55, 60, 70, 80]

    for i, ref_ppm in enumerate(ref_ppms):
        row = 4 + i
        rs  = ppm_to_rs(ref_ppm, noise_sd=0.6)
        ratio = rs / R0
        voltage = rs_to_voltage(rs)
        adc = voltage_to_adc(voltage)

        # Predicted PPM from measured Rs
        try:
            predicted_ppm = 10 ** ((math.log10(max(0.01, ratio)) - 0.85) / -0.38)
        except:
            predicted_ppm = 0.0

        error_ppm = round(predicted_ppm - ref_ppm, 2)
        error_pct = round((error_ppm / ref_ppm) * 100, 1) if ref_ppm != 0 else 0

        temp  = round(random.uniform(22.0, 28.0), 1)
        humid = round(random.uniform(40.0, 65.0), 1)

        row_data = [
            ref_ppm, round(rs, 3), round(ratio, 4),
            voltage, adc,
            round(predicted_ppm, 2), error_ppm, error_pct,
            temp, humid
        ]

        alt_fill = PatternFill("solid", fgColor=C_ALT_ROW) if i % 2 == 1 else None

        for col, val in enumerate(row_data, 1):
            c = ws.cell(row=row, column=col, value=val)
            c.border    = thin_border()
            c.font      = Font(name="Calibri", size=10)
            c.alignment = Alignment(horizontal="center", vertical="center")
            if alt_fill and col != 8:
                c.fill = alt_fill

            # Colour error % column
            if col == 8:
                if abs(error_pct) < 5:
                    c.fill = PatternFill("solid", fgColor=C_FRESH_BG)
                    c.font = Font(color=C_FRESH_FG, bold=True, name="Calibri", size=10)
                elif abs(error_pct) < 12:
                    c.fill = PatternFill("solid", fgColor=C_WARN_BG)
                    c.font = Font(color=C_WARN_FG, bold=True, name="Calibri", size=10)
                else:
                    c.fill = PatternFill("solid", fgColor=C_SPOIL_BG)
                    c.font = Font(color=C_SPOIL_FG, bold=True, name="Calibri", size=10)

            if col in (2,3): c.number_format = "0.000"
            if col == 4:      c.number_format = "0.0000"

    set_col_widths(ws, {
        "A":16, "B":14, "C":14, "D":14, "E":14,
        "F":16, "G":12, "H":12, "I":12, "J":16
    })
    ws.freeze_panes = "A4"

    wb.save(os.path.join(OUT_DIR, "04_Sensor_Calibration.xlsx"))
    print("✓  04_Sensor_Calibration.xlsx")


# ══════════════════════════════════════════════════════════════════════════════
# WORKBOOK 5 — AI/ML Training Dataset (labelled, feature-rich, 500 samples)
# ══════════════════════════════════════════════════════════════════════════════
def build_wb5_ml_training():
    wb = openpyxl.Workbook()
    ws = wb.active
    ws.title = "AI_ML Training Data"

    ws.merge_cells("A1:P1")
    title_cell(ws, "A1", "  FreshTrack AI  |  ML Training Dataset  |  500 Labelled Samples", size=13)
    ws.row_dimensions[1].height = 28

    headers = [
        "Sample_ID", "Food_Type", "NH3_PPM", "Rs_kOhm", "Rs_R0_Ratio",
        "Voltage_V", "ADC_Raw", "DeltaPPM_per_min", "Temp_C", "Humidity_pct",
        "Elapsed_Sec", "Warn_Thresh_PPM", "Spoil_Thresh_PPM",
        "Normalized_PPM", "PPM_to_Warn_Ratio",
        "Label"   # Target: 0=FRESH, 1=CONSUME_SOON, 2=SPOILED
    ]
    label_map = {"FRESH": 0, "CONSUME SOON": 1, "SPOILED": 2}

    for col, h in enumerate(headers, 1):
        c = ws.cell(row=2, column=col, value=h)
        c.font      = Font(bold=True, color=C_HEADER_FG, name="Calibri", size=10)
        c.fill      = PatternFill("solid", fgColor=C_HEADER_BG)
        c.alignment = Alignment(horizontal="center", vertical="center", wrap_text=True)
        c.border    = thin_border()
    ws.row_dimensions[2].height = 36

    food_list = list(FOODS.items())
    prev_ppm_map = {k: v["baseline"] for k, v in FOODS.items()}

    for i in range(500):
        row = 3 + i
        food_name, fp = random.choice(food_list)

        stage_roll = random.random()
        if stage_roll < 0.50:
            ppm = random.uniform(fp["baseline"] * 0.8, fp["warn"] * 0.95)
        elif stage_roll < 0.78:
            ppm = random.uniform(fp["warn"], fp["spoil"] * 0.98)
        else:
            ppm = random.uniform(fp["spoil"], fp["spoil"] * 1.7)

        ppm  = round(max(1.0, min(85.0, ppm + random.gauss(0, 0.2))), 2)
        rs   = round(ppm_to_rs(ppm, noise_sd=0.5), 3)
        ratio = round(rs / R0, 4)
        voltage = rs_to_voltage(rs)
        adc  = voltage_to_adc(voltage)

        prev = prev_ppm_map[food_name]
        delta = round((ppm - prev) * 60 / max(1, random.randint(1, 5)), 3)
        prev_ppm_map[food_name] = ppm

        temp     = round(random.uniform(1.5, 25.0), 1)
        humidity = round(random.uniform(35.0, 75.0), 1)
        elapsed  = random.randint(30, 3600)

        norm_ppm = round(ppm / fp["spoil"], 4)
        to_warn  = round(ppm / fp["warn"], 4)

        verdict = classify(ppm, fp["warn"], fp["spoil"])
        label   = label_map[verdict]

        row_data = [
            f"S{str(i+1).zfill(4)}", food_name, ppm, rs, ratio,
            voltage, adc, delta, temp, humidity,
            elapsed, fp["warn"], fp["spoil"],
            norm_ppm, to_warn, label
        ]

        vf, vfont = verdict_fill(verdict)
        alt_fill  = PatternFill("solid", fgColor=C_ALT_ROW) if i % 2 == 1 else None

        for col, val in enumerate(row_data, 1):
            c = ws.cell(row=row, column=col, value=val)
            c.border    = thin_border()
            c.font      = Font(name="Calibri", size=9)
            c.alignment = Alignment(horizontal="center", vertical="center")

            if col == 16:   # Label column
                c.fill = vf
                c.font = vfont
            elif alt_fill:
                c.fill = alt_fill

            if col in (3,4,5): c.number_format = "0.000"
            if col == 6:       c.number_format = "0.0000"

    set_col_widths(ws, {
        "A":11, "B":22, "C":11, "D":11, "E":13,
        "F":12, "G":10, "H":16, "I":10, "J":14,
        "K":12, "L":16, "M":17, "N":15, "O":17, "P":8
    })
    ws.freeze_panes = "A3"
    ws.auto_filter.ref = f"A2:P{2+500}"

    wb.save(os.path.join(OUT_DIR, "05_ML_Training_Dataset.xlsx"))
    print("✓  05_ML_Training_Dataset.xlsx")


# ══════════════════════════════════════════════════════════════════════════════
# WORKBOOK 6 — Temperature & Environmental Degradation Cross-Study
# ══════════════════════════════════════════════════════════════════════════════
def build_wb6_temp_study():
    wb = openpyxl.Workbook()
    ws = wb.active
    ws.title = "Temperature Degradation Study"

    ws.merge_cells("A1:L1")
    title_cell(ws, "A1", "  FreshTrack AI  |  Temperature × NH₃ Degradation Cross-Study  |  Chicken & Fish", size=13)
    ws.row_dimensions[1].height = 28

    headers = [
        "Condition ID", "Food Type", "Storage Temp (°C)", "Elapsed (h)",
        "NH₃ PPM", "Rs (kΩ)", "Rs/R₀", "Voltage (V)",
        "Microbial Growth Phase", "AI Verdict", "Temp Category", "Risk Index"
    ]
    for col, h in enumerate(headers, 1):
        c = ws.cell(row=2, column=col, value=h)
        c.font      = Font(bold=True, color=C_HEADER_FG, name="Calibri", size=10)
        c.fill      = PatternFill("solid", fgColor=C_HEADER_BG)
        c.alignment = Alignment(horizontal="center", vertical="center", wrap_text=True)
        c.border    = thin_border()
    ws.row_dimensions[2].height = 34

    temps     = [2, 4, 8, 12, 16, 20, 25, 30]
    test_foods = [("Chicken / Poultry", FOODS["Chicken / Poultry"]),
                  ("Fish & Seafood",    FOODS["Fish & Seafood"])]

    micro_phases = ["Lag Phase", "Early Exponential", "Exponential Growth",
                    "Late Exponential", "Stationary Phase", "Death/Toxic Phase"]

    row = 3
    cond = 1
    for food_name, fp in test_foods:
        for temp in temps:
            # Temperature doubles bacterial doubling rate per ~10°C (Q10=2)
            temp_factor  = 2 ** ((temp - 4) / 10)
            elapsed_hours = [0.5, 1, 2, 4, 8, 12, 18, 24]

            ppm = fp["baseline"]
            for h in elapsed_hours:
                rate = fp["rate"] * temp_factor * h * 0.6
                ppm += rate + random.gauss(0, 0.15)
                ppm  = max(fp["baseline"] * 0.8, min(85.0, ppm))

                rs      = round(ppm_to_rs(ppm, noise_sd=0.5), 2)
                ratio   = round(rs / R0, 4)
                voltage = rs_to_voltage(rs)
                verdict = classify(ppm, fp["warn"], fp["spoil"])

                micro_idx   = min(5, int((ppm / fp["spoil"]) * 5))
                micro_phase = micro_phases[micro_idx]
                temp_cat    = "Danger Zone" if temp > 8 else ("Optimal Cold" if temp <= 4 else "Acceptable")
                risk_idx    = round(min(10.0, (ppm / fp["spoil"]) * 10), 1)

                row_data = [
                    f"C{str(cond).zfill(4)}", food_name, temp, h,
                    round(ppm, 2), rs, ratio, voltage,
                    micro_phase, verdict, temp_cat, risk_idx
                ]

                alt = (row - 3) % 2 == 1
                vf, _ = verdict_fill(verdict)
                for col, val in enumerate(row_data, 1):
                    c = ws.cell(row=row, column=col, value=val)
                    c.border    = thin_border()
                    c.font      = Font(name="Calibri", size=10)
                    c.alignment = Alignment(horizontal="center", vertical="center")
                    if col == 10:
                        c.fill = vf
                    elif alt:
                        c.fill = PatternFill("solid", fgColor=C_ALT_ROW)
                    if col in (5,6,7): c.number_format = "0.00"
                    if col == 8:       c.number_format = "0.0000"

                row  += 1
                cond += 1

    set_col_widths(ws, {
        "A":13, "B":22, "C":18, "D":13, "E":12, "F":12,
        "G":12, "H":13, "I":22, "J":14, "K":17, "L":13
    })
    ws.freeze_panes = "A3"

    wb.save(os.path.join(OUT_DIR, "06_Temperature_Degradation_Study.xlsx"))
    print("✓  06_Temperature_Degradation_Study.xlsx")


# ══════════════════════════════════════════════════════════════════════════════
# RUN ALL BUILDERS
# ══════════════════════════════════════════════════════════════════════════════
if __name__ == "__main__":
    print(f"\nGenerating FreshTrack AI Sample Datasets -> {OUT_DIR}\n")
    build_wb1_raw_timeseries()
    build_wb2_haccp_audit()
    build_wb3_comparison()
    build_wb4_calibration()
    build_wb5_ml_training()
    build_wb6_temp_study()
    print("\nAll 6 Excel workbooks generated successfully!")
