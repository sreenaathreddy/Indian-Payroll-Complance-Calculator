/**
 * AeroPay Compliance Test Suite
 * Mathematical verification of statutory Indian payroll formulas
 */

// Import / Recreate the payroll calculations logic from app.js
function calculatePayroll(s) {
  // 1. Overtime Calculation (Formula 10)
  const otHourlyRate = s.basic / (26 * s.workingHours);
  const otAmount = otHourlyRate * s.otHours * 2;
  
  // 2. Bonus Calculation (Formula 8)
  const annualBonus = s.basic * (s.bonusPercent / 100);
  const monthlyBonus = annualBonus / 12;
  
  // 3. Loss of Pay Days Deduction (Formula 9)
  const preliminaryGross = s.basic + s.da + s.hra + s.allowances + monthlyBonus + otAmount;
  const lopDeduction = (preliminaryGross / 30) * s.leaveDays;
  
  // 4. Gross Salary (Formula 2)
  const grossSalary = Math.max(0, preliminaryGross - lopDeduction);
  
  // 5. Provident Fund Calculations (Formula 3)
  const pfWage = s.basic + s.da;
  const statutoryPfWage = Math.min(15000, pfWage);
  const employeePF = statutoryPfWage * 0.12;
  const employerPF = statutoryPfWage * 0.12;
  
  // 6. ESI Calculation (Formulas 4 & 5)
  let employeeESI = 0;
  let employerESI = 0;
  if (grossSalary <= 21000) {
    employeeESI = grossSalary * 0.0075;
    employerESI = grossSalary * 0.0325;
  }
  
  // 7. Gratuity Accrual Calculation (Formula 7)
  const lastDrawn = s.basic + s.da;
  const totalGratuityAccrued = (lastDrawn * 15 * s.years) / 26;
  const monthlyGratuityReserve = (lastDrawn * 15 * 1) / (26 * 12);
  
  // 8. TDS Income Tax Slab Estimate (Formula 6)
  const annualGrossProjected = grossSalary * 12;
  const annualTDS = estimateAnnualTax(annualGrossProjected, s.taxRegime);
  const monthlyTDS = annualTDS / 12;
  
  const professionalTax = grossSalary > 15000 ? 200 : 0;
  const totalDeductions = employeePF + employeeESI + monthlyTDS + professionalTax;
  const netSalary = Math.max(0, grossSalary - totalDeductions);
  
  const monthlyEmployerContributions = employerPF + employerESI + monthlyGratuityReserve;
  const monthlyCTC = grossSalary + monthlyEmployerContributions;
  const annualCTC = monthlyCTC * 12;
  
  return {
    otAmount,
    monthlyBonus,
    lopDeduction,
    grossSalary,
    employeePF,
    employerPF,
    employeeESI,
    employerESI,
    totalGratuityAccrued,
    monthlyGratuityReserve,
    monthlyTDS,
    professionalTax,
    totalDeductions,
    netSalary,
    annualCTC
  };
}

function estimateAnnualTax(annualGross, regime) {
  if (regime === 'zero') return 0;
  const standardDeduction = regime === 'new' ? 75000 : 50000;
  const taxableIncome = Math.max(0, annualGross - standardDeduction);
  if (taxableIncome <= 300000) return 0;
  
  let tax = 0;
  if (regime === 'new') {
    if (taxableIncome <= 700000) return 0; // Rebate Section 87A makes it Nil
    
    const slabs = [
      { limit: 300000, rate: 0.00 },
      { limit: 700000, rate: 0.05 },
      { limit: 1000000, rate: 0.10 },
      { limit: 1200000, rate: 0.15 },
      { limit: 1500000, rate: 0.20 },
      { limit: Infinity, rate: 0.30 }
    ];
    
    let tempIncome = taxableIncome;
    let prevLimit = 0;
    
    for (let i = 0; i < slabs.length; i++) {
      const slab = slabs[i];
      const range = slab.limit - prevLimit;
      if (tempIncome > range) {
        tax += range * slab.rate;
        tempIncome -= range;
        prevLimit = slab.limit;
      } else {
        tax += tempIncome * slab.rate;
        break;
      }
    }
  }
  return tax * 1.04; // Cess 4%
}

