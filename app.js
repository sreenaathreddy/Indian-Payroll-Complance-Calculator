/**
 * AeroPay // Indian Payroll & Statutory Compliance Hub
 * Highly interactive math modeling, animations, and compliance calendar.
 */

// Global state structure
const salaryState = {
  ctc: 1200000, // Annual Cost to Company (Cost of Employee)
  years: 5,
  joiningDate: '2021-06-01', // Default joining date
  otHours: 0,
  workingHours: 8,
  leaveDays: 0,
  taxRegime: 'new', // 'new', 'old', 'zero'
  isCalculated: false, // Calculations submit status
  // Derived values auto-structured by engine
  basic: 0,
  da: 0,
  hra: 0,
  allowances: 0,
  bonusPercent: 10
};

// DOM ready entry point
document.addEventListener('DOMContentLoaded', () => {
  // Handle S3 Skill Nation Splash Screen Fade-out
  const splash = document.getElementById('splashScreenOverlay');
  if (splash) {
    setTimeout(() => {
      splash.classList.add('fade-out');
      setTimeout(() => {
        splash.style.display = 'none';
      }, 500);
    }, 1800);
  }

  initBackgroundParticles();
  initGlassModeManager();
  initTabNavigation();
  initSimulatorControls();
  initComplianceCalendar();
  
  // Perform initial payroll calculation and UI draw
  calculateAndUpdatePayroll();
  initSmartGenerator();
});

/* ==========================================================================
   PARTICLE BACKDROP ANIMATION SYSTEM
   ========================================================================== */
