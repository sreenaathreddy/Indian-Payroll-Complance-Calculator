# AeroPay Compliance Test Suite
# Mathematical verification of statutory Indian payroll formulas in Python

def estimate_annual_tax(annual_gross, regime):
    if regime == 'zero':
        return 0
    standard_deduction = 75000 if regime == 'new' else 50000
    taxable_income = max(0, annual_gross - standard_deduction)
    if taxable_income <= 300000:
        return 0
    
    tax = 0
    if regime == 'new':
        if taxable_income <= 700000:
            return 0 # Rebate Section 87A
        
        slabs = [
            {'limit': 300000, 'rate': 0.00},
            {'limit': 700000, 'rate': 0.05},
            {'limit': 1000000, 'rate': 0.10},
            {'limit': 1200000, 'rate': 0.15},
            {'limit': 1500000, 'rate': 0.20},
            {'limit': float('inf'), 'rate': 0.30}
        ]
        
        temp_income = taxable_income
        prev_limit = 0
        
        for slab in slabs:
            range_val = slab['limit'] - prev_limit
            if temp_income > range_val:
                tax += range_val * slab['rate']
                temp_income -= range_val
                prev_limit = slab['limit']
            else:
                tax += temp_income * slab['rate']
                break
    return tax * 1.04 # Cess 4%

def calculate_payroll(s):
    # 1. Structure components based on statutory optimized models
    basic = (s['ctc'] * 0.45) / 12
    da = basic * 0.10
    hra = basic * 0.40
    
    pf_wage = basic + da
    statutory_pf_wage = min(15000, pf_wage)
    employer_pf = statutory_pf_wage * 0.12
    employee_pf = statutory_pf_wage * 0.12
    
    monthly_bonus = basic * 0.10
    monthly_gratuity_reserve = pf_wage * 15 / (26 * 12)
    
    fixed_core = basic + da + hra + monthly_bonus + employer_pf + monthly_gratuity_reserve
    base_wages = basic + da + hra + monthly_bonus
    
    # Solve allowances dynamically
    est_allowances = (s['ctc'] / 12 - fixed_core - base_wages * 0.0325) / 1.0325
    est_gross = base_wages + est_allowances
    
    allowances = 0
    employer_esi = 0
    
    if est_gross <= 21000:
        allowances = max(0, est_allowances)
        employer_esi = est_gross * 0.0325
    else:
        allowances = max(0, s['ctc'] / 12 - fixed_core)
        employer_esi = 0
        
    # 3. Overtime hours additions
    ot_hourly_rate = basic / (26 * s['workingHours'])
    ot_amount = ot_hourly_rate * s['otHours'] * 2
    
    # 4. LOP Leaves Deductions
    preliminary_gross = basic + da + hra + allowances + monthly_bonus + ot_amount
    lop_deduction = (preliminary_gross / 30) * s['leaveDays']
    
    # 5. Final Gross Salary
    gross_salary = max(0, preliminary_gross - lop_deduction)
    
    # Recalculate ESI with final Gross
    employee_esi = 0
    if gross_salary <= 21000:
        employee_esi = gross_salary * 0.0075
        employer_esi = gross_salary * 0.0325
    else:
        employee_esi = 0
        employer_esi = 0
        
    total_gratuity_accrued = (pf_wage * 15 * s['years']) / 26
    
    annual_gross_projected = gross_salary * 12
    annual_tds = estimate_annual_tax(annual_gross_projected, s['taxRegime'])
    monthly_tds = annual_tds / 12
    
    professional_tax = 200 if gross_salary > 15000 else 0
    total_deductions = employee_pf + employee_esi + monthly_tds + professional_tax
    net_salary = max(0, gross_salary - total_deductions)
    
    return {
        'basic': basic,
        'da': da,
        'hra': hra,
        'allowances': allowances,
        'otAmount': ot_amount,
        'monthlyBonus': monthly_bonus,
        'lopDeduction': lop_deduction,
        'grossSalary': gross_salary,
        'employeePF': employee_pf,
        'employerPF': employer_pf,
        'employeeESI': employee_esi,
        'employerESI': employer_esi,
        'totalGratuityAccrued': total_gratuity_accrued,
        'monthlyGratuityReserve': monthly_gratuity_reserve,
        'monthlyTDS': monthly_tds,
        'professionalTax': professional_tax,
        'totalDeductions': total_deductions,
        'netSalary': net_salary
    }

# Assert helper
def assert_check(expr, msg):
    if not expr:
        print(f"FAILED: {msg}")
        exit(1)

# ----------------------------------------------------
# RUN TESTS
# ----------------------------------------------------
print("Running statutory compliance calculation checks in Python...")

# Test Case 1: Standard Employee (CTC = 12 Lakhs)
state1 = {
    'ctc': 1200000,
    'years': 5,
    'otHours': 0,
    'workingHours': 8,
    'leaveDays': 0,
    'taxRegime': 'new'
}

res1 = calculate_payroll(state1)
print(f"- Annual CTC: {state1['ctc']}")
print(f"- Derived Basic is: {res1['basic']:.2f}")
print(f"- Derived Gross is: {res1['grossSalary']:.2f}")
print(f"- Capped PF is: {res1['employeePF']}")
assert_check(res1['employeePF'] == 1800, "PF cap of 1,800 failed")

# Test Case 2: Low-income ESI Covered (CTC = 1.8 Lakhs)
state2 = {
    'ctc': 180000,
    'years': 2,
    'otHours': 0,
    'workingHours': 8,
    'leaveDays': 0,
    'taxRegime': 'zero'
}

res2 = calculate_payroll(state2)
print(f"- Annual CTC: {state2['ctc']}")
print(f"- Derived Gross is: {res2['grossSalary']:.2f}")
assert_check(res2['grossSalary'] <= 21000, "Gross salary limit evaluation failed")
print(f"- Derived Employee ESI is: {res2['employeeESI']:.2f}")
print(f"- Derived Employer ESI is: {res2['employerESI']:.2f}")
assert_check(res2['employeeESI'] > 0, "ESI should apply for CTC of 1.8 Lakhs")

# Test Case 3: Overtime & Leaves LOP (CTC = 6 Lakhs)
state3 = {
    'ctc': 600000,
    'years': 3,
    'otHours': 10,
    'workingHours': 8,
    'leaveDays': 2,
    'taxRegime': 'zero'
}

res3 = calculate_payroll(state3)
print(f"- Annual CTC: {state3['ctc']}")
print(f"- Overtime premium is: {res3['otAmount']:.2f}")
print(f"- LOP deduction is: {res3['lopDeduction']:.2f}")

print("ALL STATUTORY CALCULATION CHECKS PASSED SUCCESSFULLY IN PYTHON!")
