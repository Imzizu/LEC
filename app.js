/**
 * Equitime - Life Energy Labor Time Per Use Calculator
 * Core Logic, State Management, Realtime Math & Micro-interactions
 */

(() => {
  'use strict';

  // =========================================================================
  // State Management
  // =========================================================================
  const state = {
    currency: '$',
    itemName: 'Designer Wool Coat',
    price: 380,
    wage: 35,
    usageMode: 'frequency', // 'frequency' or 'direct'
    frequencyCount: 60,
    frequencyPeriod: 'yearly', // 'daily', 'weekly', 'monthly', 'yearly'
    lifespanYears: 4,
    directUses: 240,
    isCalculated: false,
    theme: localStorage.getItem('equitime_theme') || 'dark',
    savedItems: JSON.parse(localStorage.getItem('equitime_saved') || '[]'),
    compareActive: false,
    compareB: {
      name: 'Fast Fashion Coat',
      price: 95,
      uses: 30
    }
  };

  // Presets Definition
  const PRESETS = {
    espresso: {
      name: 'Specialty Espresso Machine',
      price: 650,
      wage: 35,
      mode: 'frequency',
      freqCount: 2,
      freqPeriod: 'daily',
      lifespan: 4,
      directUses: 2920
    },
    smartphone: {
      name: 'Flagship Smartphone',
      price: 1100,
      wage: 35,
      mode: 'frequency',
      freqCount: 15,
      freqPeriod: 'daily',
      lifespan: 3,
      directUses: 16425
    },
    coat: {
      name: 'Designer Wool Coat',
      price: 380,
      wage: 35,
      mode: 'frequency',
      freqCount: 60,
      freqPeriod: 'yearly',
      lifespan: 4,
      directUses: 240
    },
    chair: {
      name: 'Ergonomic Office Chair',
      price: 750,
      wage: 35,
      mode: 'frequency',
      freqCount: 250,
      freqPeriod: 'yearly',
      lifespan: 5,
      directUses: 1250
    },
    shoes: {
      name: 'Formal Gala Shoes',
      price: 220,
      wage: 35,
      mode: 'direct',
      freqCount: 1,
      freqPeriod: 'yearly',
      lifespan: 4,
      directUses: 4
    },
    headphones: {
      name: 'Noise-Cancelling Headphones',
      price: 350,
      wage: 35,
      mode: 'frequency',
      freqCount: 200,
      freqPeriod: 'yearly',
      lifespan: 3,
      directUses: 600
    }
  };

  // =========================================================================
  // DOM Element Selectors
  // =========================================================================
  const elements = {
    // Theme & Currency
    html: document.documentElement,
    themeSelect: document.getElementById('theme-select'),
    currencySelect: document.getElementById('currency-select'),
    currencySymbols: document.querySelectorAll('.currency-symbol'),

    // Preset chips
    presetChips: document.querySelectorAll('.preset-chip'),

    // Main Inputs
    calcForm: document.getElementById('calc-form'),
    itemNameInput: document.getElementById('item-name'),
    itemPriceInput: document.getElementById('item-price'),
    itemPriceSlider: document.getElementById('item-price-slider'),
    hourlyWageInput: document.getElementById('hourly-wage'),
    hourlyWageSlider: document.getElementById('hourly-wage-slider'),
    resetInputsBtn: document.getElementById('reset-inputs-btn'),
    stepperButtons: document.querySelectorAll('.stepper-btn'),

    // Calculate Button & State Containers
    calculateBtn: document.getElementById('calculate-btn'),
    calculateBtnLabel: document.getElementById('calculate-btn-label'),
    awaitingCalcState: document.getElementById('awaiting-calc-state'),
    revealedResultsWrap: document.getElementById('revealed-results-wrap'),
    resultsStatusSubtitle: document.getElementById('results-status-subtitle'),
    paramPreviewName: document.getElementById('param-preview-name'),
    paramPreviewPrice: document.getElementById('param-preview-price'),
    paramPreviewWage: document.getElementById('param-preview-wage'),

    // Wage Helper
    wageHelperToggle: document.getElementById('wage-helper-toggle'),
    wageHelperBox: document.getElementById('wage-helper-box'),
    helperSalaryInput: document.getElementById('helper-annual-salary'),
    helperHoursInput: document.getElementById('helper-weekly-hours'),
    helperCalculatedWage: document.getElementById('helper-calculated-wage'),
    applySalaryWageBtn: document.getElementById('apply-salary-wage-btn'),

    // Usage Mode Tabs & Controls
    tabCalculator: document.getElementById('tab-calculator'),
    tabDirect: document.getElementById('tab-direct'),
    usageFreqPanel: document.getElementById('usage-frequency-mode'),
    usageDirectPanel: document.getElementById('usage-direct-mode'),
    freqCountInput: document.getElementById('freq-count'),
    freqPeriodSelect: document.getElementById('freq-period'),
    lifespanInput: document.getElementById('lifespan-years'),
    calculatedUsesPreview: document.getElementById('calculated-uses-preview'),
    directUsesInput: document.getElementById('direct-uses-input'),
    directUsesSlider: document.getElementById('direct-uses-slider'),

    // Results Display
    resultMinutes: document.getElementById('result-minutes'),
    resultHumanized: document.getElementById('result-humanized'),
    verdictTag: document.getElementById('verdict-tag'),
    meterBarFill: document.getElementById('meter-bar-fill'),
    perspectiveText: document.getElementById('perspective-text'),

    // Breakdown Cards
    resultLifeHours: document.getElementById('result-life-hours'),
    resultWorkdaysEquiv: document.getElementById('result-workdays-equiv'),
    resultCostPerUse: document.getElementById('result-cost-per-use'),
    resultTotalUsesDisplay: document.getElementById('result-total-uses-display'),
    resultEfficiencyRatio: document.getElementById('result-efficiency-ratio'),
    resultUtilityDesc: document.getElementById('result-utility-desc'),
    resultBreakevenUses: document.getElementById('result-breakeven-uses'),
    resultBreakevenDesc: document.getElementById('result-breakeven-desc'),

    // Formula Math Step Box
    mathNumerator: document.getElementById('math-numerator'),
    mathDenominator: document.getElementById('math-denominator'),
    mathResult: document.getElementById('math-result'),
    inspectFormulaBtn: document.getElementById('inspect-formula-btn'),

    // Comparison Mode
    toggleCompareBtn: document.getElementById('toggle-compare-btn'),
    closeCompareBtn: document.getElementById('close-compare-btn'),
    compareWorkspace: document.getElementById('compare-workspace'),
    compareNameA: document.getElementById('compare-name-a'),
    comparePriceA: document.getElementById('compare-price-a'),
    compareUsesA: document.getElementById('compare-uses-a'),
    compareTimeA: document.getElementById('compare-time-a'),
    compareBName: document.getElementById('compare-b-name'),
    compareBPrice: document.getElementById('compare-b-price'),
    compareBUses: document.getElementById('compare-b-uses'),
    compareCostB: document.getElementById('compare-cost-b'),
    compareTimeB: document.getElementById('compare-time-b'),
    compareVerdict: document.getElementById('compare-verdict'),

    // Shelf & Saved
    saveItemBtn: document.getElementById('save-item-btn'),
    shelfDrawerToggle: document.getElementById('history-drawer-toggle'),
    shelfDrawer: document.getElementById('shelf-drawer'),
    closeShelfBtn: document.getElementById('close-shelf-btn'),
    shelfBackdrop: document.getElementById('shelf-backdrop'),
    shelfItemsList: document.getElementById('shelf-items-list'),
    emptyShelfMessage: document.getElementById('empty-shelf-message'),
    savedBadgeCount: document.getElementById('saved-badge-count'),
    clearAllShelfBtn: document.getElementById('clear-all-shelf-btn'),
    exportShelfJsonBtn: document.getElementById('export-shelf-json-btn'),

    // Export Card & Toasts
    shareCardBtn: document.getElementById('share-card-btn'),
    exportCanvas: document.getElementById('export-canvas'),
    toastContainer: document.getElementById('toast-container')
  };

  // =========================================================================
  // Core Calculation Formula
  // =========================================================================
  /**
   * Labor Time Per Use (Minutes) = (Life Energy Cost in Hours / Total Uses) * 60
   * Where Life Energy Cost in Hours = Price / Hourly Wage
   */
  function calculateMetrics() {
    const price = Math.max(0.01, parseFloat(state.price) || 0.01);
    const wage = Math.max(0.01, parseFloat(state.wage) || 0.01);
    
    // Calculate total uses based on mode
    let totalUses = 1;
    if (state.usageMode === 'frequency') {
      const count = Math.max(1, parseFloat(state.frequencyCount) || 1);
      const lifespan = Math.max(0.01, parseFloat(state.lifespanYears) || 1);
      let multiplier = 1;

      switch (state.frequencyPeriod) {
        case 'daily':
          multiplier = 365.25;
          break;
        case 'weekly':
          multiplier = 52.14;
          break;
        case 'monthly':
          multiplier = 12;
          break;
        case 'yearly':
        default:
          multiplier = 1;
          break;
      }
      totalUses = Math.max(1, Math.round(count * multiplier * lifespan));
    } else {
      totalUses = Math.max(1, Math.round(parseFloat(state.directUses) || 1));
    }

    // 1. Life Energy in Hours
    const lifeEnergyHours = price / wage;

    // 2. Exact Formula: Labor Time Per Use in Minutes
    const laborTimePerUseMinutes = (lifeEnergyHours / totalUses) * 60;

    // 3. Financial Cost Per Use
    const financialCostPerUse = price / totalUses;

    // 4. Sub-1-minute break-even uses (where labor time per use <= 1.00 min)
    const breakEvenUses = Math.ceil(lifeEnergyHours * 60);

    // 5. Workdays equivalent (8-hour workdays)
    const workdaysEquiv = lifeEnergyHours / 8;

    // 6. Verdict summary
    let verdict = { label: 'High Utility', isWarning: false, isDanger: false };
    if (laborTimePerUseMinutes <= 1.0) {
      verdict = { label: 'Micro-Labor', isWarning: false, isDanger: false };
    } else if (laborTimePerUseMinutes <= 5.0) {
      verdict = { label: 'Moderate Cost', isWarning: false, isDanger: false };
    } else if (laborTimePerUseMinutes <= 20.0) {
      verdict = { label: 'Significant Labor', isWarning: true, isDanger: false };
    } else {
      verdict = { label: 'High Burden', isWarning: false, isDanger: true };
    }

    return {
      price,
      wage,
      totalUses,
      lifeEnergyHours,
      laborTimePerUseMinutes,
      financialCostPerUse,
      breakEvenUses,
      workdaysEquiv,
      verdict
    };
  }

  // =========================================================================
  // Formatting Helpers
  // =========================================================================
  function formatMinutes(minutes) {
    if (minutes < 0.01) return '<0.01';
    if (minutes < 10) return minutes.toFixed(2);
    if (minutes < 100) return minutes.toFixed(1);
    return Math.round(minutes).toString();
  }

  function formatHumanTime(minutes) {
    if (minutes < 1) {
      const seconds = Math.round(minutes * 60);
      return `≈ ${seconds} second${seconds === 1 ? '' : 's'} of work per use`;
    }
    if (minutes < 60) {
      const mins = Math.floor(minutes);
      const secs = Math.round((minutes - mins) * 60);
      if (secs === 0) return `≈ ${mins} minute${mins === 1 ? '' : 's'} of work per use`;
      return `≈ ${mins} min ${secs} sec of work per use`;
    }
    const hours = (minutes / 60).toFixed(1);
    return `≈ ${hours} hours of dedicated work per use`;
  }

  function formatCurrency(amount) {
    const sym = state.currency;
    if (amount < 0.01) return `${sym}<0.01`;
    if (amount >= 1000) {
      return `${sym}${amount.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
    }
    return `${sym}${amount.toFixed(2)}`;
  }

  // =========================================================================
  // UI Render, Calculations & State Transitions
  // =========================================================================
  function onParamChange() {
    const metrics = calculateMetrics();

    // Update Awaiting Preview Card
    elements.paramPreviewName.textContent = state.itemName || 'Purchase';
    elements.paramPreviewPrice.textContent = formatCurrency(metrics.price);
    elements.paramPreviewWage.textContent = `${formatCurrency(metrics.wage)}/hr`;

    // Update Frequency badge
    if (state.usageMode === 'frequency') {
      elements.calculatedUsesPreview.textContent = metrics.totalUses.toLocaleString();
    }

    // Update Currency labels
    elements.currencySymbols.forEach(el => {
      el.textContent = state.currency;
    });

    // If already calculated, invite recalculation
    if (state.isCalculated) {
      elements.calculateBtn.classList.add('is-dirty');
      elements.calculateBtnLabel.textContent = '⚡ Recalculate Labor Time';
      elements.resultsStatusSubtitle.textContent = 'Inputs modified — Click calculate to reveal new results';
    }
  }

  function performCalculation(animate = true) {
    state.isCalculated = true;
    const metrics = calculateMetrics();

    // Toggle States
    elements.awaitingCalcState.classList.add('hidden');
    elements.revealedResultsWrap.classList.remove('hidden');

    // Reset button state
    elements.calculateBtn.classList.remove('is-dirty');
    elements.calculateBtnLabel.textContent = 'Calculate Labor Time';
    elements.resultsStatusSubtitle.textContent = 'Derived from the exact life energy formula.';

    // 1. Update Primary Result with count-up animation
    if (animate) {
      animateCountUp(elements.resultMinutes, 0, metrics.laborTimePerUseMinutes, 500);
    } else {
      elements.resultMinutes.textContent = formatMinutes(metrics.laborTimePerUseMinutes);
    }
    elements.resultHumanized.textContent = formatHumanTime(metrics.laborTimePerUseMinutes);

    // 2. Update Verdict & Callout
    updateVerdictAndMeter(metrics);

    // 3. Update Breakdown Cards
    elements.resultLifeHours.textContent = metrics.lifeEnergyHours >= 100 
      ? Math.round(metrics.lifeEnergyHours) 
      : metrics.lifeEnergyHours.toFixed(2);

    elements.resultWorkdaysEquiv.innerHTML = `Equivalent to <strong>${metrics.workdaysEquiv.toFixed(1)} full work days</strong> (at 8h/day).`;
    elements.resultCostPerUse.textContent = formatCurrency(metrics.financialCostPerUse);
    elements.resultTotalUsesDisplay.textContent = metrics.totalUses.toLocaleString();

    // Utility & Efficiency Ratio
    const score = Math.max(1, Math.min(99, Math.round(100 - (metrics.laborTimePerUseMinutes / 10) * 100)));
    elements.resultEfficiencyRatio.textContent = `${score}%`;

    // Break-even
    elements.resultBreakevenUses.textContent = metrics.breakEvenUses.toLocaleString();
    if (metrics.totalUses >= metrics.breakEvenUses) {
      elements.resultBreakevenDesc.innerHTML = `<span style="color:var(--accent-emerald-light);">✓ Already achieved &lt;1 min per use!</span>`;
    } else {
      const remaining = metrics.breakEvenUses - metrics.totalUses;
      elements.resultBreakevenDesc.innerHTML = `Reach &lt;1 min of labor with <strong>${remaining.toLocaleString()}</strong> more uses.`;
    }

    // 4. Update Math Formula Display
    elements.mathNumerator.innerHTML = `${metrics.lifeEnergyHours.toFixed(2)} hrs <span style="font-size:0.7em;opacity:0.8;">(${formatCurrency(metrics.price)} ÷ ${formatCurrency(metrics.wage)}/h)</span>`;
    elements.mathDenominator.innerHTML = `${metrics.totalUses.toLocaleString()} uses <span style="font-size:0.7em;opacity:0.8;">(N<sub>total</sub>)</span>`;
    elements.mathResult.textContent = `${formatMinutes(metrics.laborTimePerUseMinutes)} min`;

    // 5. Update Comparison if active
    if (state.compareActive) {
      updateComparisonUI(metrics);
    }

    // 6. Smooth scroll to results on mobile viewports so output is immediately visible
    if (animate && window.innerWidth < 960) {
      setTimeout(() => {
        const resultsCard = document.getElementById('primary-results-card');
        if (resultsCard) {
          resultsCard.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        }
      }, 100);
    }
  }

  function animateCountUp(element, start, end, duration) {
    let startTimestamp = null;
    const step = (timestamp) => {
      if (!startTimestamp) startTimestamp = timestamp;
      const progress = Math.min((timestamp - startTimestamp) / duration, 1);
      // Ease out cubic: 1 - (1 - t)^3
      const easeOut = 1 - Math.pow(1 - progress, 3);
      const current = start + (end - start) * easeOut;
      element.textContent = formatMinutes(current);
      if (progress < 1) {
        window.requestAnimationFrame(step);
      } else {
        element.textContent = formatMinutes(end);
      }
    };
    window.requestAnimationFrame(step);
  }

  function updateVerdictAndMeter(metrics) {
    const mins = metrics.laborTimePerUseMinutes;
    const name = state.itemName || 'this item';
    const tag = elements.verdictTag;
    const fill = elements.meterBarFill;
    const text = elements.perspectiveText;

    // Meter Bar Width (Logarithmic scale for nice visuals up to 30 mins)
    const meterPercentage = Math.min(100, Math.max(4, (Math.log10(mins + 0.1) + 1) * 35));
    fill.style.width = `${meterPercentage}%`;

    if (mins <= 1.0) {
      tag.className = 'verdict-tag';
      tag.textContent = '⚡ Micro-Labor: High Utility';
      text.innerHTML = `Every time you use <strong>${escapeHtml(name)}</strong>, you exchange only <strong>${formatHumanTime(mins).replace('≈ ', '')}</strong>. Excellent life energy investment!`;
    } else if (mins <= 5.0) {
      tag.className = 'verdict-tag';
      tag.textContent = '⚖️ Moderate Life Cost';
      text.innerHTML = `Using <strong>${escapeHtml(name)}</strong> costs about <strong>${formatMinutes(mins)} minutes</strong> of work each time. Balanced and practical.`;
    } else if (mins <= 20.0) {
      tag.className = 'verdict-tag warning';
      tag.textContent = '⚠️ Significant Labor Per Use';
      text.innerHTML = `Each use represents <strong>${formatMinutes(mins)} minutes</strong> of your work time. Consider if higher frequency or lower cost is feasible.`;
    } else {
      tag.className = 'verdict-tag danger';
      tag.textContent = '🚨 High Burden: Rare Luxury';
      text.innerHTML = `At <strong>${formatMinutes(mins)} minutes</strong> of labor per use, this item requires heavy personal time investment. Best suited for high emotional value or rare occasions.`;
    }
  }

  function updateComparisonUI(metricsA) {
    elements.compareNameA.textContent = state.itemName || 'Option A';
    elements.comparePriceA.textContent = formatCurrency(metricsA.price);
    elements.compareUsesA.textContent = metricsA.totalUses.toLocaleString();
    elements.compareTimeA.textContent = `${formatMinutes(metricsA.laborTimePerUseMinutes)} min`;

    const wage = Math.max(0.01, parseFloat(state.wage) || 35);
    const priceB = Math.max(0.01, parseFloat(state.compareB.price) || 1);
    const usesB = Math.max(1, Math.round(parseFloat(state.compareB.uses) || 1));
    const costPerUseB = priceB / usesB;
    const lifeHoursB = priceB / wage;
    const laborTimeB = (lifeHoursB / usesB) * 60;

    elements.compareCostB.textContent = formatCurrency(costPerUseB);
    elements.compareTimeB.textContent = `${formatMinutes(laborTimeB)} min`;

    if (metricsA.laborTimePerUseMinutes < laborTimeB) {
      const diff = (((laborTimeB - metricsA.laborTimePerUseMinutes) / laborTimeB) * 100).toFixed(0);
      elements.compareVerdict.innerHTML = `🎉 <strong>${escapeHtml(state.itemName || 'Option A')}</strong> saves <strong>${diff}% of life energy per use</strong> compared to Option B!`;
      elements.compareVerdict.style.borderColor = 'var(--accent-emerald)';
    } else if (metricsA.laborTimePerUseMinutes > laborTimeB) {
      const diff = (((metricsA.laborTimePerUseMinutes - laborTimeB) / metricsA.laborTimePerUseMinutes) * 100).toFixed(0);
      elements.compareVerdict.innerHTML = `💡 <strong>${escapeHtml(state.compareB.name || 'Option B')}</strong> is <strong>${diff}% more life-energy efficient per use</strong>!`;
      elements.compareVerdict.style.borderColor = 'var(--accent-amber)';
    } else {
      elements.compareVerdict.innerHTML = `Both options have identical labor time per use.`;
    }
  }

  // =========================================================================
  // Input Binding & Event Handlers
  // =========================================================================
  function setupEventListeners() {
    // Calculate Button Trigger
    elements.calculateBtn.addEventListener('click', () => {
      performCalculation(true);
      showToast('Calculated Life Energy Cost!');
    });

    // Form enter submission
    elements.calcForm.addEventListener('submit', (e) => {
      e.preventDefault();
      performCalculation(true);
    });

    // Theme selector
    if (elements.themeSelect) {
      elements.themeSelect.addEventListener('change', (e) => {
        setTheme(e.target.value);
      });
    }

    // Currency selector
    elements.currencySelect.addEventListener('change', (e) => {
      state.currency = e.target.value;
      onParamChange();
      if (state.isCalculated) performCalculation(false);
      showToast(`Currency changed to ${state.currency}`);
    });

    // Item Name
    elements.itemNameInput.addEventListener('input', (e) => {
      state.itemName = e.target.value;
      onParamChange();
    });

    // Price sync (Input <-> Slider)
    elements.itemPriceInput.addEventListener('input', (e) => {
      const val = parseFloat(e.target.value) || 0;
      state.price = val;
      elements.itemPriceSlider.value = Math.min(3000, val);
      clearActivePreset();
      onParamChange();
    });

    elements.itemPriceSlider.addEventListener('input', (e) => {
      const val = parseFloat(e.target.value);
      state.price = val;
      elements.itemPriceInput.value = val;
      clearActivePreset();
      onParamChange();
    });

    // Wage sync (Input <-> Slider)
    elements.hourlyWageInput.addEventListener('input', (e) => {
      const val = parseFloat(e.target.value) || 0;
      state.wage = val;
      elements.hourlyWageSlider.value = Math.min(200, val);
      onParamChange();
    });

    elements.hourlyWageSlider.addEventListener('input', (e) => {
      const val = parseFloat(e.target.value);
      state.wage = val;
      elements.hourlyWageInput.value = val;
      onParamChange();
    });

    // Quick Stepper Buttons (+50, -50)
    elements.stepperButtons.forEach(btn => {
      btn.addEventListener('click', () => {
        const step = parseFloat(btn.dataset.step);
        let newPrice = Math.max(1, (parseFloat(state.price) || 0) + step);
        state.price = newPrice;
        elements.itemPriceInput.value = newPrice;
        elements.itemPriceSlider.value = Math.min(3000, newPrice);
        clearActivePreset();
        onParamChange();
      });
    });

    // Wage Helper Toggle & Calc
    elements.wageHelperToggle.addEventListener('click', () => {
      elements.wageHelperBox.classList.toggle('hidden');
    });

    const updateHelperCalculated = () => {
      const sal = parseFloat(elements.helperSalaryInput.value) || 0;
      const hrs = parseFloat(elements.helperHoursInput.value) || 40;
      if (sal > 0 && hrs > 0) {
        const calcWage = sal / (hrs * 52);
        elements.helperCalculatedWage.textContent = `${state.currency}${calcWage.toFixed(2)}`;
      }
    };

    elements.helperSalaryInput.addEventListener('input', updateHelperCalculated);
    elements.helperHoursInput.addEventListener('input', updateHelperCalculated);

    elements.applySalaryWageBtn.addEventListener('click', () => {
      const sal = parseFloat(elements.helperSalaryInput.value) || 0;
      const hrs = parseFloat(elements.helperHoursInput.value) || 40;
      if (sal > 0) {
        const calcWage = +(sal / (hrs * 52)).toFixed(2);
        state.wage = calcWage;
        elements.hourlyWageInput.value = calcWage;
        elements.hourlyWageSlider.value = Math.min(200, calcWage);
        elements.wageHelperBox.classList.add('hidden');
        showToast(`Updated wage to ${state.currency}${calcWage}/hr`);
        onParamChange();
      }
    });

    // Usage Mode Tabs (Frequency vs Direct)
    elements.tabCalculator.addEventListener('click', () => {
      setUsageMode('frequency');
    });

    elements.tabDirect.addEventListener('click', () => {
      setUsageMode('direct');
    });

    // Frequency inputs
    elements.freqCountInput.addEventListener('input', (e) => {
      state.frequencyCount = parseFloat(e.target.value) || 1;
      onParamChange();
    });

    elements.freqPeriodSelect.addEventListener('change', (e) => {
      state.frequencyPeriod = e.target.value;
      onParamChange();
    });

    elements.lifespanInput.addEventListener('input', (e) => {
      state.lifespanYears = parseFloat(e.target.value) || 1;
      onParamChange();
    });

    // Direct count inputs
    elements.directUsesInput.addEventListener('input', (e) => {
      const val = parseFloat(e.target.value) || 1;
      state.directUses = val;
      elements.directUsesSlider.value = Math.min(2000, val);
      onParamChange();
    });

    elements.directUsesSlider.addEventListener('input', (e) => {
      const val = parseFloat(e.target.value);
      state.directUses = val;
      elements.directUsesInput.value = val;
      onParamChange();
    });

    // Reset button
    elements.resetInputsBtn.addEventListener('click', resetToDefault);

    // Preset chips
    elements.presetChips.forEach(chip => {
      chip.addEventListener('click', () => {
        const presetKey = chip.dataset.preset;
        loadPreset(presetKey);
      });
    });

    // Formula inspect scroll
    elements.inspectFormulaBtn.addEventListener('click', () => {
      document.querySelector('.formula-box').scrollIntoView({ behavior: 'smooth', block: 'center' });
    });

    // Comparison Toggle
    elements.toggleCompareBtn.addEventListener('click', toggleCompareMode);
    elements.closeCompareBtn.addEventListener('click', toggleCompareMode);

    elements.compareBName.addEventListener('input', (e) => {
      state.compareB.name = e.target.value;
      if (state.isCalculated) updateComparisonUI(calculateMetrics());
    });
    elements.compareBPrice.addEventListener('input', (e) => {
      state.compareB.price = parseFloat(e.target.value) || 0;
      if (state.isCalculated) updateComparisonUI(calculateMetrics());
    });
    elements.compareBUses.addEventListener('input', (e) => {
      state.compareB.uses = parseFloat(e.target.value) || 1;
      if (state.isCalculated) updateComparisonUI(calculateMetrics());
    });

    // Shelf / Saved Items Handlers
    elements.shelfDrawerToggle.addEventListener('click', openShelfDrawer);
    elements.closeShelfBtn.addEventListener('click', closeShelfDrawer);
    elements.shelfBackdrop.addEventListener('click', closeShelfDrawer);
    elements.saveItemBtn.addEventListener('click', saveCurrentItemToShelf);
    elements.clearAllShelfBtn.addEventListener('click', clearAllShelf);
    elements.exportShelfJsonBtn.addEventListener('click', exportShelfDataJSON);

    // Share Card Canvas Generator
    elements.shareCardBtn.addEventListener('click', generateAndDownloadShareCard);
  }

  // =========================================================================
  // Usage Mode Controller
  // =========================================================================
  function setUsageMode(mode) {
    state.usageMode = mode;
    if (mode === 'frequency') {
      elements.tabCalculator.classList.add('active');
      elements.tabCalculator.setAttribute('aria-selected', 'true');
      elements.tabDirect.classList.remove('active');
      elements.tabDirect.setAttribute('aria-selected', 'false');

      elements.usageFreqPanel.classList.remove('hidden');
      elements.usageDirectPanel.classList.add('hidden');
    } else {
      elements.tabDirect.classList.add('active');
      elements.tabDirect.setAttribute('aria-selected', 'true');
      elements.tabCalculator.classList.remove('active');
      elements.tabCalculator.setAttribute('aria-selected', 'false');

      elements.usageDirectPanel.classList.remove('hidden');
      elements.usageFreqPanel.classList.add('hidden');
    }
    onParamChange();
  }

  // =========================================================================
  // Presets Controller
  // =========================================================================
  function loadPreset(key) {
    const preset = PRESETS[key];
    if (!preset) return;

    state.itemName = preset.name;
    state.price = preset.price;
    state.wage = preset.wage;
    state.usageMode = preset.mode;
    state.frequencyCount = preset.freqCount;
    state.frequencyPeriod = preset.freqPeriod;
    state.lifespanYears = preset.lifespan;
    state.directUses = preset.directUses;

    // Update DOM Form Controls
    elements.itemNameInput.value = state.itemName;
    elements.itemPriceInput.value = state.price;
    elements.itemPriceSlider.value = Math.min(3000, state.price);
    elements.hourlyWageInput.value = state.wage;
    elements.hourlyWageSlider.value = Math.min(200, state.wage);

    elements.freqCountInput.value = state.frequencyCount;
    elements.freqPeriodSelect.value = state.frequencyPeriod;
    elements.lifespanInput.value = state.lifespanYears;

    elements.directUsesInput.value = state.directUses;
    elements.directUsesSlider.value = Math.min(2000, state.directUses);

    setUsageMode(preset.mode);

    // Highlight active chip
    elements.presetChips.forEach(c => c.classList.remove('active'));
    const selectedChip = document.querySelector(`[data-preset="${key}"]`);
    if (selectedChip) selectedChip.classList.add('active');

    showToast(`Loaded ${preset.name}. Click Calculate to reveal!`);
    onParamChange();
  }

  function clearActivePreset() {
    elements.presetChips.forEach(c => c.classList.remove('active'));
  }

  function resetToDefault() {
    loadPreset('coat');
    showToast('Reset to default values');
  }

  // =========================================================================
  // Theme Management
  // =========================================================================
  function getThemeDisplayName(themeKey) {
    if (elements.themeSelect) {
      const opt = elements.themeSelect.querySelector(`option[value="${themeKey}"]`);
      if (opt) return opt.textContent.trim();
    }
    return themeKey.charAt(0).toUpperCase() + themeKey.slice(1);
  }

  function setTheme(themeName) {
    if (!themeName) return;
    elements.html.setAttribute('data-theme', themeName);
    state.theme = themeName;
    localStorage.setItem('equitime_theme', themeName);

    if (elements.themeSelect && elements.themeSelect.value !== themeName) {
      elements.themeSelect.value = themeName;
    }

    const themeColors = {
      'dark': '#090c10',
      'light': '#fcfcfd',
      'neo-brutalism': '#fffdf5',
      'cyberpunk': '#0b0217',
      'terminal': '#020703',
      'nordic': '#0b1320',
      'sunset': '#150a21',
      'forest': '#05130a',
      'parchment': '#f5efeb'
    };
    const metaThemeColor = document.getElementById('meta-theme-color');
    if (metaThemeColor && themeColors[themeName]) {
      metaThemeColor.setAttribute('content', themeColors[themeName]);
    }

    showToast(`Switched theme to ${getThemeDisplayName(themeName)}`);
  }

  // =========================================================================
  // Compare Mode Toggle
  // =========================================================================
  function toggleCompareMode() {
    state.compareActive = !state.compareActive;
    if (state.compareActive) {
      elements.compareWorkspace.classList.remove('hidden');
      elements.compareWorkspace.scrollIntoView({ behavior: 'smooth' });
      elements.toggleCompareBtn.classList.add('active');
    } else {
      elements.compareWorkspace.classList.add('hidden');
      elements.toggleCompareBtn.classList.remove('active');
    }
    updateUI();
  }

  // =========================================================================
  // Shelf / Saved Purchases Logic
  // =========================================================================
  function saveCurrentItemToShelf() {
    const metrics = calculateMetrics();
    const item = {
      id: Date.now().toString(),
      date: new Date().toLocaleDateString(),
      name: state.itemName || 'Untitled Purchase',
      price: metrics.price,
      wage: metrics.wage,
      currency: state.currency,
      totalUses: metrics.totalUses,
      lifeEnergyHours: metrics.lifeEnergyHours,
      laborTimePerUseMinutes: metrics.laborTimePerUseMinutes,
      financialCostPerUse: metrics.financialCostPerUse,
      config: {
        mode: state.usageMode,
        freqCount: state.frequencyCount,
        freqPeriod: state.frequencyPeriod,
        lifespan: state.lifespanYears,
        directUses: state.directUses
      }
    };

    state.savedItems.unshift(item);
    saveShelfToLocalStorage();
    renderShelfList();
    updateSavedBadge();
    showToast(`Saved "${item.name}" to shelf!`);
  }

  function renderShelfList() {
    const list = elements.shelfItemsList;
    list.innerHTML = '';

    if (state.savedItems.length === 0) {
      elements.emptyShelfMessage.style.display = 'block';
      list.appendChild(elements.emptyShelfMessage);
      return;
    }

    elements.emptyShelfMessage.style.display = 'none';

    state.savedItems.forEach(item => {
      const card = document.createElement('div');
      card.className = 'shelf-item-card';
      card.innerHTML = `
        <div class="shelf-item-top">
          <div class="shelf-item-name">${escapeHtml(item.name)}</div>
          <button class="shelf-delete-btn" data-id="${item.id}" title="Remove from shelf">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
          </button>
        </div>
        <div class="shelf-stats-row">
          <span>${item.currency || '$'}${item.price.toFixed(2)} • ${item.totalUses.toLocaleString()} uses</span>
          <span class="shelf-time-highlight">${formatMinutes(item.laborTimePerUseMinutes)} min / use</span>
        </div>
        <button class="shelf-load-btn" data-id="${item.id}">Load into Calculator</button>
      `;

      card.querySelector('.shelf-delete-btn').addEventListener('click', () => {
        deleteShelfItem(item.id);
      });

      card.querySelector('.shelf-load-btn').addEventListener('click', () => {
        loadItemFromShelf(item);
      });

      list.appendChild(card);
    });
  }

  function deleteShelfItem(id) {
    state.savedItems = state.savedItems.filter(i => i.id !== id);
    saveShelfToLocalStorage();
    renderShelfList();
    updateSavedBadge();
    showToast('Removed item from shelf');
  }

  function clearAllShelf() {
    if (state.savedItems.length === 0) return;
    if (confirm('Clear all saved items from shelf?')) {
      state.savedItems = [];
      saveShelfToLocalStorage();
      renderShelfList();
      updateSavedBadge();
      showToast('Shelf cleared');
    }
  }

  function loadItemFromShelf(item) {
    state.itemName = item.name;
    state.price = item.price;
    state.wage = item.wage || state.wage;
    state.currency = item.currency || state.currency;
    elements.currencySelect.value = state.currency;

    if (item.config) {
      state.usageMode = item.config.mode || 'frequency';
      state.frequencyCount = item.config.freqCount || 1;
      state.frequencyPeriod = item.config.freqPeriod || 'yearly';
      state.lifespanYears = item.config.lifespan || 1;
      state.directUses = item.config.directUses || item.totalUses;
    } else {
      state.usageMode = 'direct';
      state.directUses = item.totalUses;
    }

    elements.itemNameInput.value = state.itemName;
    elements.itemPriceInput.value = state.price;
    elements.itemPriceSlider.value = Math.min(3000, state.price);
    elements.hourlyWageInput.value = state.wage;
    elements.hourlyWageSlider.value = Math.min(200, state.wage);

    elements.freqCountInput.value = state.frequencyCount;
    elements.freqPeriodSelect.value = state.frequencyPeriod;
    elements.lifespanInput.value = state.lifespanYears;

    elements.directUsesInput.value = state.directUses;
    elements.directUsesSlider.value = Math.min(2000, state.directUses);

    setUsageMode(state.usageMode);
    closeShelfDrawer();
    showToast(`Loaded "${item.name}"`);
    performCalculation(true);
  }

  function saveShelfToLocalStorage() {
    localStorage.setItem('equitime_saved', JSON.stringify(state.savedItems));
  }

  function updateSavedBadge() {
    elements.savedBadgeCount.textContent = state.savedItems.length.toString();
  }

  function openShelfDrawer() {
    renderShelfList();
    elements.shelfDrawer.classList.add('open');
    elements.shelfDrawer.setAttribute('aria-hidden', 'false');
  }

  function closeShelfDrawer() {
    elements.shelfDrawer.classList.remove('open');
    elements.shelfDrawer.setAttribute('aria-hidden', 'true');
  }

  function exportShelfDataJSON() {
    if (state.savedItems.length === 0) {
      showToast('Shelf is empty, nothing to export.');
      return;
    }
    const blob = new Blob([JSON.stringify(state.savedItems, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `equitime-purchases-${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('Exported shelf data to JSON');
  }

  // =========================================================================
  // Shareable Image Card Canvas Exporter
  // =========================================================================
  function generateAndDownloadShareCard() {
    const canvas = elements.exportCanvas;
    const ctx = canvas.getContext('2d');
    const metrics = calculateMetrics();

    // Read active theme tokens for canvas
    const isNeoBrutalist = state.theme === 'neo-brutalism';
    const isCleanMinimal = state.theme === 'light';
    const isParchment = state.theme === 'parchment';
    const isTerminal = state.theme === 'terminal';
    const isForest = state.theme === 'forest';
    const computedStyles = getComputedStyle(document.documentElement);
    const bgPrimary = isNeoBrutalist ? '#FFFDF5' : (isCleanMinimal ? '#FCFCFD' : (isParchment ? '#F5EFEB' : (isTerminal ? '#020703' : (isForest ? '#05130A' : (computedStyles.getPropertyValue('--bg-primary').trim() || '#090C10')))));
    const bgSecondary = isNeoBrutalist ? '#F6F0DD' : (isCleanMinimal ? '#F4F5F7' : (isParchment ? '#EBDCC9' : (isTerminal ? '#061108' : (isForest ? '#0A2113' : (computedStyles.getPropertyValue('--bg-secondary').trim() || '#151C28')))));
    const textPrimary = isNeoBrutalist ? '#000000' : (isCleanMinimal ? '#09090B' : (isParchment ? '#2A1B12' : (isTerminal ? '#D1FAE5' : (isForest ? '#F0FDF4' : (computedStyles.getPropertyValue('--text-primary').trim() || '#FFFFFF')))));
    const textSecondary = isNeoBrutalist ? '#18181B' : (isCleanMinimal ? '#475569' : (isParchment ? '#5C3A21' : (isTerminal ? '#86EFAC' : (isForest ? '#A7F3D0' : (computedStyles.getPropertyValue('--text-secondary').trim() || '#94A3B8')))));
    const textMuted = isNeoBrutalist ? '#3F3F46' : (isCleanMinimal ? '#64748B' : (isParchment ? '#8A5A2B' : (isTerminal ? '#4ADE80' : (isForest ? '#34D399' : (computedStyles.getPropertyValue('--text-muted').trim() || '#64748B')))));
    const accentEmerald = isNeoBrutalist ? '#FFE600' : (isCleanMinimal ? '#059669' : (isParchment ? '#2D5A27' : (isTerminal ? '#4AF626' : (isForest ? '#10B981' : (computedStyles.getPropertyValue('--accent-emerald').trim() || '#10B981')))));
    const accentCyan = isNeoBrutalist ? '#00F0FF' : (isCleanMinimal ? '#0284C7' : (isParchment ? '#C59B27' : (isTerminal ? '#22C55E' : (isForest ? '#34D399' : (computedStyles.getPropertyValue('--accent-cyan-light').trim() || '#38BDF8')))));
    const bgCard = isNeoBrutalist ? '#FFE600' : (isCleanMinimal ? '#F8FAFC' : (isParchment ? '#FAF6EE' : (isTerminal ? '#07120A' : (isForest ? '#092114' : (computedStyles.getPropertyValue('--bg-card').trim() || 'rgba(30, 41, 59, 0.6)')))));
    const borderMedium = isNeoBrutalist ? '#000000' : (isCleanMinimal ? '#E2E8F0' : (isParchment ? '#D6C4A5' : (isTerminal ? 'rgba(74, 246, 38, 0.4)' : (isForest ? 'rgba(52, 211, 153, 0.3)' : (computedStyles.getPropertyValue('--border-medium').trim() || 'rgba(255, 255, 255, 0.1)')))));

    if (isNeoBrutalist) {
      // Neo-Brutalist Canvas Background
      ctx.fillStyle = '#FFFDF5';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Draw outer bold border
      ctx.strokeStyle = '#000000';
      ctx.lineWidth = 6;
      ctx.strokeRect(3, 3, canvas.width - 6, canvas.height - 6);

      // Header sticker badge
      ctx.fillStyle = '#FFE600';
      ctx.fillRect(40, 26, 260, 28);
      ctx.strokeStyle = '#000000';
      ctx.lineWidth = 2.5;
      ctx.strokeRect(40, 26, 260, 28);

      ctx.fillStyle = '#000000';
      ctx.font = '800 12px "JetBrains Mono", monospace';
      ctx.fillText('⚡ EQUITIME // LIFE ENERGY', 52, 45);

      // Purchase Title
      ctx.fillStyle = '#000000';
      ctx.font = '900 28px "Outfit", sans-serif';
      ctx.fillText(state.itemName || 'Item Purchase', 40, 92);

      // Purchase Details pill
      ctx.fillStyle = '#18181B';
      ctx.font = '600 15px "Plus Jakarta Sans", sans-serif';
      ctx.fillText(`${formatCurrency(metrics.price)} @ ${formatCurrency(metrics.wage)}/hr wage  •  ${metrics.totalUses.toLocaleString()} total lifetime uses`, 40, 126);

      // Main Hero Box Shadow (Solid black offset)
      ctx.fillStyle = '#000000';
      ctx.fillRect(46, 166, 720, 180);

      // Main Hero Box Fill
      ctx.fillStyle = '#FFE600';
      ctx.fillRect(40, 160, 720, 180);
      ctx.strokeStyle = '#000000';
      ctx.lineWidth = 3.5;
      ctx.strokeRect(40, 160, 720, 180);

      // Result Label
      ctx.fillStyle = '#000000';
      ctx.font = '900 13px "Plus Jakarta Sans", sans-serif';
      ctx.fillText('LABOR TIME PER USE', 68, 198);

      // Verdict Stamp
      const verdict = metrics.verdict;
      ctx.fillStyle = verdict.isWarning ? '#FF9F1C' : (verdict.isDanger ? '#FF3366' : '#74F096');
      ctx.fillRect(570, 180, 160, 32);
      ctx.strokeRect(570, 180, 160, 32);
      ctx.fillStyle = verdict.isDanger ? '#FFFFFF' : '#000000';
      ctx.font = '800 12px "Outfit", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(verdict.label.toUpperCase(), 650, 201);
      ctx.textAlign = 'left';

      // Big Highlight Number
      ctx.fillStyle = '#000000';
      ctx.font = '900 68px "Outfit", sans-serif';
      ctx.fillText(formatMinutes(metrics.laborTimePerUseMinutes), 68, 275);

      ctx.fillStyle = '#000000';
      ctx.font = '800 24px "Plus Jakarta Sans", sans-serif';
      const textWidth = ctx.measureText(formatMinutes(metrics.laborTimePerUseMinutes)).width;
      ctx.fillText('minutes', 78 + textWidth, 275);

      // Humanized Subtitle
      ctx.fillStyle = '#000000';
      ctx.font = '700 15px "Plus Jakarta Sans", sans-serif';
      ctx.fillText(`≈ ${formatHumanTime(metrics.laborTimePerUseMinutes)} of work per use`, 68, 312);

      // Footer Formula Breakdown box
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(40, 365, 720, 80);
      ctx.strokeStyle = '#000000';
      ctx.lineWidth = 2.5;
      ctx.strokeRect(40, 365, 720, 80);

      ctx.fillStyle = '#000000';
      ctx.font = '700 13px "JetBrains Mono", monospace';
      ctx.fillText(`Formula: (${metrics.lifeEnergyHours.toFixed(2)} Life Hours ÷ ${metrics.totalUses} Uses) × 60 = ${formatMinutes(metrics.laborTimePerUseMinutes)} min`, 56, 395);
      ctx.fillText(`Cost: ${formatCurrency(metrics.financialCostPerUse)} / use  |  Total Energy: ${metrics.lifeEnergyHours.toFixed(1)} hrs work (${metrics.workdaysEquiv.toFixed(1)} workdays)`, 56, 425);
    } else if (isCleanMinimal) {
      // Clean Minimal Canvas Background
      ctx.fillStyle = '#FCFCFD';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Clean subtle outer border
      ctx.strokeStyle = '#E2E8F0';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(1, 1, canvas.width - 2, canvas.height - 2);

      // Accent hairline top
      ctx.fillStyle = '#09090B';
      ctx.fillRect(0, 0, canvas.width, 4);

      // Brand Watermark
      ctx.fillStyle = '#64748B';
      ctx.font = '600 13px "Plus Jakarta Sans", sans-serif';
      ctx.fillText('EQUITIME • LIFE ENERGY CALCULATOR', 40, 48);

      // Purchase Title
      ctx.fillStyle = '#09090B';
      ctx.font = '700 30px "Outfit", sans-serif';
      ctx.fillText(state.itemName || 'Item Purchase', 40, 96);

      // Purchase Details
      ctx.fillStyle = '#475569';
      ctx.font = '500 15px "Plus Jakarta Sans", sans-serif';
      ctx.fillText(`${formatCurrency(metrics.price)} @ ${formatCurrency(metrics.wage)}/hr wage  •  ${metrics.totalUses.toLocaleString()} total lifetime uses`, 40, 130);

      // Big Hero Result Box
      ctx.fillStyle = '#F8FAFC';
      ctx.strokeStyle = '#E2E8F0';
      ctx.lineWidth = 1;
      ctx.beginPath();
      if (typeof ctx.roundRect === 'function') {
        ctx.roundRect(40, 160, 720, 180, 14);
      } else {
        ctx.rect(40, 160, 720, 180);
      }
      ctx.fill();
      ctx.stroke();

      // Result Label
      ctx.fillStyle = '#64748B';
      ctx.font = '700 12px "Plus Jakarta Sans", sans-serif';
      ctx.fillText('LABOR TIME PER USE', 68, 200);

      // Verdict Pill
      const verdict = metrics.verdict;
      ctx.fillStyle = verdict.isWarning ? '#FFFBEB' : (verdict.isDanger ? '#FFF1F2' : '#ECFDF5');
      ctx.strokeStyle = verdict.isWarning ? '#FDE68A' : (verdict.isDanger ? '#FECDD3' : '#A7F3D0');
      ctx.lineWidth = 1;
      ctx.beginPath();
      if (typeof ctx.roundRect === 'function') {
        ctx.roundRect(580, 182, 148, 28, 999);
      } else {
        ctx.rect(580, 182, 148, 28);
      }
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = verdict.isWarning ? '#B45309' : (verdict.isDanger ? '#BE123C' : '#047857');
      ctx.font = '700 12px "Plus Jakarta Sans", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(verdict.label, 654, 201);
      ctx.textAlign = 'left';

      // Big Highlight Number
      ctx.fillStyle = '#059669';
      ctx.font = '800 64px "Outfit", sans-serif';
      ctx.fillText(formatMinutes(metrics.laborTimePerUseMinutes), 68, 275);

      ctx.fillStyle = '#64748B';
      ctx.font = '600 24px "Plus Jakarta Sans", sans-serif';
      const textWidth = ctx.measureText(formatMinutes(metrics.laborTimePerUseMinutes)).width;
      ctx.fillText('minutes', 78 + textWidth, 275);

      // Humanized Subtitle
      ctx.fillStyle = '#1E293B';
      ctx.font = '600 15px "Plus Jakarta Sans", sans-serif';
      ctx.fillText(`≈ ${formatHumanTime(metrics.laborTimePerUseMinutes)} of work per use`, 68, 312);

      // Footer Formula Breakdown box
      ctx.fillStyle = '#FFFFFF';
      ctx.strokeStyle = '#E2E8F0';
      ctx.lineWidth = 1;
      ctx.beginPath();
      if (typeof ctx.roundRect === 'function') {
        ctx.roundRect(40, 365, 720, 80, 12);
      } else {
        ctx.rect(40, 365, 720, 80);
      }
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#475569';
      ctx.font = '600 13px "JetBrains Mono", monospace';
      ctx.fillText(`Formula: (${metrics.lifeEnergyHours.toFixed(2)} Life Hours ÷ ${metrics.totalUses} Uses) × 60 = ${formatMinutes(metrics.laborTimePerUseMinutes)} min`, 56, 395);
      ctx.fillText(`Financial Cost: ${formatCurrency(metrics.financialCostPerUse)} / use  |  Total Energy: ${metrics.lifeEnergyHours.toFixed(1)} hrs work (${metrics.workdaysEquiv.toFixed(1)} workdays)`, 56, 425);
    } else if (isParchment) {
      // Vintage Parchment Canvas Background
      ctx.fillStyle = '#F5EFEB';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Outer Antique Double Border
      ctx.strokeStyle = '#D6C4A5';
      ctx.lineWidth = 2;
      ctx.strokeRect(6, 6, canvas.width - 12, canvas.height - 12);
      ctx.strokeStyle = '#C59B27';
      ctx.lineWidth = 1;
      ctx.strokeRect(10, 10, canvas.width - 20, canvas.height - 20);

      // Top Burnished Gold Line
      ctx.fillStyle = '#C59B27';
      ctx.fillRect(10, 10, canvas.width - 20, 4);

      // Brand Watermark
      ctx.fillStyle = '#8A5A2B';
      ctx.font = '700 13px "JetBrains Mono", monospace';
      ctx.fillText('EQUITIME • LIFE ENERGY LEDGER', 40, 48);

      // Purchase Title
      ctx.fillStyle = '#2A1B12';
      ctx.font = '700 30px "Outfit", sans-serif';
      ctx.fillText(state.itemName || 'Item Purchase', 40, 96);

      // Purchase Details
      ctx.fillStyle = '#5C3A21';
      ctx.font = '500 15px "Plus Jakarta Sans", sans-serif';
      ctx.fillText(`${formatCurrency(metrics.price)} @ ${formatCurrency(metrics.wage)}/hr wage  •  ${metrics.totalUses.toLocaleString()} total lifetime uses`, 40, 130);

      // Hero Result Box
      ctx.fillStyle = '#FAF6EE';
      ctx.strokeStyle = '#D6C4A5';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      if (typeof ctx.roundRect === 'function') {
        ctx.roundRect(40, 160, 720, 180, 10);
      } else {
        ctx.rect(40, 160, 720, 180);
      }
      ctx.fill();
      ctx.stroke();

      // Result Label
      ctx.fillStyle = '#8A5A2B';
      ctx.font = '700 12px "JetBrains Mono", monospace';
      ctx.fillText('LABOR TIME PER USE', 68, 200);

      // Verdict Stamp
      const verdict = metrics.verdict;
      ctx.fillStyle = verdict.isWarning ? '#FDF3DB' : (verdict.isDanger ? '#FBE6E6' : '#E8F2E4');
      ctx.strokeStyle = verdict.isWarning ? '#C59B27' : (verdict.isDanger ? '#B83A3A' : '#528A4A');
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      if (typeof ctx.roundRect === 'function') {
        ctx.roundRect(580, 182, 148, 28, 4);
      } else {
        ctx.rect(580, 182, 148, 28);
      }
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = verdict.isWarning ? '#8A5A2B' : (verdict.isDanger ? '#8B1E1E' : '#2D5A27');
      ctx.font = '700 12px "Plus Jakarta Sans", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(verdict.label.toUpperCase(), 654, 201);
      ctx.textAlign = 'left';

      // Big Highlight Number
      ctx.fillStyle = '#8B1E1E';
      ctx.font = '800 66px "Outfit", sans-serif';
      ctx.fillText(formatMinutes(metrics.laborTimePerUseMinutes), 68, 275);

      ctx.fillStyle = '#5C3A21';
      ctx.font = '600 24px "Plus Jakarta Sans", sans-serif';
      const textWidth = ctx.measureText(formatMinutes(metrics.laborTimePerUseMinutes)).width;
      ctx.fillText('minutes', 78 + textWidth, 275);

      // Humanized Subtitle
      ctx.fillStyle = '#3A2312';
      ctx.font = 'italic 16px "Plus Jakarta Sans", sans-serif';
      ctx.fillText(`≈ ${formatHumanTime(metrics.laborTimePerUseMinutes)} of labor per use`, 68, 312);

      // Footer Formula Breakdown box
      ctx.fillStyle = '#FAF6EE';
      ctx.strokeStyle = '#D6C4A5';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      if (typeof ctx.roundRect === 'function') {
        ctx.roundRect(40, 365, 720, 80, 8);
      } else {
        ctx.rect(40, 365, 720, 80);
      }
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#5C3A21';
      ctx.font = '600 13px "JetBrains Mono", monospace';
      ctx.fillText(`Formula: (${metrics.lifeEnergyHours.toFixed(2)} Life Hours ÷ ${metrics.totalUses} Uses) × 60 = ${formatMinutes(metrics.laborTimePerUseMinutes)} min`, 56, 395);
      ctx.fillText(`Cost: ${formatCurrency(metrics.financialCostPerUse)} / use  |  Total Energy: ${metrics.lifeEnergyHours.toFixed(1)} hrs work (${metrics.workdaysEquiv.toFixed(1)} workdays)`, 56, 425);
    } else if (isTerminal) {
      // Terminal Matrix Background
      ctx.fillStyle = '#020703';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Scanline overlay pattern
      ctx.fillStyle = 'rgba(0, 0, 0, 0.35)';
      for (let y = 0; y < canvas.height; y += 4) {
        ctx.fillRect(0, y, canvas.width, 2);
      }

      // Outer Phosphor Matrix Border
      ctx.strokeStyle = '#4AF626';
      ctx.lineWidth = 2;
      ctx.strokeRect(6, 6, canvas.width - 12, canvas.height - 12);

      // Top Prompt Bar
      ctx.fillStyle = '#4AF626';
      ctx.fillRect(6, 6, canvas.width - 12, 4);

      // Brand Watermark / Console Prompt
      ctx.fillStyle = '#4ADE80';
      ctx.font = '700 13px "JetBrains Mono", monospace';
      ctx.fillText('root@equitime:~$ ./calc_life_energy --run', 40, 48);

      // Purchase Title
      ctx.fillStyle = '#4AF626';
      ctx.font = '800 28px "JetBrains Mono", monospace';
      ctx.fillText(`> ${state.itemName || 'ITEM_PURCHASE'}`, 40, 96);

      // Purchase Details
      ctx.fillStyle = '#86EFAC';
      ctx.font = '600 14px "JetBrains Mono", monospace';
      ctx.fillText(`[CONFIG] ${formatCurrency(metrics.price)} @ ${formatCurrency(metrics.wage)}/hr  •  ${metrics.totalUses.toLocaleString()} total lifetime uses`, 40, 130);

      // Hero Result Box
      ctx.fillStyle = '#040B05';
      ctx.strokeStyle = '#4AF626';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      if (typeof ctx.roundRect === 'function') {
        ctx.roundRect(40, 160, 720, 180, 4);
      } else {
        ctx.rect(40, 160, 720, 180);
      }
      ctx.fill();
      ctx.stroke();

      // Result Label
      ctx.fillStyle = '#4ADE80';
      ctx.font = '800 12px "JetBrains Mono", monospace';
      ctx.fillText('SYS::LABOR_TIME_PER_USE', 68, 200);

      // Verdict Stamp
      const verdict = metrics.verdict;
      ctx.fillStyle = verdict.isWarning ? '#1C1502' : (verdict.isDanger ? '#1C0505' : '#061A0A');
      ctx.strokeStyle = verdict.isWarning ? '#FACC15' : (verdict.isDanger ? '#EF4444' : '#4AF626');
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      if (typeof ctx.roundRect === 'function') {
        ctx.roundRect(580, 182, 148, 28, 2);
      } else {
        ctx.rect(580, 182, 148, 28);
      }
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = verdict.isWarning ? '#FACC15' : (verdict.isDanger ? '#EF4444' : '#4AF626');
      ctx.font = '800 11px "JetBrains Mono", monospace';
      ctx.textAlign = 'center';
      ctx.fillText(`[${verdict.label.toUpperCase().replace(/\s+/g, '_')}]`, 654, 201);
      ctx.textAlign = 'left';

      // Big Highlight Number
      ctx.fillStyle = '#4AF626';
      ctx.font = '900 66px "JetBrains Mono", monospace';
      ctx.fillText(formatMinutes(metrics.laborTimePerUseMinutes), 68, 275);

      ctx.fillStyle = '#86EFAC';
      ctx.font = '700 24px "JetBrains Mono", monospace';
      const textWidth = ctx.measureText(formatMinutes(metrics.laborTimePerUseMinutes)).width;
      ctx.fillText('min', 78 + textWidth, 275);

      // Humanized Subtitle
      ctx.fillStyle = '#D1FAE5';
      ctx.font = '600 15px "JetBrains Mono", monospace';
      ctx.fillText(`≈ ${formatHumanTime(metrics.laborTimePerUseMinutes)} work / use  _`, 68, 312);

      // Footer Formula Breakdown box
      ctx.fillStyle = '#061409';
      ctx.strokeStyle = 'rgba(74, 246, 38, 0.4)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      if (typeof ctx.roundRect === 'function') {
        ctx.roundRect(40, 365, 720, 80, 4);
      } else {
        ctx.rect(40, 365, 720, 80);
      }
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#86EFAC';
      ctx.font = '700 12px "JetBrains Mono", monospace';
      ctx.fillText(`EVAL: (${metrics.lifeEnergyHours.toFixed(2)} Life Hours ÷ ${metrics.totalUses} Uses) × 60 = ${formatMinutes(metrics.laborTimePerUseMinutes)} min`, 56, 395);
      ctx.fillText(`LOG: ${formatCurrency(metrics.financialCostPerUse)} / use  |  Total Energy: ${metrics.lifeEnergyHours.toFixed(1)} hrs (${metrics.workdaysEquiv.toFixed(1)} workdays)`, 56, 425);
    } else if (isForest) {
      // Evergreen Forest Canvas Background
      const bgGradient = ctx.createLinearGradient(0, 0, 0, canvas.height);
      bgGradient.addColorStop(0, '#05130A');
      bgGradient.addColorStop(1, '#0A2113');
      ctx.fillStyle = bgGradient;
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Top Emerald Accent Bar
      const topBarGradient = ctx.createLinearGradient(0, 0, canvas.width, 0);
      topBarGradient.addColorStop(0, '#10B981');
      topBarGradient.addColorStop(1, '#34D399');
      ctx.fillStyle = topBarGradient;
      ctx.fillRect(0, 0, canvas.width, 6);

      // Subtle forest perimeter border
      ctx.strokeStyle = 'rgba(52, 211, 153, 0.35)';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(1, 1, canvas.width - 2, canvas.height - 2);

      // Brand Watermark
      ctx.fillStyle = '#34D399';
      ctx.font = '700 13px "JetBrains Mono", monospace';
      ctx.fillText('EQUITIME • EVERGREEN LIFE ENERGY', 40, 48);

      // Purchase Title
      ctx.fillStyle = '#F0FDF4';
      ctx.font = '800 30px "Outfit", sans-serif';
      ctx.fillText(state.itemName || 'Item Purchase', 40, 96);

      // Purchase Details
      ctx.fillStyle = '#A7F3D0';
      ctx.font = '500 15px "Plus Jakarta Sans", sans-serif';
      ctx.fillText(`${formatCurrency(metrics.price)} @ ${formatCurrency(metrics.wage)}/hr wage  •  ${metrics.totalUses.toLocaleString()} total lifetime uses`, 40, 130);

      // Hero Result Box
      ctx.fillStyle = '#092114';
      ctx.strokeStyle = 'rgba(52, 211, 153, 0.4)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      if (typeof ctx.roundRect === 'function') {
        ctx.roundRect(40, 160, 720, 180, 14);
      } else {
        ctx.rect(40, 160, 720, 180);
      }
      ctx.fill();
      ctx.stroke();

      // Result Label
      ctx.fillStyle = '#34D399';
      ctx.font = '700 12px "JetBrains Mono", monospace';
      ctx.fillText('LABOR TIME PER USE', 68, 200);

      // Verdict Pill
      const verdict = metrics.verdict;
      ctx.fillStyle = verdict.isWarning ? '#451A03' : (verdict.isDanger ? '#4C0519' : '#064E3B');
      ctx.strokeStyle = verdict.isWarning ? '#F59E0B' : (verdict.isDanger ? '#F43F5E' : '#34D399');
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      if (typeof ctx.roundRect === 'function') {
        ctx.roundRect(580, 182, 148, 28, 999);
      } else {
        ctx.rect(580, 182, 148, 28);
      }
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = verdict.isWarning ? '#FCD34D' : (verdict.isDanger ? '#FDA4AF' : '#6EE7B7');
      ctx.font = '700 12px "Plus Jakarta Sans", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(verdict.label, 654, 201);
      ctx.textAlign = 'left';

      // Big Highlight Number
      ctx.fillStyle = '#34D399';
      ctx.font = '800 66px "Outfit", sans-serif';
      ctx.fillText(formatMinutes(metrics.laborTimePerUseMinutes), 68, 275);

      ctx.fillStyle = '#A7F3D0';
      ctx.font = '600 24px "Plus Jakarta Sans", sans-serif';
      const textWidth = ctx.measureText(formatMinutes(metrics.laborTimePerUseMinutes)).width;
      ctx.fillText('minutes', 78 + textWidth, 275);

      // Humanized Subtitle
      ctx.fillStyle = '#ECFDF5';
      ctx.font = '600 15px "Plus Jakarta Sans", sans-serif';
      ctx.fillText(`≈ ${formatHumanTime(metrics.laborTimePerUseMinutes)} of work per use`, 68, 312);

      // Footer Formula Breakdown box
      ctx.fillStyle = '#0C2819';
      ctx.strokeStyle = 'rgba(52, 211, 153, 0.3)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      if (typeof ctx.roundRect === 'function') {
        ctx.roundRect(40, 365, 720, 80, 10);
      } else {
        ctx.rect(40, 365, 720, 80);
      }
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#A7F3D0';
      ctx.font = '600 13px "JetBrains Mono", monospace';
      ctx.fillText(`Formula: (${metrics.lifeEnergyHours.toFixed(2)} Life Hours ÷ ${metrics.totalUses} Uses) × 60 = ${formatMinutes(metrics.laborTimePerUseMinutes)} min`, 56, 395);
      ctx.fillText(`Financial Cost: ${formatCurrency(metrics.financialCostPerUse)} / use  |  Total Energy: ${metrics.lifeEnergyHours.toFixed(1)} hrs work (${metrics.workdaysEquiv.toFixed(1)} workdays)`, 56, 425);
    } else {
      // Canvas Background
      const bgGradient = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
      bgGradient.addColorStop(0, bgPrimary);
      bgGradient.addColorStop(1, bgSecondary);
      ctx.fillStyle = bgGradient;
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Accent line top
      const topBarGradient = ctx.createLinearGradient(0, 0, canvas.width, 0);
      topBarGradient.addColorStop(0, accentEmerald);
      topBarGradient.addColorStop(1, accentCyan);
      ctx.fillStyle = topBarGradient;
      ctx.fillRect(0, 0, canvas.width, 6);

      // Brand Watermark
      ctx.fillStyle = textMuted;
      ctx.font = '600 14px "Plus Jakarta Sans", sans-serif';
      ctx.fillText('EQUITIME • LIFE ENERGY CALCULATOR', 40, 48);

      // Purchase Title
      ctx.fillStyle = textPrimary;
      ctx.font = 'bold 30px "Outfit", sans-serif';
      ctx.fillText(state.itemName || 'Item Purchase', 40, 96);

      // Purchase Details pill
      ctx.fillStyle = textSecondary;
      ctx.font = '500 15px "Plus Jakarta Sans", sans-serif';
      ctx.fillText(`${formatCurrency(metrics.price)} @ ${formatCurrency(metrics.wage)}/hr wage  •  ${metrics.totalUses.toLocaleString()} total lifetime uses`, 40, 130);

      // Big Hero Result Box
      ctx.fillStyle = bgCard;
      ctx.strokeStyle = borderMedium;
      ctx.lineWidth = 1;
      ctx.beginPath();
      if (typeof ctx.roundRect === 'function') {
        ctx.roundRect(40, 160, 720, 180, 16);
      } else {
        ctx.rect(40, 160, 720, 180);
      }
      ctx.fill();
      ctx.stroke();

      // Result Label
      ctx.fillStyle = textMuted;
      ctx.font = 'bold 12px "Plus Jakarta Sans", sans-serif';
      ctx.fillText('LABOR TIME PER USE', 68, 200);

      // Big Highlight Number
      ctx.fillStyle = accentEmerald;
      ctx.font = '800 64px "Outfit", sans-serif';
      ctx.fillText(formatMinutes(metrics.laborTimePerUseMinutes), 68, 275);

      ctx.fillStyle = textMuted;
      ctx.font = '600 24px "Plus Jakarta Sans", sans-serif';
      const textWidth = ctx.measureText(formatMinutes(metrics.laborTimePerUseMinutes)).width;
      ctx.fillText('minutes', 78 + textWidth, 275);

      // Humanized Subtitle
      ctx.fillStyle = textPrimary;
      ctx.font = '500 15px "Plus Jakarta Sans", sans-serif';
      ctx.fillText(formatHumanTime(metrics.laborTimePerUseMinutes), 68, 312);

      // Footer Formula Breakdown
      ctx.fillStyle = textMuted;
      ctx.font = '13px "JetBrains Mono", monospace';
      ctx.fillText(`Applied Formula: (${metrics.lifeEnergyHours.toFixed(2)} Life Hours ÷ ${metrics.totalUses} Uses) × 60 = ${formatMinutes(metrics.laborTimePerUseMinutes)} min`, 40, 395);

      // Financial breakdown
      ctx.fillText(`Financial Cost: ${formatCurrency(metrics.financialCostPerUse)} / use  |  Total Life Energy: ${metrics.lifeEnergyHours.toFixed(1)} hrs work (${metrics.workdaysEquiv.toFixed(1)} workdays)`, 40, 425);
    }

    // Trigger Download
    const dataUrl = canvas.toDataURL('image/png');
    const a = document.createElement('a');
    a.href = dataUrl;
    const cleanName = (state.itemName || 'purchase').toLowerCase().replace(/[^a-z0-9]/g, '-');
    a.download = `equitime-${cleanName}-${Date.now()}.png`;
    a.click();
    showToast('Summary card exported as PNG image!');
  }

  // =========================================================================
  // Toast Notifications
  // =========================================================================
  function showToast(message) {
    const toast = document.createElement('div');
    toast.className = 'toast toast-success';
    toast.innerHTML = `
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="20 6 9 17 4 12"></polyline></svg>
      <span>${escapeHtml(message)}</span>
    `;

    elements.toastContainer.appendChild(toast);

    setTimeout(() => {
      if (toast.parentNode) {
        toast.remove();
      }
    }, 3000);
  }

  function escapeHtml(str) {
    return (str || '').replace(/[&<>"']/g, m => ({
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#039;'
    })[m]);
  }

  // =========================================================================
  // Initialization
  // =========================================================================
  function init() {
    // Set initial theme
    const activeTheme = state.theme || 'dark';
    elements.html.setAttribute('data-theme', activeTheme);
    if (elements.themeSelect) {
      elements.themeSelect.value = activeTheme;
    }

    // Bind listeners
    setupEventListeners();

    // Render initial awaiting state
    updateSavedBadge();
    onParamChange();
  }

  // Run on DOM ready
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

})();