function initBackgroundParticles() {
  const canvas = document.getElementById('particlesCanvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  
  let width = canvas.width = window.innerWidth;
  let height = canvas.height = window.innerHeight;
  
  const particles = [];
  const maxParticles = 45;
  
  window.addEventListener('resize', () => {
    width = canvas.width = window.innerWidth;
    height = canvas.height = window.innerHeight;
  });
  
  class Particle {
    constructor() {
      this.x = Math.random() * width;
      this.y = Math.random() * height;
      this.radius = Math.random() * 2 + 1;
      this.vx = (Math.random() - 0.5) * 0.4;
      this.vy = (Math.random() - 0.5) * 0.4;
      this.opacity = Math.random() * 0.4 + 0.15;
    }
    
    update() {
      this.x += this.vx;
      this.y += this.vy;
      
      if (this.x < 0 || this.x > width) this.vx = -this.vx;
      if (this.y < 0 || this.y > height) this.vy = -this.vy;
    }
    
    draw() {
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(139, 92, 246, ${this.opacity})`;
      ctx.shadowBlur = 10;
      ctx.shadowColor = 'rgba(139, 92, 246, 0.4)';
      ctx.fill();
    }
  }
  
  for (let i = 0; i < maxParticles; i++) {
    particles.push(new Particle());
  }
  
  let mouse = { x: null, y: null, radius: 140 };
  window.addEventListener('mousemove', (e) => {
    mouse.x = e.x;
    mouse.y = e.y;
  });
  
  window.addEventListener('mouseleave', () => {
    mouse.x = null;
    mouse.y = null;
  });
  
  function animate() {
    ctx.clearRect(0, 0, width, height);
    
    // Draw links between close particles
    for (let i = 0; i < particles.length; i++) {
      particles[i].update();
      particles[i].draw();
      
      for (let j = i + 1; j < particles.length; j++) {
        const dx = particles[i].x - particles[j].x;
        const dy = particles[i].y - particles[j].y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        
        if (dist < 110) {
          ctx.beginPath();
          ctx.moveTo(particles[i].x, particles[i].y);
          ctx.lineTo(particles[j].x, particles[j].y);
          ctx.strokeStyle = `rgba(244, 63, 94, ${0.1 * (1 - dist/110)})`;
          ctx.lineWidth = 0.5;
          ctx.stroke();
        }
      }
      
      // Pull particles towards cursor
      if (mouse.x && mouse.y) {
        const dx = particles[i].x - mouse.x;
        const dy = particles[i].y - mouse.y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < mouse.radius) {
          const force = (mouse.radius - dist) / mouse.radius;
          particles[i].x -= dx * force * 0.03;
          particles[i].y -= dy * force * 0.03;
        }
      }
    }
    
    requestAnimationFrame(animate);
  }
  
  animate();
}

// Theme functionality removed - strictly Light Theme exclusive

/* ==========================================================================
   TAB PAGE ROUTING
   ========================================================================== */
function initTabNavigation() {
  const navItems = document.querySelectorAll('.nav-item');
  const tabs = document.querySelectorAll('.tab-pane');
  const pageTitle = document.getElementById('pageTitle');
  const pageSubTitle = document.getElementById('pageSubTitle');
  
  const tabMetadata = {
    dashboard: { title: 'Compliance Dashboard', sub: 'Real-time statutory metrics & salary insights' },
    simulator: { title: 'Compensation Simulator', sub: 'Interactive sandbox model of earnings vs deductions' },
    calendar: { title: 'Statutory Compliance Hub', sub: 'Critical timeline alerts, due dates & compliance forms' },
    generator: { title: 'Smart Payslip Generator', sub: 'Upload any company payslip, enter CTC, and match brand layout instantly' }
  };
  
  navItems.forEach(item => {
    item.addEventListener('click', () => {
      const selectedTab = item.getAttribute('data-tab');
      
      navItems.forEach(n => n.classList.remove('active'));
      tabs.forEach(t => t.classList.remove('active'));
      
      item.classList.add('active');
      const targetPane = document.getElementById(`tab-${selectedTab}`);
      if (targetPane) targetPane.classList.add('active');
      
      // Update header headings smoothly
      if (pageTitle && tabMetadata[selectedTab]) {
        pageTitle.style.opacity = 0;
        pageSubTitle.style.opacity = 0;
        setTimeout(() => {
          pageTitle.textContent = tabMetadata[selectedTab].title;
          pageSubTitle.textContent = tabMetadata[selectedTab].sub;
          pageTitle.style.opacity = 1;
          pageSubTitle.style.opacity = 1;
        }, 150);
      }
      
      // If navigating to calendar, ensure correct calendar renders
      if (selectedTab === 'calendar') {
        renderCalendar();
      }
    });
  });
  
  // Dashboard view calendar button link
  const btnGoToCalendar = document.getElementById('btnGoToCalendar');
  if (btnGoToCalendar) {
    btnGoToCalendar.addEventListener('click', () => {
      const calTabBtn = document.getElementById('btnTabCalendar');
      if (calTabBtn) calTabBtn.click();
    });
  }
}

/* ==========================================================================
   SIMULATOR STATE CONTROLS & BINDINGS
   ========================================================================== */
function initSimulatorControls() {
  const rangeCTC = document.getElementById('rangeCTC');
  const numCTC = document.getElementById('numCTC');
  const rangeYears = document.getElementById('rangeYears');
  const numYears = document.getElementById('numYears');
  const rangeLeave = document.getElementById('rangeLeave');
  const numLeave = document.getElementById('numLeave');
  const btnSubmit = document.getElementById('btnSubmitCTC');
  
  // Set pending class triggers
  const triggerPendingState = () => {
    salaryState.isCalculated = false;
    document.querySelectorAll('.pending-calc').forEach(el => el.classList.remove('ready'));
  };

  if (btnSubmit) {
    btnSubmit.addEventListener('click', () => {
      salaryState.isCalculated = true;
      document.querySelectorAll('.pending-calc').forEach(el => el.classList.add('ready'));
      triggerConfetti();
      calculateAndUpdatePayroll();
    });
  }
  
  if (rangeCTC && numCTC) {
    rangeCTC.addEventListener('input', (e) => {
      const val = parseFloat(e.target.value);
      numCTC.value = val;
      salaryState.ctc = val;
      triggerPendingState();
      calculateAndUpdatePayroll();
    });
    numCTC.addEventListener('change', (e) => {
      let val = parseFloat(e.target.value) || 120000;
      const min = parseFloat(numCTC.min) || 120000;
      const max = parseFloat(numCTC.max) || 10000000;
      
      if (val < min) val = min;
      if (val > max) val = max;
      
      numCTC.value = val;
      rangeCTC.value = val;
      salaryState.ctc = val;
      triggerPendingState();
      calculateAndUpdatePayroll();
    });
  }

  if (rangeYears && numYears) {
    rangeYears.addEventListener('input', (e) => {
      const val = parseFloat(e.target.value);
      numYears.value = val;
      salaryState.years = val;
      triggerPendingState();
      calculateAndUpdatePayroll();
    });
    numYears.addEventListener('change', (e) => {
      let val = parseFloat(e.target.value) || 0;
      if (val < 0) val = 0;
      if (val > 50) val = 50;
      
      numYears.value = val;
      rangeYears.value = val;
      salaryState.years = val;
      triggerPendingState();
      calculateAndUpdatePayroll();
    });
  }

  const dateJoining = document.getElementById('dateJoining');
  if (dateJoining) {
    // Set dynamic max limit to today
    const todayStr = new Date().toISOString().split('T')[0];
    dateJoining.max = todayStr;
    
    // Set initial value from state
    dateJoining.value = salaryState.joiningDate;
    
    // Update continuous service warning initial text
    const exp = getDetailedExperience(salaryState.joiningDate);
    const summaryEl = document.getElementById('joiningDateSummary');
    if (summaryEl) {
      summaryEl.textContent = `Continuous service: ${exp.formatted}`;
    }

    dateJoining.addEventListener('change', (e) => {
      salaryState.joiningDate = e.target.value;
      const exp = getDetailedExperience(salaryState.joiningDate);
      
      // Auto-update Gratuity Years of Service state and slider/number inputs
      salaryState.years = exp.decimalYears;
      if (numYears) numYears.value = exp.decimalYears;
      if (rangeYears) rangeYears.value = exp.decimalYears;
      
      const summaryEl = document.getElementById('joiningDateSummary');
      if (summaryEl) {
        summaryEl.textContent = `Continuous service: ${exp.formatted}`;
      }
      
      triggerPendingState();
      calculateAndUpdatePayroll();
    });
  }

  if (rangeLeave && numLeave) {
    rangeLeave.addEventListener('input', (e) => {
      const val = parseFloat(e.target.value);
      numLeave.value = val;
      salaryState.leaveDays = val;
      triggerPendingState();
      calculateAndUpdatePayroll();
    });
    numLeave.addEventListener('change', (e) => {
      let val = parseFloat(e.target.value) || 0;
      if (val < 0) val = 0;
      if (val > 30) val = 30;
      
      numLeave.value = val;
      rangeLeave.value = val;
      salaryState.leaveDays = val;
      triggerPendingState();
      calculateAndUpdatePayroll();
    });
  }
  
  // Non-range numeric inputs
  const numOTHours = document.getElementById('numOTHours');
  const numWorkingHours = document.getElementById('numWorkingHours');
  
  if (numOTHours) {
    numOTHours.addEventListener('change', (e) => {
      let val = parseInt(e.target.value) || 0;
      if (val < 0) val = 0;
      numOTHours.value = val;
      salaryState.otHours = val;
      triggerPendingState();
      calculateAndUpdatePayroll();
    });
  }
  
  if (numWorkingHours) {
    numWorkingHours.addEventListener('change', (e) => {
      let val = parseInt(e.target.value) || 8;
      if (val < 4) val = 4;
      if (val > 16) val = 16;
      numWorkingHours.value = val;
      salaryState.workingHours = val;
      triggerPendingState();
      calculateAndUpdatePayroll();
    });
  }
  
  // Select Box for regime
  const selTaxRegime = document.getElementById('selTaxRegime');
  if (selTaxRegime) {
    selTaxRegime.addEventListener('change', (e) => {
      salaryState.taxRegime = e.target.value;
      triggerPendingState();
      calculateAndUpdatePayroll();
    });
  }
  
  // Reset Button
  const btnReset = document.getElementById('btnResetSimulator');
  if (btnReset) {
    btnReset.addEventListener('click', () => {
      salaryState.ctc = 1200000;
      salaryState.years = 5;
      salaryState.joiningDate = '2021-06-01';
      salaryState.otHours = 0;
      salaryState.workingHours = 8;
      salaryState.leaveDays = 0;
      salaryState.taxRegime = 'new';
      
      if (rangeCTC) { rangeCTC.value = 1200000; numCTC.value = 1200000; }
      if (rangeYears) { rangeYears.value = 5; numYears.value = 5; }
      if (rangeLeave) { rangeLeave.value = 0; numLeave.value = 0; }
      if (numOTHours) numOTHours.value = 0;
      if (numWorkingHours) numWorkingHours.value = 8;
      if (selTaxRegime) selTaxRegime.value = 'new';
      if (dateJoining) dateJoining.value = '2021-06-01';
      
      // Update experience text in simulator view
      const joiningDateSummary = document.getElementById('joiningDateSummary');
      if (joiningDateSummary) {
        joiningDateSummary.textContent = "Continuous service is calculated automatically till today";
      }
      
      triggerPendingState();
      triggerConfetti();
      calculateAndUpdatePayroll();
    });
  }
  
  // PDF Download Trigger
  const btnExport = document.getElementById('btnExportPDF');
  if (btnExport) {
    btnExport.addEventListener('click', () => {
      window.print();
    });
  }
}

/* ==========================================================================
   CORE PAYROLL STATUTORY MATHEMATICS ENGINE
   ========================================================================== */
function calculateAndUpdatePayroll() {
  const s = salaryState;
  const monthlyCTC = s.ctc / 12;
  
  // 1. Structure salary components based on statutory optimized models
  // Basic Salary is 45% of CTC
  s.basic = (s.ctc * 0.45) / 12;
  // Dearness Allowance is 10% of Basic
  s.da = s.basic * 0.10;
  // House Rent Allowance is 40% of Basic
  s.hra = s.basic * 0.40;
  
  // PF Base Wage = Basic + DA
  const pfWage = s.basic + s.da;
  const statutoryPfWage = Math.min(15000, pfWage);
  const employerPF = statutoryPfWage * 0.12;
  const employeePF = statutoryPfWage * 0.12;
  
  // Monthly bonus reserve = 10% of Basic (annual) paid out monthly
  const monthlyBonus = s.basic * 0.10;
  
  // Statutory Gratuity Reserve (4.81% of base wages accrued monthly)
  const monthlyGratuityReserve = pfWage * 15 / (26 * 12);
  
  // 2. Solve other allowances portion dynamically
  // monthlyCTC = basic + da + hra + allowances + bonus + employerPF + employerESI + monthlyGratuity
  const fixedCore = s.basic + s.da + s.hra + monthlyBonus + employerPF + monthlyGratuityReserve;
  const baseWages = s.basic + s.da + s.hra + monthlyBonus;
  
  // If eligible for ESI (preliminary Gross <= 21,000)
  // monthlyCTC = fixedCore + allowances + (baseWages + allowances) * 0.0325
  // allowances * 1.0325 = monthlyCTC - fixedCore - baseWages * 0.0325
  const estAllowances = (monthlyCTC - fixedCore - baseWages * 0.0325) / 1.0325;
  const estGross = baseWages + estAllowances;
  
  let allowances = 0;
  let employerESI = 0;
  
  if (estGross <= 21000) {
    allowances = Math.max(0, estAllowances);
    employerESI = estGross * 0.0325;
  } else {
    allowances = Math.max(0, monthlyCTC - fixedCore);
    employerESI = 0;
  }
  
  s.allowances = allowances;
  
  // 3. Overtime hours additions
  const otHourlyRate = s.basic / (26 * s.workingHours);
  const otAmount = otHourlyRate * s.otHours * 2;
  
  // 4. LOP Leaves Deductions
  const preliminaryGross = s.basic + s.da + s.hra + s.allowances + monthlyBonus + otAmount;
  const lopDeduction = (preliminaryGross / 30) * s.leaveDays;
  
  // 5. Final Gross Salary
  const grossSalary = Math.max(0, preliminaryGross - lopDeduction);
  
  // Recalculate ESI with final Gross
  let employeeESI = 0;
  if (grossSalary <= 21000) {
    employeeESI = grossSalary * 0.0075;
    employerESI = grossSalary * 0.0325;
  } else {
    employeeESI = 0;
    employerESI = 0;
  }
  
  // 6. Gratuity Accrued target calculation
  const totalGratuityAccrued = (pfWage * 15 * s.years) / 26;
  
  // 7. TDS Projection Slab Tax
  const annualGrossProjected = grossSalary * 12;
  const annualTDS = estimateAnnualTax(annualGrossProjected, s.taxRegime);
  const monthlyTDS = annualTDS / 12;
  
  const professionalTax = grossSalary > 15000 ? 200 : 0;
  const totalDeductions = employeePF + employeeESI + monthlyTDS + professionalTax;
  const netSalary = Math.max(0, grossSalary - totalDeductions);
  
  updateUI(
    s.ctc, 
    grossSalary, 
    netSalary, 
    totalDeductions, 
    employeePF, 
    employeeESI, 
    monthlyTDS, 
    professionalTax, 
    lopDeduction,
    employerPF,
    employerESI,
    monthlyGratuityReserve,
    otAmount,
    monthlyBonus
  );
}

/**
 * Modern Indian Income Tax slabs FY 2026-27 (New Tax Regime)
 */
function estimateAnnualTax(annualGross, regime) {
  if (regime === 'zero') return 0;
  
  // Standard Deduction: ₹75,000 for New Regime, ₹50,000 for Old Regime
  const standardDeduction = regime === 'new' ? 75000 : 50000;
  const taxableIncome = Math.max(0, annualGross - standardDeduction);
  
  if (taxableIncome <= 300000) return 0;
  
  let tax = 0;
  
  if (regime === 'new') {
    // New Tax Regime Slabs FY 26-27:
    // Up to 3,00,000: NIL
    // 3,00,001 - 7,00,000: 5%
    // 7,00,001 - 10,00,000: 10%
    // 10,00,001 - 12,00,000: 15%
    // 12,00,001 - 15,00,000: 20%
    // Above 15,00,000: 30%
    // Tax rebate under Section 87A up to ₹7 Lakhs taxable income (Nil net tax).
    
    if (taxableIncome <= 700000) {
      // Rebate makes it NIL
      return 0;
    }
    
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
  } else {
    // Old Regime Simplified Estimation (slab rates with standard 80C deductions)
    // 80C deduction cap assumed at ₹1,50,000
    const netTaxableOld = Math.max(0, taxableIncome - 150000);
    
    if (netTaxableOld <= 250000) return 0;
    
    const slabsOld = [
      { limit: 250000, rate: 0.00 },
      { limit: 500000, rate: 0.05 },
      { limit: 1000000, rate: 0.20 },
      { limit: Infinity, rate: 0.30 }
    ];
    
    let tempIncome = netTaxableOld;
    let prevLimit = 0;
    
    for (let i = 0; i < slabsOld.length; i++) {
      const slab = slabsOld[i];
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
  
  // Health & Education Cess: 4% of tax
  return tax * 1.04;
}

/* ==========================================================================
   UI DRAW / RENDER PIPELINE
   ========================================================================== */
function updateUI(
  ctcAnnual, 
  gross, 
  net, 
  deductions, 
  pf, 
  esi, 
  tds, 
  pt, 
  lop,
  employerPf,
  employerEsi,
  gratuityReserve,
  otAmt,
  bonusAmt
) {
  // Format Currency Function
  const fmt = (num) => new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 2 }).format(num);
  
  // 1. Header / Dashboard Summary
  const headerNet = document.getElementById('headerNetSalary');
  if (headerNet) headerNet.textContent = fmt(net);
  
  const dashCTCEl = document.getElementById('dashCTC');
  if (dashCTCEl) dashCTCEl.textContent = fmt(ctcAnnual);
  
  const dashGrossEl = document.getElementById('dashGross');
  if (dashGrossEl) dashGrossEl.textContent = fmt(gross);
  
  const dashNetEl = document.getElementById('dashNet');
  if (dashNetEl) dashNetEl.textContent = fmt(net);
  
  const dashDeductEl = document.getElementById('dashDeductions');
  if (dashDeductEl) dashDeductEl.textContent = fmt(deductions);
  
  // Percentages trends on dashboard
  const grossPercentage = gross > 0 ? (net / gross) * 100 : 0;
  const deductPercentage = gross > 0 ? (deductions / gross) * 100 : 0;
  
  const dashNetPct = document.getElementById('dashNetPercentage');
  if (dashNetPct) dashNetPct.textContent = `${grossPercentage.toFixed(1)}% of Gross`;
  
  const dashDeductPct = document.getElementById('dashDeductionsPercentage');
  if (dashDeductPct) dashDeductPct.textContent = `${deductPercentage.toFixed(1)}% of Gross`;

  // 2. Interactive Donut Chart Render
  drawDonutChart(net, deductions, employerPf + employerEsi + gratuityReserve);
  
  // 3. Interactive Salary Slip Elements
  // Elements
  document.getElementById('slipBasic').textContent = fmt(salaryState.basic);
  document.getElementById('slipDA').textContent = fmt(salaryState.da);
  document.getElementById('slipHRA').textContent = fmt(salaryState.hra);
  document.getElementById('slipAllowances').textContent = fmt(salaryState.allowances);
  
  // Dynamic rows in pay slip
  const rowSlipBonus = document.getElementById('rowSlipBonus');
  if (bonusAmt > 0) {
    rowSlipBonus.style.display = 'flex';
    document.getElementById('slipBonus').textContent = fmt(bonusAmt);
  } else {
    rowSlipBonus.style.display = 'none';
  }
  
  const rowSlipOT = document.getElementById('rowSlipOT');
  if (otAmt > 0) {
    rowSlipOT.style.display = 'flex';
    document.getElementById('slipOT').textContent = fmt(otAmt);
  } else {
    rowSlipOT.style.display = 'none';
  }
  
  const rowSlipLOP = document.getElementById('rowSlipLOP');
  if (lop > 0) {
    rowSlipLOP.style.display = 'flex';
    document.getElementById('slipLOP').textContent = fmt(lop);
  } else {
    rowSlipLOP.style.display = 'none';
  }
  
  // Deductions
  document.getElementById('slipPF').textContent = fmt(pf);
  
  const rowSlipESI = document.getElementById('rowSlipESI');
  const slipEsiEligible = document.getElementById('slipEsiEligible');
  if (gross <= 21000) {
    rowSlipESI.style.display = 'flex';
    document.getElementById('slipESI').textContent = fmt(esi);
    if (slipEsiEligible) {
      slipEsiEligible.textContent = 'ESI Covered';
      slipEsiEligible.style.color = 'var(--emerald)';
    }
  } else {
    rowSlipESI.style.display = 'none';
    if (slipEsiEligible) {
      slipEsiEligible.textContent = 'Not Eligible (>₹21k)';
      slipEsiEligible.style.color = 'var(--text-muted)';
    }
  }
  
  document.getElementById('slipTDS').textContent = fmt(tds);
  document.getElementById('slipPT').textContent = fmt(pt);
  
  // Totals
  document.getElementById('slipGrossTotal').textContent = fmt(gross);
  document.getElementById('slipDeductionTotal').textContent = fmt(deductions);
  
  // Net banner
  const payslipNetText = document.querySelectorAll('#slipNetVal');
  payslipNetText.forEach(el => el.textContent = fmt(net));
  
  const slipNetInWords = document.getElementById('slipNetInWords');
  if (slipNetInWords) slipNetInWords.textContent = numberToWords(Math.round(net)) + ' Rupees Only';
  
  // Employer contributions section
  document.getElementById('slipEmployerPF').textContent = fmt(employerPf);
  
  const colEmployerESI = document.getElementById('colEmployerESI');
  if (gross <= 21000) {
    colEmployerESI.style.opacity = 1;
    document.getElementById('slipEmployerESI').textContent = fmt(employerEsi);
  } else {
    colEmployerESI.style.opacity = 0.3;
    document.getElementById('slipEmployerESI').textContent = fmt(0);
  }
  
  document.getElementById('slipGratuity').textContent = fmt(gratuityReserve);
  
  const slipGratuityEligible = document.getElementById('slipGratuityEligible');
  if (slipGratuityEligible) {
    if (salaryState.years >= 5) {
      slipGratuityEligible.textContent = 'Accrued & Vested';
      slipGratuityEligible.style.color = 'var(--emerald)';
    } else {
      slipGratuityEligible.textContent = 'Accruing (Unvested)';
      slipGratuityEligible.style.color = 'var(--gold)';
    }
  }
  
  // Draw Date of Joining and Total Experience in Payslip
  const slipJoiningDate = document.getElementById('slipJoiningDate');
  if (slipJoiningDate) {
    slipJoiningDate.textContent = formatDateOfJoining(salaryState.joiningDate);
  }
  
  const slipExperienceText = document.getElementById('slipExperienceText');
  if (slipExperienceText) {
    const exp = getDetailedExperience(salaryState.joiningDate);
    slipExperienceText.textContent = exp.formatted;
  }
}

/**
 * Animated SVG Donut Chart Calculation
 */
function drawDonutChart(net, deductions, benefits) {
  const total = net + deductions + benefits;
  const svg = document.getElementById('donutChartSvg');
  if (!svg || total === 0) return;
  
  const centerVal = document.getElementById('donutCenterVal');
  if (centerVal) {
    // Shorthand formatter
    const compactFmt = (num) => new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', notation: 'compact' }).format(num);
    centerVal.textContent = compactFmt(net);
  }
  
  const legendNet = document.getElementById('legendNetVal');
  const legendDeduct = document.getElementById('legendDeductVal');
  const legendBenefits = document.getElementById('legendBenefitsVal');
  
  const fmt = (num) => new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(num);
  if (legendNet) legendNet.textContent = fmt(net);
  if (legendDeduct) legendDeduct.textContent = fmt(deductions);
  if (legendBenefits) legendBenefits.textContent = fmt(benefits);
  
  const pctNet = (net / total) * 100;
  const pctDeduct = (deductions / total) * 100;
  const pctBenefits = (benefits / total) * 100;
  
  const r = 80;
  const circumference = 2 * Math.PI * r; // ~502.65
  
  const segmentNet = document.getElementById('donutSegmentNet');
  const segmentDeduct = document.getElementById('donutSegmentDeduct');
  const segmentBenefits = document.getElementById('donutSegmentBenefits');
  
  if (segmentNet && segmentDeduct && segmentBenefits) {
    // Reset dashes
    segmentNet.style.strokeDasharray = `${circumference}`;
    segmentDeduct.style.strokeDasharray = `${circumference}`;
    segmentBenefits.style.strokeDasharray = `${circumference}`;
    
    // Calculate offsets based on percentages
    const lenNet = (pctNet / 100) * circumference;
    const lenDeduct = (pctDeduct / 100) * circumference;
    const lenBenefits = (pctBenefits / 100) * circumference;
    
    segmentNet.style.strokeDashoffset = `${circumference - lenNet}`;
    
    // Deduct offset includes net length
    segmentDeduct.style.strokeDashoffset = `${circumference - lenDeduct}`;
    segmentDeduct.style.transform = `rotate(${pctNet * 3.6}deg)`;
    segmentDeduct.style.transformOrigin = '50% 50%';
    
    // Benefits offset includes net + deduct length
    segmentBenefits.style.strokeDashoffset = `${circumference - lenBenefits}`;
    segmentBenefits.style.transform = `rotate(${(pctNet + pctDeduct) * 3.6}deg)`;
    segmentBenefits.style.transformOrigin = '50% 50%';
  }
}



/* ==========================================================================
   COMPLIANCE TIMELINE CALENDAR SYSTEM
   ========================================================================== */
const complianceEvents = {
  pf: {
    day: 15,
    title: 'EPF Monthly Contribution Deposit',
    desc: 'Due on the 15th of every month. Employers must file ECR (Electronic Challan-cum-Return) and deposit 12% employee and employer share online on the EPFO Unified Portal. Penalty for delay: Damaged interest under Sec 7Q (12% p.a.) and damages under Sec 14B (up to 25% p.a.).'
  },
  esi: {
    day: 15,
    title: 'ESI Monthly Contribution Filing',
    desc: 'Due on the 15th of every month. Employers must deposit online ESI contribution challans for covered employees (Gross &le; 21k) on the ESIC Portal. Penalty for delay: 12% per annum interest for each day of default.'
  },
  tds: {
    day: 7,
    title: 'Monthly TDS Deposit (Form 281)',
    desc: 'Due on the 7th of the next month. Any income tax withheld from employees salaries (TDS under Section 192) must be credited to Central Government account via Form 281. Penalty for delay: 1.5% interest per month from date of deduction to date of actual payment.'
  },
  f16: {
    day: 14, // June 14th represents "before 15th June"
    month: 5, // June is 0-indexed month 5
    title: 'Issue of Annual Form 16 Certificate',
    desc: 'Due annually before June 15. Employers must download Part A from TRACES portal and combine with Part B (annexures) to distribute to employees for ITR filing. Penalty for delay: Statutory fine of ₹100 per day of default.'
  }
};

let currentCalYear = 2026;
let currentCalMonth = 5; // June (0-indexed)

function initComplianceCalendar() {
  const btnPrev = document.getElementById('btnCalPrev');
  const btnNext = document.getElementById('btnCalNext');
  
  if (btnPrev && btnNext) {
    btnPrev.addEventListener('click', () => {
      currentCalMonth--;
      if (currentCalMonth < 0) {
        currentCalMonth = 11;
        currentCalYear--;
      }
      renderCalendar();
    });
    
    btnNext.addEventListener('click', () => {
      currentCalMonth++;
      if (currentCalMonth > 11) {
        currentCalMonth = 0;
        currentCalYear++;
      }
      renderCalendar();
    });
  }
  
  renderCalendar();
  renderCompactTimelineDashboard();
}

function renderCalendar() {
  const monthHeader = document.getElementById('calendarMonthHeader');
  const daysGrid = document.getElementById('calendarDaysGrid');
  
  if (!monthHeader || !daysGrid) return;
  
  const months = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  monthHeader.textContent = `${months[currentCalMonth]} ${currentCalYear}`;
  
  daysGrid.innerHTML = '';
  
  // Calculate starting day of the month
  const firstDay = new Date(currentCalYear, currentCalMonth, 1).getDay();
  const totalDays = new Date(currentCalYear, currentCalMonth + 1, 0).getDate();
  
  // Inject empty starting slots for proper day-grid alignments
  for (let i = 0; i < firstDay; i++) {
    const emptyCell = document.createElement('div');
    emptyCell.className = 'cal-day empty';
    daysGrid.appendChild(emptyCell);
  }
  
  const today = new Date();
  
  // Inject the actual days
  for (let day = 1; day <= totalDays; day++) {
    const dayCell = document.createElement('div');
    dayCell.className = 'cal-day';
    dayCell.textContent = day;
    
    // Highlight today
    if (today.getDate() === day && today.getMonth() === currentCalMonth && today.getFullYear() === currentCalYear) {
      dayCell.classList.add('today');
    }
    
    // Statutory Event Flags
    let isEvent = false;
    
    // TDS due: 7th of every month
    if (day === 7) {
      dayCell.classList.add('cal-event', 'cal-event-tds');
      dayCell.setAttribute('data-evt', 'tds');
      isEvent = true;
    }
    
    // PF & ESI due: 15th of every month
    if (day === 15) {
      dayCell.classList.add('cal-event', 'cal-event-pf', 'cal-event-esi');
      dayCell.setAttribute('data-evt', 'pf-esi');
      isEvent = true;
    }
    
    // Form 16 annual timeline: June 15th (marked on 14th as "before 15th")
    if (day === 14 && currentCalMonth === 5) {
      dayCell.classList.add('cal-event', 'cal-event-f16');
      dayCell.setAttribute('data-evt', 'f16');
      isEvent = true;
    }
    
    if (isEvent) {
      dayCell.addEventListener('click', () => {
        // Highlight clicked cell
        document.querySelectorAll('.cal-day').forEach(c => c.classList.remove('selected'));
        dayCell.classList.add('selected');
        
        showCalendarEventDetail(dayCell.getAttribute('data-evt'));
      });
    }
    
    daysGrid.appendChild(dayCell);
  }
}

function showCalendarEventDetail(eventType) {
  const detailTitle = document.getElementById('calEventTitle');
  const detailDesc = document.getElementById('calEventDesc');
  
  if (!detailTitle || !detailDesc) return;
  
  if (eventType === 'tds') {
    detailTitle.textContent = `${complianceEvents.tds.title}`;
    detailDesc.textContent = complianceEvents.tds.desc;
  } else if (eventType === 'pf-esi') {
    detailTitle.innerHTML = `<span style="color: var(--neon-blue)">${complianceEvents.pf.title}</span> &amp; <span style="color: var(--neon-purple)">${complianceEvents.esi.title}</span>`;
    detailDesc.innerHTML = `
      <strong>1. ${complianceEvents.pf.title}:</strong> ${complianceEvents.pf.desc}
      <br><br>
      <strong>2. ${complianceEvents.esi.title}:</strong> ${complianceEvents.esi.desc}
    `;
  } else if (eventType === 'f16') {
    detailTitle.textContent = `${complianceEvents.f16.title}`;
    detailDesc.textContent = complianceEvents.f16.desc;
  }
}

function renderCompactTimelineDashboard() {
  const container = document.getElementById('compactTimelineList');
  if (!container) return;
  
  container.innerHTML = '';
  
  const activeAlerts = [
    { type: 'tds', title: 'TDS (Govt of India)', due: 'Due 7th June', status: 'danger', iconClass: 'tag-tds' },
    { type: 'pf', title: 'EPFO Monthly Filing', due: 'Due 15th June', status: 'warn', iconClass: 'tag-pf' },
    { type: 'esi', title: 'ESIC Contribution Challan', due: 'Due 15th June', status: 'warn', iconClass: 'tag-esi' },
    { type: 'f16', title: 'Annual Form 16 Issue', due: 'Before 15th June', status: 'normal', iconClass: 'tag-f16' }
  ];
  
  activeAlerts.forEach(alert => {
    const item = document.createElement('div');
    item.className = 'c-compact-item';
    item.innerHTML = `
      <div class="c-compact-tag ${alert.iconClass}">${alert.type.toUpperCase()}</div>
      <div class="c-compact-info">
        <h4>${alert.title}</h4>
        <p>Statutory Compliance Action</p>
      </div>
      <div class="c-compact-due status-${alert.status}">${alert.due}</div>
    `;
    
    item.addEventListener('click', () => {
      // Switch tab to calendar
      const calTabBtn = document.getElementById('btnTabCalendar');
      if (calTabBtn) {
        calTabBtn.click();
        
        // Auto-select corresponding day in calendar
        setTimeout(() => {
          let dayToSelect = 15;
          if (alert.type === 'tds') dayToSelect = 7;
          if (alert.type === 'f16') dayToSelect = 14;
          
          const days = document.querySelectorAll('.cal-day');
          days.forEach(d => {
            if (d.textContent == dayToSelect && !d.classList.contains('empty')) {
              d.click();
            }
          });
        }, 100);
      }
    });
    
    container.appendChild(item);
  });
  
  const countBadge = document.getElementById('complianceAlertCount');
  if (countBadge) {
    countBadge.textContent = `${activeAlerts.length} Active Timelines`;
  }
}

/* ==========================================================================
   PARTICLE SUCCESS CELEBRATION CONFETTI
   ========================================================================== */
function triggerConfetti() {
  const canvas = document.getElementById('confettiCanvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  
  let width = canvas.width = window.innerWidth;
  let height = canvas.height = window.innerHeight;
  
  const confetti = [];
  const colors = ['#388bfd', '#a371f7', '#2ecc71', '#e74c3c', '#f1c40f'];
  
  class Confetto {
    constructor() {
      this.x = Math.random() * width;
      this.y = Math.random() * -height - 20;
      this.size = Math.random() * 8 + 5;
      this.color = colors[Math.floor(Math.random() * colors.length)];
      this.speed = Math.random() * 4 + 3;
      this.angle = Math.random() * 360;
      this.spinSpeed = Math.random() * 5 - 2.5;
    }
    
    update() {
      this.y += this.speed;
      this.angle += this.spinSpeed;
    }
    
    draw() {
      ctx.save();
      ctx.translate(this.x, this.y);
      ctx.rotate((this.angle * Math.PI) / 180);
      ctx.fillStyle = this.color;
      ctx.fillRect(-this.size / 2, -this.size / 2, this.size, this.size);
      ctx.restore();
    }
  }
  
  for (let i = 0; i < 80; i++) {
    confetti.push(new Confetto());
  }
  
  let animationFrameId;
  let duration = 180; // 3 seconds at 60fps
  
  function runConfetti() {
    ctx.clearRect(0, 0, width, height);
    
    let allFinished = true;
    for (let i = 0; i < confetti.length; i++) {
      confetti[i].update();
      confetti[i].draw();
      if (confetti[i].y < height) {
        allFinished = false;
      }
    }
    
    duration--;
    if (!allFinished && duration > 0) {
      animationFrameId = requestAnimationFrame(runConfetti);
    } else {
      ctx.clearRect(0, 0, width, height);
      cancelAnimationFrame(animationFrameId);
    }
  }
  
  runConfetti();
}

/* ==========================================================================
   AUXILIARY UTILITIES (CURRENCY CONVERSION TO TEXT WORDS)
   ========================================================================== */
function numberToWords(num) {
  if (num === 0) return 'Zero';
  
  const singleDigits = ['', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine'];
  const teenDigits = ['Ten', 'Eleven', 'Twelve', 'Thirteen', 'Fourteen', 'Fifteen', 'Sixteen', 'Seventeen', 'Eighteen', 'Nineteen'];
  const doubleDigits = ['', '', 'Twenty', 'Thirty', 'Forty', 'Fifty', 'Sixty', 'Seventy', 'Eighty', 'Ninety'];
  
  function getIndianWords(n) {
    let str = '';
    if (n >= 10000000) { // Crore
      str += getIndianWords(Math.floor(n / 10000000)) + ' Crore ';
      n %= 10000000;
    }
    if (n >= 100000) { // Lakh
      str += getIndianWords(Math.floor(n / 100000)) + ' Lakh ';
      n %= 100000;
    }
    if (n >= 1000) { // Thousand
      str += getIndianWords(Math.floor(n / 1000)) + ' Thousand ';
      n %= 1000;
    }
    if (n >= 100) { // Hundred
      str += getIndianWords(Math.floor(n / 100)) + ' Hundred ';
      n %= 100;
    }
    if (n > 0) {
      if (n < 10) {
        str += singleDigits[n];
      } else if (n < 20) {
        str += teenDigits[n - 10];
      } else {
        str += doubleDigits[Math.floor(n / 10)];
        if (n % 10 > 0) {
          str += ' ' + singleDigits[n % 10];
        }
      }
    }
    return str.trim();
  }
  
  return getIndianWords(num);
}

/* ==========================================================================
   DATE OF JOINING & DETAILED EXPERIENCE CALCULATOR HELPERS
   ========================================================================== */
function getDetailedExperience(joiningDateStr) {
  const joinDate = new Date(joiningDateStr);
  const today = new Date(); // Dynamic current date
  
  if (isNaN(joinDate.getTime()) || joinDate > today) {
    return { years: 0, months: 0, days: 0, decimalYears: 0, formatted: "0 Yrs, 0 Mos, 0 Days" };
  }
  
  let years = today.getFullYear() - joinDate.getFullYear();
  let months = today.getMonth() - joinDate.getMonth();
  let days = today.getDate() - joinDate.getDate();
  
  if (days < 0) {
    months--;
    // Get number of days in the previous month
    const prevMonth = new Date(today.getFullYear(), today.getMonth(), 0);
    days += prevMonth.getDate();
  }
  
  if (months < 0) {
    years--;
    months += 12;
  }
  
  // Calculate exact decimal years (highly accurate experience approximation for math calculations)
  const diffTime = Math.abs(today - joinDate);
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  const decimalYears = Math.round((diffDays / 365.25) * 10) / 10;
  
  let formatted = `${years} Yrs`;
  if (months > 0) formatted += `, ${months} Mos`;
  if (days > 0) formatted += `, ${days} Days`;
  
  return { years, months, days, decimalYears, formatted };
}

function formatDateOfJoining(dateStr) {
  const d = new Date(dateStr);
  if (isNaN(d.getTime())) return dateStr;
  const day = String(d.getDate()).padStart(2, '0');
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const month = months[d.getMonth()];
  const year = d.getFullYear();
  return `${day}-${month}-${year}`;
}

/* ==========================================================================
   GLASS MODE TOGGLER MANAGER
   ========================================================================== */
function initGlassModeManager() {
  const toggler = document.getElementById('glassToggler');
  if (!toggler) return;
  
  const label = toggler.querySelector('.gt-label');
  
  // Load initial glass mode state from localStorage
  const savedState = localStorage.getItem('payroll-glass-mode') || 'on';
  
  if (savedState === 'off') {
    document.body.classList.add('glass-mode-off');
    if (label) label.textContent = 'Glass Mode: OFF';
  } else {
    document.body.classList.remove('glass-mode-off');
    if (label) label.textContent = 'Glass Mode: ON';
  }
  
toggler.addEventListener('click', () => {
    const isOff = document.body.classList.contains('glass-mode-off');
    if (isOff) {
      document.body.classList.remove('glass-mode-off');
      localStorage.setItem('payroll-glass-mode', 'on');
      if (label) label.textContent = 'Glass Mode: ON';
    } else {
      document.body.classList.add('glass-mode-off');
      localStorage.setItem('payroll-glass-mode', 'off');
      if (label) label.textContent = 'Glass Mode: OFF';
    }
    
    // Animate button bounce
    toggler.style.transform = 'scale(0.95)';
    setTimeout(() => {
      toggler.style.transform = 'scale(1)';
    }, 100);
  });
}

/* ==========================================================================
   SMART GENERATOR TAB CONTROLS & PARSING
   ========================================================================== */
let uploadedFileName = "";

function initSmartGenerator() {
  let detectedCompany = "standard";
  const dropZone = document.getElementById('dropZone');
  const dropZoneWrapper = document.getElementById('dropZoneWrapper');
  const dropZoneText = document.getElementById('dropZoneText');
  const genFileInput = document.getElementById('genFileInput');
  const scanningOverlay = document.getElementById('scanningOverlay');
  const numGenCTC = document.getElementById('numGenCTC');
  const rangeGenCTC = document.getElementById('rangeGenCTC');
  const genTemplateSelect = document.getElementById('genTemplateSelect');
  const btnGenerateMatched = document.getElementById('btnGenerateMatched');
  const genPayslipPlaceholder = document.getElementById('genPayslipPlaceholder');
  const genPayslipResult = document.getElementById('genPayslipResult');
  const genPayslipActions = document.getElementById('genPayslipActions');
  const btnDownloadGenerated = document.getElementById('btnDownloadGenerated');
  const uploadStatusText = document.getElementById('uploadStatusText');

  if (!dropZone || !genFileInput) return;

  // 1. Sync Generator CTC inputs (Number & Range)
  if (numGenCTC && rangeGenCTC) {
    numGenCTC.addEventListener('input', () => {
      let val = parseInt(numGenCTC.value) || 0;
      val = Math.max(120000, Math.min(10000000, val));
      rangeGenCTC.value = val;
    });

    rangeGenCTC.addEventListener('input', () => {
      numGenCTC.value = rangeGenCTC.value;
    });
  }

  // 2. Drag & Drop Upload Zone events
  dropZone.addEventListener('dragover', (e) => {
    e.preventDefault();
    dropZoneWrapper.classList.add('dragover');
  });

  dropZone.addEventListener('dragleave', () => {
    dropZoneWrapper.classList.remove('dragover');
  });

  dropZone.addEventListener('drop', (e) => {
    e.preventDefault();
    dropZoneWrapper.classList.remove('dragover');
    const files = e.dataTransfer.files;
    if (files.length > 0) {
      handleUploadedSlip(files[0]);
    }
  });

  dropZone.addEventListener('click', () => {
    genFileInput.click();
  });

  genFileInput.addEventListener('change', (e) => {
    const files = e.target.files;
    if (files.length > 0) {
      handleUploadedSlip(files[0]);
    }
  });

  // 3. Handle file upload and brand detection
  function handleUploadedSlip(file) {
    uploadedFileName = file.name;
    dropZoneWrapper.classList.add('uploaded');
    
    const sizeKB = Math.round(file.size / 1024);
    dropZoneText.innerHTML = `<strong>Uploaded:</strong> ${file.name} (${sizeKB} KB) <br><span class="browse-link" style="font-size:11px; margin-top:4px; display:inline-block;">Change file</span>`;
    
    // Scan file name to auto-detect company template style
    const fnLower = file.name.toLowerCase();
    detectedCompany = "standard";

    if (fnLower.includes("tcs") || fnLower.includes("tata") || fnLower.includes("navy")) {
      detectedCompany = "navy";
    } else if (fnLower.includes("infosys") || fnLower.includes("infy") || fnLower.includes("sky")) {
      detectedCompany = "sky";
    } else if (fnLower.includes("wipro") || fnLower.includes("emerald")) {
      detectedCompany = "emerald";
    } else if (fnLower.includes("cognizant") || fnLower.includes("cts") || fnLower.includes("cog") || fnLower.includes("slate")) {
      detectedCompany = "slate";
    }

    // Auto-update dropdown selector to reflect detection
    if (genTemplateSelect) {
      genTemplateSelect.value = detectedCompany;
    }

    if (uploadStatusText) {
      if (detectedCompany !== "standard") {
        uploadStatusText.innerHTML = `<span style="color:var(--emerald); font-weight:700;">✔ File Loaded. Detected ${detectedCompany.toUpperCase()} template style!</span>`;
      } else {
        uploadStatusText.innerHTML = `<span style="color:var(--emerald); font-weight:700;">✔ File Loaded. Ready to generate payslip!</span>`;
      }
    }
  }

  // 4. Clicking "Analyze & Generate Matched Payslip"
  btnGenerateMatched.addEventListener('click', () => {
    const ctcVal = parseInt(numGenCTC.value) || 1200000;
    const selectedCompany = genTemplateSelect ? genTemplateSelect.value : detectedCompany;

    // Show laser scanner animation overlay
    if (scanningOverlay) {
      scanningOverlay.classList.add('active');
    }

    setTimeout(() => {
      // Hide scanner overlay
      if (scanningOverlay) {
        scanningOverlay.classList.remove('active');
      }

      // Perform statutory Indian payroll calculation
      const data = calculateSalaryData(ctcVal);

      // Render brand matched payslip HTML
      renderCompanyPayslip(selectedCompany, data);

      // Hide placeholder empty state and reveal results
      if (genPayslipPlaceholder) genPayslipPlaceholder.style.display = "none";
      if (genPayslipResult) genPayslipResult.style.display = "block";
      if (genPayslipActions) genPayslipActions.style.display = "flex";

      // Trigger confetti celebration
      if (typeof triggerConfetti === 'function') {
        triggerConfetti();
      }
    }, 1800);
  });

  // 5. Download Matched Statement (Direct isolated Print helper)
  if (btnDownloadGenerated) {
    btnDownloadGenerated.addEventListener('click', () => {
      const selectedCompany = genTemplateSelect ? genTemplateSelect.value : detectedCompany;
      document.body.classList.add('printing-generator');
      document.body.classList.add('company-' + selectedCompany);
      window.print();
      setTimeout(() => {
        document.body.classList.remove('printing-generator');
        document.body.classList.remove('company-' + selectedCompany);
      }, 500);
    });
  }

  // 6. Reset Generator Button
  const btnResetGenerator = document.getElementById('btnResetGenerator');
  if (btnResetGenerator) {
    btnResetGenerator.addEventListener('click', () => {
      // Reset dropzone wrapper styling & labels
      if (dropZoneWrapper) {
        dropZoneWrapper.className = "dropzone-wrapper";
      }
      if (dropZoneText) {
        dropZoneText.innerHTML = `Drag &amp; drop your payslip here, or <span class="browse-link">browse</span>`;
      }
      if (uploadStatusText) {
        uploadStatusText.innerHTML = "Supported formats: PDF, PNG, JPG (e.g. upload a template slip to auto-detect brand layout)";
      }
      
      // Empty input variables
      uploadedFileName = "";
      if (genFileInput) genFileInput.value = "";
      
      // Reset sliders and numeric CTC inputs to 1.2L default
      if (numGenCTC) numGenCTC.value = 1200000;
      if (rangeGenCTC) rangeGenCTC.value = 1200000;
      detectedCompany = "standard";
      if (genTemplateSelect) genTemplateSelect.value = "standard";
      
      // Hide results and toggle placeholder back to view
      if (genPayslipResult) genPayslipResult.style.display = "none";
      if (genPayslipActions) genPayslipActions.style.display = "none";
      if (genPayslipPlaceholder) genPayslipPlaceholder.style.display = "flex";
      
      // Reset custom styling class on preview container
      const previewArea = document.getElementById('genPayslipPreviewArea');
      if (previewArea) {
        previewArea.className = "gen-payslip-preview-area";
      }
      
      // Fun visual confirmation confetti
      if (typeof triggerConfetti === 'function') {
        triggerConfetti();
      }
    });
  }
}

/**
 * Pure Mathematical Compliance Solver clone for Custom CTC input
 */
function calculateSalaryData(ctc) {
  const monthlyCTC = ctc / 12;
  
  // Basic Salary is 45% of CTC
  const basic = (ctc * 0.45) / 12;
  // Dearness Allowance is 10% of Basic
  const da = basic * 0.10;
  // House Rent Allowance is 40% of Basic
  const hra = basic * 0.40;
  
  // PF Base Wage = Basic + DA
  const pfWage = basic + da;
  const statutoryPfWage = Math.min(15000, pfWage);
  const employerPF = statutoryPfWage * 0.12;
  const employeePF = statutoryPfWage * 0.12;
  
  // Monthly bonus reserve = 10% of Basic (annual) paid out monthly
  const monthlyBonus = basic * 0.10;
  
  // Statutory Gratuity Reserve (4.81% of base wages accrued monthly)
  const monthlyGratuityReserve = pfWage * 15 / (26 * 12);
  
  const fixedCore = basic + da + hra + monthlyBonus + employerPF + monthlyGratuityReserve;
  const baseWages = basic + da + hra + monthlyBonus;
  
  const estAllowances = (monthlyCTC - fixedCore - baseWages * 0.0325) / 1.0325;
  const estGross = baseWages + estAllowances;
  
  let allowances = 0;
  let employerESI = 0;
  
  if (estGross <= 21000) {
    allowances = Math.max(0, estAllowances);
    employerESI = estGross * 0.0325;
  } else {
    allowances = Math.max(0, monthlyCTC - fixedCore);
    employerESI = 0;
  }
  
  const preliminaryGross = basic + da + hra + allowances + monthlyBonus;
  const grossSalary = Math.max(0, preliminaryGross);
  
  // Recalculate ESI with final Gross
  let employeeESI = 0;
  if (grossSalary <= 21000) {
    employeeESI = grossSalary * 0.0075;
    employerESI = grossSalary * 0.0325;
  } else {
    employeeESI = 0;
    employerESI = 0;
  }
  
  // TDS Projection Slab Tax (New Tax Regime FY 26-27)
  const annualGrossProjected = grossSalary * 12;
  const annualTDS = estimateAnnualTax(annualGrossProjected, 'new');
  const monthlyTDS = annualTDS / 12;
  
  const professionalTax = grossSalary > 15000 ? 200 : 0;
  const totalDeductions = employeePF + employeeESI + monthlyTDS + professionalTax;
  const netSalary = Math.max(0, grossSalary - totalDeductions);
  
  return {
    basic,
    da,
    hra,
    allowances,
    monthlyBonus,
    grossSalary,
    employeePF,
    employerPF,
    employeeESI,
    employerESI,
    monthlyGratuityReserve,
    monthlyTDS,
    professionalTax,
    totalDeductions,
    netSalary
  };
}

/**
 * Dynamic Template Injector & Company Styles skinner
 */
function renderCompanyPayslip(company, data) {
  const fmt = (num) => new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 2 }).format(num);
  const container = document.getElementById('genPayslipResult');
  if (!container) return;
  
  // Map company names to clean text
  const companyNames = {
    standard: "INDIAN PAYROLL COMPLIANCE CALCULATOR",
    navy: "CLASSIC NAVY ENTERPRISES",
    sky: "CRISP SKY SOLUTIONS",
    emerald: "MODERN EMERALD LIMITED",
    slate: "SLATE SLATE TECHNOLOGIES"
  };
  
  const taglines = {
    standard: "Statutory Earnings and Deduction Statement",
    navy: "Classic Navy Style // Corporate Salary Statement",
    sky: "Crisp Sky Style // Pay and Allowances Statement",
    emerald: "Modern Emerald Style // Monthly Salary Statement",
    slate: "Slate Slate Style // Statutory Compensation Statement"
  };
  
  const companyName = companyNames[company] || companyNames.standard;
  const tagline = taglines[company] || taglines.standard;
  
  // Clear any existing class on the parent preview area and apply current company class
  const previewArea = document.getElementById('genPayslipPreviewArea');
  if (previewArea) {
    previewArea.className = "gen-payslip-preview-area company-" + company;
  }
  
  // Render full payslip card matching standard payslip template
  container.innerHTML = `
    <div class="glass-panel salary-slip-card">
      <div class="slip-watermark">CONFIDENTIAL</div>
      
      <!-- Payslip Header -->
      <div class="slip-header">
        <div class="slip-comp-details">
          ${company === 'standard' ? `
            <div class="slip-logo-wrapper" style="margin-bottom: 15px;">
              <svg class="s3-logo-svg" viewBox="0 0 260 165" fill="none" xmlns="http://www.w3.org/2000/svg" style="max-height: 80px; width: auto; display: block;">
                <text x="15" y="70" font-family="'Space Grotesk', sans-serif" font-size="76" font-weight="800" fill="#003cd2">S</text>
                <text x="65" y="70" font-family="'Space Grotesk', sans-serif" font-size="76" font-weight="800" fill="#ff6c02">3</text>
                <circle cx="168" cy="25" r="10" fill="var(--logo-silhouette)" />
                <path d="M132 37 C144 33 156 33 164 33 C172 33 178 37 184 41 C190 45 201 37 207 25 C204 34 204 43 198 50 C192 57 177 74 157 77 C145 79 136 62 132 37 Z" fill="var(--logo-silhouette)" />
                <path d="M211 12 L214 18 L221 18.5 L216 23 L217 30 L212 27 L207 30 L208 23 L203 18.5 L210 18 Z" fill="#ff6c02" />
                <text x="125" y="112" font-family="'Plus Jakarta Sans', sans-serif" font-size="12" font-weight="800" fill="var(--logo-primary)" text-anchor="middle" letter-spacing="0.5">INDIAN PAYROLL</text>
                <text x="125" y="128" font-family="'Plus Jakarta Sans', sans-serif" font-size="11.5" font-weight="800" fill="var(--logo-primary)" text-anchor="middle" letter-spacing="0.5">COMPLIANCE CALCULATOR</text>
                <text x="125" y="150" font-family="'Plus Jakarta Sans', sans-serif" font-size="9" font-weight="700" text-anchor="middle" letter-spacing="0.5">
                  <tspan fill="var(--logo-primary)">LEARN</tspan>
                  <tspan fill="#ff6c02"> • </tspan>
                  <tspan fill="#ff6c02">GROW</tspan>
                  <tspan fill="var(--logo-primary)"> • </tspan>
                  <tspan fill="var(--logo-primary)">SUCCEED</tspan>
                </text>
              </svg>
            </div>
          ` : ''}
          <h3>${companyName}</h3>
          <p>${tagline}</p>
        </div>
        <div class="slip-month-details">
          <span class="slip-month-lbl">PAYROLL CYCLE</span>
          <span class="slip-month-val">MAY 2026</span>
        </div>
      </div>

      <!-- Employee Summary Row -->
      <div class="slip-meta-row">
        <div class="sm-col">
          <span class="sm-lbl">Date of Joining:</span>
          <span class="sm-val">01-Jun-2021</span>
        </div>
        <div class="sm-col">
          <span class="sm-lbl">Total Experience:</span>
          <span class="sm-val">4 Yrs, 11 Mos, 29 Days</span>
        </div>
        <div class="sm-col">
          <span class="sm-lbl">ESI Eligibility:</span>
          <span class="sm-val">${data.grossSalary <= 21000 ? "Covered" : "Not Covered"}</span>
        </div>
        <div class="sm-col print-hide">
          <span class="sm-lbl">Gratuity Accrual:</span>
          <span class="sm-val">Eligible</span>
        </div>
      </div>

      <!-- Earnings vs Deductions Split Layout -->
      <div class="slip-details-grid">
        <!-- Earnings -->
        <div class="slip-earnings-pane">
          <h4 class="pane-title">EARNINGS (Monthly)</h4>
          <div class="slip-row">
            <span>Basic Salary</span>
            <span class="slip-amount">${fmt(data.basic)}</span>
          </div>
          <div class="slip-row">
            <span>Dearness Allowance (DA)</span>
            <span class="slip-amount">${fmt(data.da)}</span>
          </div>
          <div class="slip-row">
            <span>House Rent Allowance (HRA)</span>
            <span class="slip-amount">${fmt(data.hra)}</span>
          </div>
          <div class="slip-row">
            <span>Other Allowances</span>
            <span class="slip-amount">${fmt(data.allowances)}</span>
          </div>
          <div class="slip-row">
            <span>Accrued Bonus (Monthly Equivalent)</span>
            <span class="slip-amount font-green">${fmt(data.monthlyBonus)}</span>
          </div>
        </div>

        <!-- Deductions -->
        <div class="slip-deductions-pane">
          <h4 class="pane-title">STATUTORY DEDUCTIONS</h4>
          <div class="slip-row">
            <span>Employee Provident Fund (PF) (12%)</span>
            <span class="slip-amount font-red">${fmt(data.employeePF)}</span>
          </div>
          <div class="slip-row">
            <span>Employee State Insurance (ESI) (0.75%)</span>
            <span class="slip-amount font-red">${fmt(data.employeeESI)}</span>
          </div>
          <div class="slip-row">
            <span>Tax Deducted at Source (TDS)</span>
            <span class="slip-amount font-red">${fmt(data.monthlyTDS)}</span>
          </div>
          <div class="slip-row">
            <span>Professional Tax (PT)</span>
            <span class="slip-amount font-red">${fmt(data.professionalTax)}</span>
          </div>
        </div>
      </div>

      <!-- Totals row -->
      <div class="slip-totals-row">
        <div class="total-block">
          <span class="tb-lbl">GROSS EARNINGS</span>
          <span class="tb-val">${fmt(data.grossSalary)}</span>
        </div>
        <div class="total-block">
          <span class="tb-lbl">TOTAL DEDUCTIONS</span>
          <span class="tb-val font-red">${fmt(data.totalDeductions)}</span>
        </div>
      </div>

      <!-- Net Salary Callout -->
      <div class="slip-net-banner">
        <div class="net-banner-left">
          <span class="net-lbl">NET TAKE-HOME SALARY</span>
          <span class="net-words">${numberToWords(Math.round(data.netSalary))} Rupees Only</span>
        </div>
        <div class="net-banner-right">
          <span>${fmt(data.netSalary)}</span>
        </div>
      </div>

      <!-- Employer accruals -->
      <div class="slip-employer-accruals">
        <h4 class="pane-title" style="border-bottom:none; margin-bottom:8px; padding-bottom:0;">EMPLOYER STATUTORY BENEFIT ACCRUALS</h4>
        <div class="accrual-row-grid">
          <div class="acc-col">
            <span class="acc-lbl">Employer PF Contribution (12%):</span>
            <span class="acc-val">${fmt(data.employerPF)}</span>
          </div>
          <div class="acc-col">
            <span class="acc-lbl">Employer ESI Contribution (3.25%):</span>
            <span class="acc-val">${fmt(data.employerESI)}</span>
          </div>
          <div class="acc-col">
            <span class="acc-lbl">Gratuity Accrual (Reserve):</span>
            <span class="acc-val">${fmt(data.monthlyGratuityReserve)}</span>
          </div>
        </div>
      </div>

      <!-- Slip Footer -->
      <div class="slip-footer">
        <p>This is a computer-generated brand-matched statutory statement computed under Indian Income Tax Slabs &amp; Statutory Acts.</p>
        <p style="margin-top: 5px; font-weight: 600; color: var(--neon-blue);">Statement verified and optimized by S3 Skill Nation Payroll Engine</p>
      </div>
    </div>
  `;
}