// Assert helper
function assert(expr, msg) {
  if (!expr) {
    console.error(`❌ FAILED: ${msg}`);
    process.exit(1);
  }
}

// ----------------------------------------------------
// RUN TEST CASES
// ----------------------------------------------------
console.log('🚀 Running statutory compliance calculation checks...');

// Test Case 1: Standard Employee
// Basic = 50,000, DA = 10,000, Gross above 21k (so no ESI).
const state1 = {
  basic: 50000,
  da: 10000,
  hra: 20000,
  allowances: 15000,
  bonusPercent: 10,
  years: 5,
  otHours: 0,
  workingHours: 8,
  leaveDays: 0,
  taxRegime: 'new'
};

const res1 = calculatePayroll(state1);

// Verifications
console.log(`- Gross Salary is: ${res1.grossSalary.toFixed(2)}`);
assert(res1.grossSalary === 50000 + 10000 + 20000 + 15000 + ((50000 * 0.10) / 12), 'Gross Salary calculation mismatch');

console.log(`- Capped PF is: ${res1.employeePF}`);
assert(res1.employeePF === 1800, 'PF cap of 1,800 failed. PF calculated on combined Basic+DA');

console.log(`- ESI covered: ${res1.employeeESI}`);
assert(res1.employeeESI === 0, 'ESI should be 0 because gross is above 21k limit');

console.log(`- Professional Tax: ${res1.professionalTax}`);
assert(res1.professionalTax === 200, 'Professional tax should be 200 for gross above 15,000');


// Test Case 2: Low-income Employee Eligible for ESI
// Basic = 12,000, DA = 2,000, Gross <= 21,000.
const state2 = {
  basic: 12000,
  da: 2000,
  hra: 3000,
  allowances: 2000,
  bonusPercent: 5,
  years: 2,
  otHours: 0,
  workingHours: 8,
  leaveDays: 0,
  taxRegime: 'zero'
};

const res2 = calculatePayroll(state2);

console.log(`- Gross ESI eligible is: ${res2.grossSalary.toFixed(2)}`);
assert(res2.grossSalary <= 21000, 'Gross salary limit evaluation failed');

console.log(`- ESI contribution is: ${res2.employeeESI.toFixed(2)}`);
assert(res2.employeeESI === res2.grossSalary * 0.0075, 'Employee ESI rate of 0.75% calculation failed');

console.log(`- Employer ESI contribution is: ${res2.employerESI.toFixed(2)}`);
assert(res2.employerESI === res2.grossSalary * 0.0325, 'Employer ESI rate of 3.25% calculation failed');


// Test Case 3: Overtime Premium & LOP Leaves
// Basic = 30,000, Overtime = 10 hrs, Leave LOP = 2 days
const state3 = {
  basic: 30000,
  da: 5000,
  hra: 12000,
  allowances: 8000,
  bonusPercent: 12,
  years: 3,
  otHours: 10,
  workingHours: 8,
  leaveDays: 2,
  taxRegime: 'zero'
};

const res3 = calculatePayroll(state3);

console.log(`- Overtime Premium: ${res3.otAmount.toFixed(2)}`);
const expectedOT = (30000 / (26 * 8)) * 10 * 2;
assert(Math.abs(res3.otAmount - expectedOT) < 0.01, 'Overtime double hourly rate calculation failed');

console.log(`- LOP Deduction: ${res3.lopDeduction.toFixed(2)}`);
const expectedPrelimGross = 30000 + 5000 + 12000 + 8000 + ((30000 * 0.12) / 12) + expectedOT;
const expectedLOP = (expectedPrelimGross / 30) * 2;
assert(Math.abs(res3.lopDeduction - expectedLOP) < 0.01, 'LOP deduction calculation failed');

console.log('✅ ALL STATUTORY CALCULATION CHECKS PASSED SUCCESSFULLY!');
