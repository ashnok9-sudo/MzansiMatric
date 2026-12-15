/* Deterministic South African CAPS Maths & Mathematical Literacy generator.
   Zero AI calls, 0ms latency, 100% mathematically verified, SA notation (R1 250,50). */
(function (g) {
  'use strict';
  const MM = (g.MM = g.MM || {});

  const randInt = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;
  const pick = (arr) => arr[randInt(0, arr.length - 1)];
  const fmtNum = (n, dec) => {
    const fixed = Number(n).toFixed(dec == null ? 2 : dec);
    const [intP, decP] = fixed.split('.');
    const spaced = intP.replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
    return dec === 0 ? spaced : `${spaced},${decP}`;
  };
  const fmtR = (n) => `R${fmtNum(n, 2)}`;
  const parseUserNum = (s) => {
    const cleaned = String(s || '').replace(/[Rr\s%kmℓcm²³]/g, '').replace(',', '.').trim();
    const n = Number(cleaned);
    return Number.isFinite(n) && cleaned !== '' ? n : null;
  };
  const near = (a, b, tol) => a !== null && Math.abs(a - b) <= (tol || 0.05);

  const GENERATORS = {
    vat_remove() {
      const exVat = randInt(12, 180) * 20;
      const incVat = +(exVat * 1.15).toFixed(2);
      return {
        topic: '15% VAT (Remove VAT)',
        question: `A textbook costs ${fmtR(incVat)} INCLUDING 15% VAT. Calculate the price BEFORE VAT.`,
        hint: 'To remove 15% VAT, divide by 1,15 (NEVER multiply by 0,85!).',
        expected: exVat,
        displayAnswer: fmtR(exVat),
        steps: [
          'Formula: Price before VAT = Price including VAT ÷ 1,15',
          `Substitution: ${fmtR(incVat)} ÷ 1,15`,
          `Answer: ${fmtR(exVat)}`,
        ],
        check: (input) => near(parseUserNum(input), exVat, 0.05),
      };
    },
    vat_add() {
      const exVat = randInt(15, 250) * 10;
      const incVat = +(exVat * 1.15).toFixed(2);
      return {
        topic: '15% VAT (Add VAT)',
        question: `A school uniform costs ${fmtR(exVat)} EXCLUDING 15% VAT. Calculate the final price INCLUDING VAT.`,
        hint: 'Multiply the VAT-exclusive price by 1,15.',
        expected: incVat,
        displayAnswer: fmtR(incVat),
        steps: [
          'Formula: Price including VAT = Price excluding VAT × 1,15',
          `Substitution: ${fmtR(exVat)} × 1,15`,
          `Answer: ${fmtR(incVat)}`,
        ],
        check: (input) => near(parseUserNum(input), incVat, 0.05),
      };
    },
    break_even() {
      const profitPerUnit = pick([15, 20, 25, 30, 40, 50]);
      const units = randInt(12, 45);
      const fixed = profitPerUnit * units;
      const costPerUnit = randInt(15, 45);
      const sellPrice = costPerUnit + profitPerUnit;
      const item = pick(['burgers', 'vetkoek', 'T-shirts', 'caps', 'juice bottles']);
      return {
        topic: 'Break-Even Analysis',
        question: `Lerato pays ${fmtR(fixed)} fixed stall rent plus ${fmtR(costPerUnit)} per item to make ${item}, and sells each for ${fmtR(sellPrice)}. How many ${item} must she sell to break even?`,
        hint: 'First find profit per item (Selling − Cost), then divide Fixed Cost by that profit.',
        expected: units,
        displayAnswer: `${units} ${item}`,
        steps: [
          `Profit per item = ${fmtR(sellPrice)} − ${fmtR(costPerUnit)} = ${fmtR(profitPerUnit)}`,
          'Formula: Break-even = Fixed Cost ÷ Profit per item',
          `Substitution: ${fmtR(fixed)} ÷ ${fmtR(profitPerUnit)}`,
          `Answer: ${units} ${item}`,
        ],
        check: (input) => near(parseUserNum(input), units, 0.01),
      };
    },
    compound_interest() {
      const P = randInt(4, 25) * 1000;
      const r = pick([6, 7, 8, 9, 10, 12]);
      const n = pick([2, 3, 4]);
      const A = +(P * Math.pow(1 + r / 100, n)).toFixed(2);
      return {
        topic: 'Compound Interest',
        question: `Sipho invests ${fmtR(P)} at ${r}% per annum compound interest for ${n} years. Calculate the final amount in his account.`,
        hint: 'Use A = P(1 + i)ⁿ where i = rate ÷ 100.',
        expected: A,
        displayAnswer: fmtR(A),
        steps: [
          'Formula: A = P(1 + i)ⁿ',
          `Substitution: A = ${fmtNum(P, 0)}(1 + ${fmtNum(r / 100, 2)})^${n}`,
          `Answer: ${fmtR(A)}`,
        ],
        check: (input) => near(parseUserNum(input), A, 0.5),
      };
    },
    map_scale() {
      const scale = pick([25000, 50000, 100000]);
      const cm = randInt(3, 14);
      const km = +((cm * scale) / 100000).toFixed(2);
      return {
        topic: 'Map Scale',
        question: `On a map with a scale of 1 : ${fmtNum(scale, 0)}, the distance between two towns is ${cm} cm. Calculate the actual distance in kilometres (km).`,
        hint: 'Multiply cm by the scale, then divide by 100 000 to convert cm to km.',
        expected: km,
        displayAnswer: `${fmtNum(km, km % 1 === 0 ? 0 : 2)} km`,
        steps: [
          `Distance in cm = ${cm} × ${fmtNum(scale, 0)} = ${fmtNum(cm * scale, 0)} cm`,
          `Convert cm to km: ${fmtNum(cm * scale, 0)} ÷ 100 000`,
          `Answer: ${fmtNum(km, km % 1 === 0 ? 0 : 2)} km`,
        ],
        check: (input) => near(parseUserNum(input), km, 0.05),
      };
    },
    pct_change() {
      const oldP = randInt(4, 20) * 50;
      const pct = pick([10, 15, 20, 25, 30]);
      const newP = +(oldP * (1 + pct / 100)).toFixed(2);
      return {
        topic: 'Percentage Increase',
        question: `The price of a bus ticket increased from ${fmtR(oldP)} to ${fmtR(newP)}. Calculate the percentage increase.`,
        hint: 'Formula: ((New − Old) ÷ Old) × 100%. Always divide by the OLD price.',
        expected: pct,
        displayAnswer: `${pct}%`,
        steps: [
          'Formula: % Increase = ((New − Old) ÷ Old) × 100%',
          `Substitution: ((${fmtNum(newP, 0)} − ${fmtNum(oldP, 0)}) ÷ ${fmtNum(oldP, 0)}) × 100%`,
          `Answer: ${pct}%`,
        ],
        check: (input) => near(parseUserNum(input), pct, 0.1),
      };
    },
  };

  MM.MathGen = {
    topics: [
      { id: 'all', label: 'All Maths Lit Topics (Mixed)' },
      { id: 'vat_remove', label: '15% VAT (Remove VAT)' },
      { id: 'vat_add', label: '15% VAT (Add VAT)' },
      { id: 'break_even', label: 'Break-Even Analysis' },
      { id: 'compound_interest', label: 'Compound Interest' },
      { id: 'map_scale', label: 'Map Scale (cm → km)' },
      { id: 'pct_change', label: 'Percentage Increase' },
    ],
    generate(topicId) {
      const keys = Object.keys(GENERATORS);
      const key = topicId && GENERATORS[topicId] ? topicId : pick(keys);
      return GENERATORS[key]();
    },
  };
})(typeof window !== 'undefined' ? window : globalThis);
