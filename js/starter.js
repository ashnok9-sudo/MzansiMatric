/* Starter sets: CAPS Grade 12 content grounded in DBE Mind the Gap & Second Chance study guides.
   Works 100% offline with zero AI required. Always double-check against your textbook. */
(function (g) {
  'use strict';
  const MM = (g.MM = g.MM || {});
  const set = (title, subject, notes, cards, questions, summary) => ({
    mm: 1, kind: 'set', title, subject, notes, cards, questions, summary: summary || null,
  });

  MM.STARTERS = [
    // ==================== GEOGRAPHY ====================
    set('Mid-Latitude & Tropical Cyclones', 'Geography',
      'Paper 1 (Climatology). Mid-latitude cyclones form between 30° and 60° N/S along the polar front, move west to east, and rotate clockwise in the Southern Hemisphere. Cold front brings cumulonimbus clouds and heavy rain; warm front brings nimbostratus and soft rain. Tropical cyclones form over warm oceans (>26.5°C) between 5° and 25° N/S, move east to west, have a calm clear eye, and dissipate over land due to friction and lack of moisture.',
      [
        { front: 'Where do mid-latitude cyclones form and which direction do they move?', back: 'They form between 30° and 60° N/S along the polar front and move from west to east (driven by the westerlies).', hint: '30°–60°, W → E' },
        { front: 'In which direction does air circulate around a low pressure in the Southern Hemisphere?', back: 'Clockwise and inward (towards the low-pressure centre).', hint: 'SH Low = Clockwise' },
        { front: 'Describe the weather as a cold front passes.', back: 'Temperature drops sharply, air pressure rises, wind backs/shifts, cumulonimbus clouds form, and heavy rain or thunderstorms occur.', hint: 'Cold, heavy rain, cumulonimbus' },
        { front: 'Give 3 conditions needed for a tropical cyclone to form.', back: '1. Sea surface temperature above 26,5°C. 2. Coriolis force (between 5° and 25° N/S, not at the equator). 3. High humidity / latent heat and low wind shear.', hint: '>26.5°C, 5°–25°, moisture' },
        { front: 'Why does a tropical cyclone weaken and dissipate over land?', back: 'It loses its source of warm moist ocean air (latent heat) and experiences increased surface friction over land.', hint: 'No moisture + friction' },
        { front: 'What is the weather inside the eye of a tropical cyclone?', back: 'Calm winds, clear skies, no rain, and very low atmospheric pressure (air is sinking/subsiding).', hint: 'Calm and clear' },
      ],
      [
        { type: 'mcq', marks: 2, question: 'Mid-latitude cyclones move from:', options: ['East to west', 'West to east', 'North to south', 'South to north'], answer: 1, memo: 'They are steered from west to east by the prevailing westerly winds.' },
        { type: 'true_false', marks: 1, question: 'Tropical cyclones can form directly on the Equator (0°).', answer: 'False', memo: 'False. There is zero Coriolis force at the Equator, so air cannot spin into a cyclone.' },
        { type: 'written', marks: 4, question: 'Explain TWO reasons why a tropical cyclone dissipates once it moves overland. [4]', answer: 'Loss of warm moist air and increased friction.',
          memo: '✓ Cut off from warm ocean moisture / latent heat energy (2)\n✓ Increased surface friction over land slows wind speed (2)' },
      ],
      {
        overview: 'In Grade 12 Geography Paper 1, ==Mid-latitude cyclones== (30°–60° N/S) and ==Tropical cyclones== (5°–25° N/S) are tested on every synoptic weather map. Remember: in the ==Southern Hemisphere==, low-pressure winds spiral ==clockwise==. Mid-latitude cyclones move ==west to east==, while tropical cyclones move ==east to west==.',
        diagram: {
          title: 'Mid-Latitude Cyclone Stages',
          type: 'flow',
          steps: [
            { label: '1. Initial Stage', detail: 'Warm tropical air meets cold polar air along the ==Polar Front==.', color: 'blue' },
            { label: '2. Wave / Mature Stage', detail: '==Cold front== and ==Warm front== form around a central Low (L).', color: 'orange' },
            { label: '3. Occluded Stage', detail: 'Faster ==cold front== catches up to the ==warm front== and lifts warm air.', color: 'purple' },
            { label: '4. Dissipating Stage', detail: 'Warm air is completely lifted; temperature difference disappears.', color: 'green' },
          ],
        },
        key_definitions: [
          { term: 'Polar Front', definition: 'Zone where cold polar air meets warm subtropical air around 60° latitude.' },
          { term: 'Cold Front', definition: 'Leading edge of advancing cold air that wedges under warm air, causing ==cumulonimbus clouds== and heavy rain.' },
          { term: 'Eye (Tropical Cyclone)', definition: 'Calm, clear centre of very low pressure with subsiding air.' },
        ],
        core_concepts: [
          { heading: '🌀 Mid-Latitude vs Tropical Cyclone', points: ['Mid-latitude: ==30°–60°==, moves ==W → E==, has fronts, affects SA mainly in ==winter== (Western Cape).', 'Tropical: ==5°–25°==, moves ==E → W==, no fronts, needs ocean ==&gt;26,5°C==, affects SA east coast in ==late summer==.'] },
        ],
        formulas_or_rules: [],
        exam_tips: ['On a synoptic map, triangles = Cold Front; semicircles = Warm Front.', 'Always check if the map is Southern Hemisphere (clockwise around L) before giving wind direction.'],
      }),

    set('Geomorphology: Drainage Basins & Fluvial Landforms', 'Geography',
      'Paper 1 (Geomorphology). A drainage basin is the area drained by a river system, separated by a watershed. Drainage density is total stream length divided by basin area. Laminar flow is smooth; turbulent flow is chaotic and erodes. Meanders form oxbow lakes; rejuvenation creates incised meanders and river terraces.',
      [
        { front: 'Define a drainage basin and a watershed.', back: 'Drainage basin: the total area drained by a river and its tributaries. Watershed: high-lying ground separating two drainage basins.', hint: 'Area vs dividing ridge' },
        { front: 'What is drainage density?', back: 'The ratio of the total length of all streams in a drainage basin to the total area of the basin.', hint: 'Total stream length ÷ area' },
        { front: 'List 3 factors that increase drainage density (more surface runoff).', back: 'Impermeable rock, sparse vegetation, steep slopes, and heavy rainfall.', hint: 'Less infiltration = higher density' },
        { front: 'Distinguish between laminar and turbulent river flow.', back: 'Laminar: smooth, layered flow over a flat bed (little erosion). Turbulent: swirling, chaotic flow over an uneven bed (high erosion).', hint: 'Smooth vs swirling' },
        { front: 'What is river rejuvenation and name 2 landforms it creates?', back: 'When a river gains renewed vertical erosion energy (due to uplift or sea-level drop). Landforms: incised meanders, river terraces, knickpoint waterfalls.', hint: 'Renewed downward erosion' },
      ],
      [
        { type: 'mcq', marks: 2, question: 'High-lying land that separates two adjacent drainage basins is called a:', options: ['Confluence', 'Watershed', 'Tributary', 'Interfluve'], answer: 1, memo: 'A watershed is the high ground separating two drainage basins.' },
        { type: 'true_false', marks: 1, question: 'Dense vegetation decreases infiltration and increases drainage density.', answer: 'False', memo: 'False. Dense vegetation slows runoff and INCREASES infiltration, which lowers drainage density.' },
      ]),

    // ==================== BUSINESS STUDIES ====================
    set('Paper 1: Impact of Recent Legislation (B-BBEE, BCEA, LRA, Skills)', 'Business Studies',
      'Paper 1 (Business Environments). Key Acts: Skills Development Act (SDA — 1% payroll levy to SETAs), Labour Relations Act (LRA — CCMA, trade unions, strikes), Employment Equity Act (EEA — affirmative action, no unfair discrimination), Basic Conditions of Employment Act (BCEA — 45 hours/week, leave), COIDA (compensation for workplace injuries), B-BBEE (5 pillars: Ownership, Management Control, Skills Development, Enterprise & Supplier Development, Socio-economic Development), NCA & CPA (consumer rights).',
      [
        { front: 'What is the main purpose of the Skills Development Act (SDA)?', back: 'To develop the skills of the South African workforce using a 1% payroll skills levy paid to SETAs and learnerships.', hint: '1% levy + SETAs' },
        { front: 'What is the maximum ordinary working hours per week under the BCEA?', back: '45 hours per week (maximum 9 hours per day for a 5-day week, or 8 hours for a 6-day week).', hint: '45 hours' },
        { front: 'Name the 5 pillars of B-BBEE.', back: '1. Ownership, 2. Management Control, 3. Skills Development, 4. Enterprise and Supplier Development (ESD), 5. Socio-Economic Development (SED).', hint: 'O-M-S-E-S' },
        { front: 'What is the difference between LRA and EEA?', back: 'LRA promotes fair labour practices, collective bargaining, and dispute resolution (CCMA). EEA eliminates unfair discrimination and implements affirmative action.', hint: 'Unions/CCMA vs Affirmative Action' },
        { front: 'What does COIDA cover?', back: 'Compensation for Occupational Injuries and Diseases Act — compensates workers injured, disabled, or who contract diseases at work.', hint: 'Workplace injury compensation' },
        { front: 'Give 3 consumer rights under the Consumer Protection Act (CPA).', back: 'Right to fair value/good quality, right to choose, right to disclosure/information, and right to return unsafe goods.', hint: 'Quality, choice, info' },
      ],
      [
        { type: 'mcq', marks: 2, question: 'Which Act requires businesses with a payroll over R500 000 to pay a 1% skills levy?', options: ['BCEA', 'Skills Development Act (SDA)', 'COIDA', 'National Credit Act'], answer: 1, memo: 'The Skills Development Act (SDA) funds SETAs through the 1% SDL.' },
        { type: 'true_false', marks: 1, question: 'Under the BCEA, employees are entitled to 30 consecutive days of annual leave.', answer: 'False', memo: 'False. Employees are entitled to 21 consecutive days of annual leave per year.' },
        { type: 'written', marks: 4, question: 'Outline TWO rights of employees according to the Labour Relations Act (LRA). [4]', answer: 'Join trade unions; strike legally; fair dismissal procedures.',
          memo: '✓ Employees may join a trade union and participate in its activities (2)\n✓ Employees may embark on a protected/legal strike after following procedures (2)' },
      ],
      {
        overview: 'In Business Studies Paper 1, ==Legislation== is guaranteed! Examiners ask for the ==purpose== of each Act, ==advantages/disadvantages== for businesses, ==ways to comply==, and ==penalties for non-compliance==.',
        diagram: {
          title: 'Key South African Labour & Business Acts',
          type: 'layers',
          steps: [
            { label: 'LRA & BCEA (Workplace Fairness)', detail: '==LRA== protects unions & CCMA; ==BCEA== sets 45h/week, overtime, and leave.', color: 'blue' },
            { label: 'EEA & B-BBEE (Transformation)', detail: '==EEA== stops discrimination; ==B-BBEE== scores Ownership, Management, Skills, ESD, SED.', color: 'orange' },
            { label: 'SDA & COIDA (Training & Safety)', detail: '==SDA== funds SETAs (1% levy); ==COIDA== covers injuries on duty.', color: 'green' },
            { label: 'NCA & CPA (Consumer Protection)', detail: '==NCA== stops reckless credit; ==CPA== protects quality, returns & fair pricing.', color: 'purple' },
          ],
        },
        key_definitions: [
          { term: 'SETA', definition: 'Sector Education and Training Authority — accredits training and distributes ==learnership== grants.' },
          { term: 'CCMA', definition: 'Commission for Conciliation, Mediation and Arbitration — resolves workplace disputes under the ==LRA==.' },
        ],
        core_concepts: [
          { heading: '⚖️ Exam Tip: Compliance vs Non-Compliance', points: ['Compliance improves ==staff morale==, ==B-BBEE rating==, and avoids ==CCMA/court fines==.', 'Non-compliance risks ==fines==, ==strikes==, ==bad publicity==, and losing government tenders.'] },
        ],
        formulas_or_rules: [],
        exam_tips: ['Always use the exact Act name (do not only write abbreviations unless defined).', 'For B-BBEE, know the difference between ==Ownership== and ==Enterprise & Supplier Development==.'],
      }),

    set('Paper 2: Investments (Securities) & Insurance', 'Business Studies',
      'Paper 2 (Business Ventures). Investment opportunities: JSE shares (ordinary & preference), unit trusts, RSA Retail Savings Bonds, fixed deposits. Risk vs return; simple vs compound interest. Insurance: compulsory (UIF, RAF, COIDA) vs non-compulsory; under-insurance (average clause = (Insured ÷ Market value) × Loss); over-insurance; indemnity vs security.',
      [
        { front: 'What is the difference between ordinary shares and preference shares?', back: 'Ordinary shareholders have voting rights and receive dividends only after preference shareholders. Preference shareholders get fixed dividends first but usually have no vote.', hint: 'Vote vs Fixed first dividend' },
        { front: 'Give 2 advantages of RSA Retail Savings Bonds.', back: 'Guaranteed returns backed by government, no commission/charges, and low minimum investment (R1 000).', hint: 'Safe, no fees' },
        { front: 'What is the formula for the Average Clause in under-insurance?', back: 'Claim = (Amount Insured ÷ Market Value of Asset) × Actual Loss.', hint: 'Insured ÷ Value × Loss' },
        { front: 'Name the 3 types of compulsory insurance in South Africa.', back: '1. UIF (Unemployment Insurance Fund), 2. RAF (Road Accident Fund), 3. COIDA (Compensation for Occupational Injuries and Diseases).', hint: 'UIF, RAF, COIDA' },
        { front: 'Distinguish between Indemnity Insurance and Security Insurance.', back: 'Indemnity (short-term, e.g. fire/theft) puts you back in the same financial position. Security (long-term, e.g. life/retirement) pays a pre-agreed sum.', hint: 'Short-term vs Long-term' },
      ],
      [
        { type: 'mcq', marks: 2, question: 'A building worth R1 000 000 is insured for R600 000. Fire causes R200 000 damage. Using the average clause, how much will the insurer pay?', options: ['R200 000', 'R120 000', 'R150 000', 'R600 000'], answer: 1, memo: '(600 000 ÷ 1 000 000) × 200 000 = 0,6 × 200 000 = R120 000.' },
        { type: 'true_false', marks: 1, question: 'Compound interest earns interest on both the original principal and previously earned interest.', answer: 'True', memo: 'True. Compound interest grows faster than simple interest.' },
      ]),

    set('Paper 2: Conflict Management & CSR / CSI', 'Business Studies',
      'Paper 2 (Business Roles). Stages of team development: Forming, Storming, Norming, Performing, Adjourning. Conflict resolution steps & grievance vs dispute. CSR (Corporate Social Responsibility — ethical/sustainable business practices) vs CSI (Corporate Social Investment — donating money/skills to community projects like education & health).',
      [
        { front: 'List the 5 stages of team development in order.', back: '1. Forming, 2. Storming, 3. Norming, 4. Performing, 5. Adjourning (Mourning).', hint: 'F-S-N-P-A' },
        { front: 'What happens during the Storming stage of a team?', back: 'Team members confront each other, power struggles and conflict arise, and roles are challenged.', hint: 'Conflict & power struggles' },
        { front: 'Distinguish between a grievance and a dispute.', back: 'Grievance: formal complaint by an employee inside the business. Dispute: unresolved disagreement referred to an external body like the CCMA.', hint: 'Internal vs External' },
        { front: 'What is the difference between CSR and CSI?', back: 'CSR is how a business manages its operations ethically and sustainably (Triple Bottom Line). CSI is investing money/resources into community upliftment projects.', hint: 'How you operate vs Community projects' },
        { front: 'Name the 3 elements of the Triple Bottom Line.', back: 'People (Social), Planet (Environment), and Profit (Economic).', hint: '3 Ps' },
      ],
      [
        { type: 'mcq', marks: 2, question: 'In which stage of team development do members agree on rules and work harmoniously?', options: ['Forming', 'Storming', 'Norming', 'Adjourning'], answer: 2, memo: 'In the Norming stage, roles and rules are accepted and trust builds.' },
        { type: 'true_false', marks: 1, question: 'CSR and CSI mean the exact same thing in Business Studies.', answer: 'False', memo: 'False. CSR is broader ethical business responsibility; CSI is specific investment in community projects.' },
      ]),

    // ==================== HISTORY ====================
    set('Paper 2: Civil Resistance in SA (1970s–1980s) & TRC', 'History',
      'Paper 2. Black Consciousness Movement (Steve Biko — SASO, self-reliance, psychological liberation), 1976 Soweto Uprising (Bantu Education & Afrikaans), 1980s internal resistance (UDF, COSATU, End Conscription Campaign), International anti-apartheid sanctions/boycotts, and the Truth and Reconciliation Commission (TRC — Archbishop Desmond Tutu, amnesty for full disclosure).',
      [
        { front: 'Who led the Black Consciousness Movement (BCM) and what was its core message?', back: 'Steve Biko. Black people needed to free themselves psychologically from inferiority, take pride in their identity, and rely on themselves.', hint: 'Steve Biko — mind liberation' },
        { front: 'What triggered the 16 June 1976 Soweto Uprising?', back: 'The apartheid government forced Black schools to use Afrikaans as a 50% medium of instruction under Bantu Education.', hint: 'Afrikaans in Bantu Education' },
        { front: 'What was the UDF (United Democratic Front) formed in 1983?', back: 'A non-racial umbrella body of over 400 civic, church, student, and worker organisations opposing the Tricameral Parliament.', hint: 'Opposed Tricameral Parliament' },
        { front: 'What was the main purpose of the Truth and Reconciliation Commission (TRC)?', back: 'To investigate gross human rights violations (1960–1994), heal the nation through restorative justice, and grant amnesty only for full political disclosure.', hint: 'Restorative justice + full disclosure' },
        { front: 'Explain the difference between restorative justice and retributive justice.', back: 'Restorative justice (used by the TRC) focuses on truth, healing, and reconciliation. Retributive justice (Nuremberg trials) focuses on punishing perpetrators.', hint: 'Healing vs Punishment' },
      ],
      [
        { type: 'mcq', marks: 2, question: 'Which student organisation did Steve Biko help establish in 1968?', options: ['COSAS', 'SASO (South African Students\' Organisation)', 'ANC Youth League', 'PAC'], answer: 1, memo: 'Biko broke away from NUSAS to form SASO to promote Black Consciousness.' },
        { type: 'true_false', marks: 1, question: 'The TRC granted automatic blanket amnesty to all apartheid officials without requiring them to tell the truth.', answer: 'False', memo: 'False. Applicants had to apply individually and make full disclosure of politically motivated crimes.' },
        { type: 'written', marks: 4, question: 'Explain TWO ways international sanctions weakened the apartheid government in the 1980s. [4]', answer: 'Economic/financial pressure and isolation.',
          memo: '✓ Disinvestment and bank loan refusals (Chase Manhattan) caused a severe economic crisis (2)\n✓ Trade, oil, arms, and sports boycotts isolated South Africa globally (2)' },
      ],
      {
        overview: 'History Paper 2 tests ==Source-Based Questions== (reliability, usefulness, bias, comparing sources) and ==Essay Questions== (PEEL paragraph structure + clear line of argument). Always back up claims with ==specific historical evidence==.',
        diagram: {
          title: 'Road from Resistance to Democracy',
          type: 'flow',
          steps: [
            { label: '1970s: Black Consciousness', detail: '==Steve Biko== & ==SASO== build pride and spark the ==1976 Soweto Uprising==.', color: 'orange' },
            { label: '1980s: Mass Internal Resistance', detail: '==UDF== & ==COSATU== make townships ungovernable; rolling mass action.', color: 'blue' },
            { label: 'International Pressure', detail: '==Disinvestment==, ==sanctions==, and sports/cultural boycotts squeeze the economy.', color: 'purple' },
            { label: '1990–1996: Negotiation & TRC', detail: 'Unbanning of ANC/PAC, 1994 elections, and ==TRC== restorative justice.', color: 'green' },
          ],
        },
        key_definitions: [
          { term: 'Black Consciousness', definition: 'Philosophy led by ==Steve Biko== urging Black South Africans to overcome psychological oppression and achieve self-reliance.' },
          { term: 'Amnesty (TRC)', definition: 'Official pardon granted ONLY if the act was politically motivated and the applicant made ==full disclosure==.' },
        ],
        core_concepts: [
          { heading: '📝 Source-Based & Essay Rules', points: ['When asked if a source is ==useful==, mention BOTH what it shows AND its limitations (e.g. bias or missing perspective).', 'Essays need an ==Introduction== (line of argument), ==PEEL Body Paragraphs==, and a ==Conclusion==.'] },
        ],
        formulas_or_rules: [],
        exam_tips: ['Never copy a source word-for-word unless the question says "Quote".', 'In reliability questions, check WHO wrote it, WHEN, and WHY (purpose/bias).'],
      }),

    // ==================== MATHEMATICAL LITERACY ====================
    set('Finance: Tariffs, Tax, Interest & Break-Even', 'Mathematical Literacy',
      'Paper 1 (Finance). Sliding-scale tariffs (water/electricity — calculate step by step per bracket!). Income tax: Taxable Income = Gross − Pension (7.5% etc.), then apply SARS tax bracket, subtract Primary/Secondary/Tertiary Rebates and Medical Tax Credits. Simple vs Compound interest. Break-even point: Income = Expenses.',
      [
        { front: 'How do you calculate a sliding-scale water or electricity tariff?', back: 'Multiply the units used in EACH bracket by that bracket\'s rate, then add the totals together (plus any fixed charge and 15% VAT if excluded).', hint: 'Bracket by bracket!' },
        { front: 'How do you calculate VAT (15%) when a price is VAT-exclusive vs VAT-inclusive?', back: 'Add VAT: Price × 1,15. Remove VAT from an inclusive price: Price ÷ 1,15.', hint: '× 1,15 vs ÷ 1,15' },
        { front: 'What are the steps to calculate annual Income Tax in South Africa?', back: '1. Find annual taxable income. 2. Match to SARS tax bracket & calculate base tax. 3. Subtract Age Rebate (Primary/Secondary/Tertiary). 4. Subtract Medical Aid Tax Credits.', hint: 'Bracket → Rebate → Medical Credit' },
        { front: 'Define the break-even point for a business.', back: 'The number of items sold where Total Income equals Total Expenses (Profit = R0).', hint: 'Income = Expenses' },
        { front: 'What is the difference between simple interest and compound interest?', back: 'Simple interest is calculated only on the original amount. Compound interest is calculated on the growing total (interest on interest).', hint: 'Original vs Growing total' },
      ],
      [
        { type: 'mcq', marks: 2, question: 'A jacket costs R575 INCLUDING 15% VAT. What is the price BEFORE VAT?', options: ['R488,75', 'R500,00', 'R560,00', 'R661,25'], answer: 1, memo: 'To remove 15% VAT, divide by 1,15: 575 ÷ 1,15 = R500,00.' },
        { type: 'true_false', marks: 1, question: 'To remove 15% VAT from a VAT-inclusive price, you calculate 85% of the price.', answer: 'False', memo: 'False! Never multiply by 0,85 to remove VAT — always divide by 1,15.' },
        { type: 'written', marks: 4, question: 'Thabo pays R800 fixed stall rent plus R20 per burger to make burgers, and sells each burger for R45. How many burgers must he sell to break even? [4]', answer: '32 burgers',
          memo: '✓ Profit per burger = R45 − R20 = R25 (1)\n✓ Break-even = Fixed cost ÷ Profit per item (1)\n✓ 800 ÷ 25 (1)\n✓ = 32 burgers (1)' },
      ],
      {
        overview: '==Finance== is the biggest section in Mathematical Literacy Paper 1. Always show ==Rand (R)== with ==2 decimal places== for money, never round off too early, and remember the golden VAT rule: ==÷ 1,15== to remove VAT (never × 0,85!).',
        diagram: {
          title: 'SARS Income Tax Calculation Steps',
          type: 'flow',
          steps: [
            { label: '1. Annual Taxable Income', detail: 'Monthly salary × 12 minus ==pension/UIF== deductions.', color: 'blue' },
            { label: '2. SARS Tax Bracket', detail: 'Find the right bracket: Base tax + % of amount above threshold.', color: 'orange' },
            { label: '3. Subtract Age Rebate', detail: 'Under 65: ==Primary==; 65–74: Primary + Secondary; 75+: all 3.', color: 'purple' },
            { label: '4. Subtract Medical Credits', detail: 'Monthly medical credit × 12 = final ==annual tax payable==.', color: 'green' },
          ],
        },
        key_definitions: [
          { term: 'Break-even Point', definition: 'Where ==Total Income = Total Expenses== (no profit, no loss).' },
          { term: 'Tariff', definition: 'Cost per unit (e.g. R/kWh or R/kℓ), often using a ==sliding scale==.' },
        ],
        core_concepts: [
          { heading: '💰 VAT & Percentages', points: ['Add 15% VAT: ==Price × 1,15==.', 'Remove 15% VAT: ==Price ÷ 1,15==.'] },
        ],
        formulas_or_rules: [
          { name: 'Percentage Change', expression: '((New − Old) ÷ Old) × 100%', notes: 'Always divide by the OLD value' },
          { name: 'Profit', expression: 'Income − Expenses', notes: 'In Rand (R)' },
        ],
        exam_tips: ['Always round final money answers to 2 decimal places (e.g. R124,50).', 'For people/items/buses, round UP to the nearest whole number when needed.'],
      }),

    set('Data Handling: Averages, IQR & Box-and-Whisker', 'Mathematical Literacy',
      'Paper 1 (Data Handling). Measures of central tendency: Mean (sum ÷ count), Median (middle value of ordered data), Mode (most frequent). Measures of spread: Range (Max − Min), Quartiles (Q1, Q2, Q3), Interquartile Range (IQR = Q3 − Q1). Box-and-whisker plots show 25% of data in each section.',
      [
        { front: 'How do you find the Median of a data set?', back: 'First arrange all numbers from smallest to largest, then find the middle number (or average of the two middle numbers).', hint: 'Order first, then middle' },
        { front: 'What is the Interquartile Range (IQR) formula?', back: 'IQR = Q3 − Q1 (Upper Quartile minus Lower Quartile). It measures the spread of the middle 50% of data.', hint: 'Q3 − Q1' },
        { front: 'What percentage of data lies between Q1 and Q3 on a box-and-whisker plot?', back: '50% of the data (25% in each of the 4 sections: Min–Q1, Q1–Q2, Q2–Q3, Q3–Max).', hint: 'Middle 50%' },
        { front: 'When is the Median better than the Mean?', back: 'When the data has extreme outliers (very high or very low values) that pull the Mean away from the centre.', hint: 'Outliers affect the Mean' },
      ],
      [
        { type: 'mcq', marks: 2, question: 'Given the ordered data: 4; 6; 8; 10; 12; 14; 18. What is the IQR?', options: ['6', '8', '10', '14'], answer: 1, memo: 'Q2 = 10, Q1 = 6, Q3 = 14. IQR = 14 − 6 = 8.' },
        { type: 'true_false', marks: 1, question: 'Each section of a box-and-whisker plot contains 25% of the data values.', answer: 'True', memo: 'True! Even if one whisker looks longer, it still represents 25% of the data (just more spread out).' },
      ]),

    set('Maps, Plans & Measurement (Scale, Area, Volume)', 'Mathematical Literacy',
      'Paper 2 (Maps & Measurement). Number scale (e.g. 1 : 50 000 means 1 cm on map = 50 000 cm = 500 m = 0,5 km). Bar scale (measure with ruler!). Conversions: 1 km = 1 000 m; 1 m = 100 cm; 1 cm = 10 mm; 1 ℓ = 1 000 mℓ; 1 m³ = 1 000 ℓ. Area of rectangle/triangle/circle; Volume = Area of base × height.',
      [
        { front: 'What does a map scale of 1 : 50 000 mean?', back: '1 unit (e.g. 1 cm) on the map equals 50 000 of the same units (50 000 cm = 500 m = 0,5 km) in real life.', hint: 'Divide cm by 100 000 for km' },
        { front: 'Give one advantage of a bar scale over a number scale.', back: 'A bar scale remains accurate even if the map is enlarged or shrunk when photocopied.', hint: 'Stays accurate when resized' },
        { front: 'How many litres are in 1 cubic metre (1 m³)?', back: '1 m³ = 1 000 litres.', hint: '1 000 ℓ' },
        { front: 'Write the formula for the Area and Circumference of a circle (use π = 3,142).', back: 'Area = π × r² ; Circumference = 2 × π × r (or π × diameter).', hint: 'Radius = diameter ÷ 2' },
      ],
      [
        { type: 'mcq', marks: 2, question: 'On a 1 : 25 000 map, the distance between two schools is 4 cm. What is the real distance in km?', options: ['0,1 km', '1 km', '10 km', '100 km'], answer: 1, memo: '4 × 25 000 = 100 000 cm = 1 000 m = 1 km.' },
        { type: 'true_false', marks: 1, question: 'To convert from mm to m, you divide by 100.', answer: 'False', memo: 'False. 1 m = 1 000 mm, so divide by 1 000.' },
      ]),

    // ==================== ENGLISH HOME LANGUAGE ====================
    set('Paper 2 Literature: Life of Pi (Themes, Symbols & Essay)', 'English Home Language',
      'Paper 2 (Life of Pi by Yann Martel). Setting: Pondicherry (India), Pacific Ocean (227 days), Tomatlan (Mexico). Key characters: Piscine Molitor Patel (Pi), Richard Parker (Bengal tiger), Santosh & Gita Patel, Ravi, Mamaji, Father Martin, Satish Kumar (biology teacher & Sufi mystic). Themes: Survival, Faith & Religion, Storytelling/Truth vs Fact, Anthropomorphism, Fear. Symbols: Colour Orange (survival/hope), Algae Island, Lifeboat, Pi (π = irrational/faith).',
      [
        { front: 'Why does Piscine rename himself "Pi"?', back: 'To stop classmates teasing him as "Pissing", and to claim the irrational mathematical symbol π (3.14...), which also links reason and faith.', hint: 'Teasing + irrational number π' },
        { front: 'What does the colour orange symbolise throughout Life of Pi?', back: 'Hope and survival (Orange Juice the orangutan, the orange whistle, the lifejacket, and Richard Parker\'s orange fur).', hint: 'Hope & survival' },
        { front: 'What do the two stories at the end of the novel represent?', back: 'Story 1 (with animals) represents faith, imagination, and coping with trauma. Story 2 (with humans/cannibalism) represents brutal factual reality.', hint: 'Faith/meaning vs Brutal fact' },
        { front: 'How does Richard Parker help Pi survive on the lifeboat?', back: 'Training and caring for Richard Parker keeps Pi alert, gives him purpose, and stops him from sinking into despair.', hint: 'Purpose & distraction from despair' },
        { front: 'What is the symbolic meaning of the carnivorous Algae Island?', back: 'False paradise / spiritual stagnation — it offers temporary comfort, but staying there would destroy Pi\'s soul and body.', hint: 'False comfort / spiritual death' },
      ],
      [
        { type: 'mcq', marks: 2, question: 'How many days does Pi spend adrift on the Pacific Ocean?', options: ['100 days', '180 days', '227 days', '365 days'], answer: 2, memo: 'Pi survives 227 days at sea (symbolising 22/7, the approximation of π).' },
        { type: 'true_false', marks: 1, question: 'In the Japanese investigators\' report, they choose to believe the story without animals.', answer: 'False', memo: 'False. In the official report, Mr Okamoto writes that the story WITH animals is the better story.' },
        { type: 'written', marks: 4, question: 'Explain how religion helps Pi survive his ordeal at sea. [4]', answer: 'Provides hope, routine, and comfort.',
          memo: '✓ Pi practises Hinduism, Christianity, and Islam, which gives him daily structure/prayer routines on the boat (2)\n✓ His faith gives him hope and resilience when facing despair and isolation (2)' },
      ],
      {
        overview: 'In English HL Paper 2, ==Life of Pi== is tested via a ==Literary Essay== (25 marks, 400–450 words) or ==Contextual Questions== (25 marks). Always argue a clear thesis in your essay and back every point with ==textual evidence== (no retelling the plot!).',
        diagram: {
          title: 'The 3 Parts of Life of Pi',
          type: 'flow',
          steps: [
            { label: 'Part 1: Toronto & Pondicherry', detail: 'Pi\'s childhood at the ==zoo==, learning animal behaviour and embracing ==three faiths==.', color: 'blue' },
            { label: 'Part 2: The Pacific Ocean (227 days)', detail: 'The ==Tsimtsum== sinks; Pi survives with ==Richard Parker== through faith and training.', color: 'orange' },
            { label: 'Part 3: Mexico (The Two Stories)', detail: '==Mr Okamoto & Mr Chiba== must choose between the animal story and the human story.', color: 'green' },
          ],
        },
        key_definitions: [
          { term: 'Anthropomorphism', definition: 'Giving human qualities to animals — dangerous in a zoo, yet Pi\'s bond with Richard Parker helps him survive.' },
          { term: 'Better Story', definition: 'Truth that carries ==meaning and hope== (Story 1 with animals) rather than only cold, brutal facts.' },
        ],
        core_concepts: [
          { heading: '✍️ Literary Essay Formula (25 Marks)', points: ['Introduction: State your ==stance== on the prompt + name the novel and author.', 'Body (PEEL): ==Point== → ==Evidence== (quote/scene) → ==Explain== how it proves your point → ==Link== back to the topic.'] },
        ],
        formulas_or_rules: [],
        exam_tips: ['Never merely summarise the plot — always explain WHY a scene proves the theme.', 'Keep Literary Essays between 400 and 450 words.'],
      }),

    // ==================== TOURISM ====================
    set('Tourist Attractions, Culture & Heritage', 'Tourism',
      'Grade 12 Tourism. Famous world icons (e.g. Eiffel Tower, Great Wall of China, Taj Mahal, Colosseum, Machu Picchu, Pyramids of Giza, Statue of Liberty, Petra, Sydney Opera House) — know country, city, and why they are icons. Factors contributing to a successful tourist attraction (accessibility, safety, marketing, value for money, sustainable management). South African UNESCO World Heritage Sites (Robben Island, Cradle of Humankind, iSimangaliso, uKhahlamba-Drakensberg, Mapungubwe, Cape Floral Region, Vredefort Dome, Richtersveld, Barberton Makhonjwa, ǂKhomani).',
      [
        { front: 'What makes a tourist attraction an "icon"?', back: 'A famous attraction or landmark that is globally recognised and strongly associated with a specific country or city.', hint: 'Globally recognised symbol' },
        { front: 'Name 4 UNESCO World Heritage Sites in South Africa.', back: 'Robben Island, Cradle of Humankind, iSimangaliso Wetland Park, uKhahlamba-Drakensberg Park (also Mapungubwe, Cape Floral Region, Vredefort Dome, Richtersveld).', hint: 'Cultural, Natural, or Mixed' },
        { front: 'List 4 factors that make a tourist attraction successful.', back: 'Excellent marketing, sustainable/responsible management, safety and security, good accessibility & infrastructure, and positive visitor experience.', hint: 'Safe, accessible, well-marketed' },
        { front: 'In which country and city is the Taj Mahal located?', back: 'Agra, India (built by Emperor Shah Jahan as a mausoleum).', hint: 'India' },
        { front: 'What is the difference between a cultural and a natural World Heritage Site?', back: 'Cultural: human-made/historical heritage (e.g. Robben Island). Natural: outstanding natural beauty or biodiversity (e.g. Cape Floral Region). Mixed: both (e.g. uKhahlamba-Drakensberg).', hint: 'Human vs Nature vs Both' },
      ],
      [
        { type: 'mcq', marks: 2, question: 'Which South African UNESCO World Heritage Site is a MIXED (both cultural and natural) site?', options: ['Robben Island', 'uKhahlamba-Drakensberg Park', 'Vredefort Dome', 'Cradle of Humankind'], answer: 1, memo: 'uKhahlamba-Drakensberg Park has both dramatic natural mountains and ancient San rock art.' },
        { type: 'true_false', marks: 1, question: 'Machu Picchu is an ancient Inca icon located in Brazil.', answer: 'False', memo: 'False. Machu Picchu is located in Peru.' },
      ]),

    set('Sustainable & Responsible Tourism (Triple Bottom Line)', 'Tourism',
      'Grade 12 Tourism. Sustainable tourism meets present needs without harming future generations. Three pillars (Triple Bottom Line): Environment (Planet — reduce, reuse, recycle, save water/energy), Economy (Profit — buy local, fair wages, multiplier effect), Social/Cultural (People — respect local culture, employ locals, CSI). Fair Trade Tourism (FTT) certifies ethical SA tourism businesses.',
      [
        { front: 'What are the 3 pillars of Sustainable & Responsible Tourism (Triple Bottom Line)?', back: '1. Environmental (Planet), 2. Economic (Profit), 3. Social / Cultural (People).', hint: 'Planet, Profit, People' },
        { front: 'Give 3 ways a hotel can practise Environmental sustainability.', back: 'Install solar panels/LED lights, use greywater/low-flow showers, recycle waste, and avoid single-use plastics.', hint: 'Energy, water, waste' },
        { front: 'What is the tourism "multiplier effect"?', back: 'Money spent by tourists circulates through the local economy (hotels pay staff, who buy local food, supporting farmers and other businesses).', hint: 'Money circulates locally' },
        { front: 'What does the Fair Trade Tourism (FTT) label guarantee?', back: 'Fair wages, safe working conditions, ethical business practice, respect for human rights, and environmental care.', hint: 'Ethical SA certification' },
      ],
      [
        { type: 'mcq', marks: 2, question: 'Hiring local community members and buying crafts from local artists mainly supports which pillar?', options: ['Environmental', 'Economic & Social', 'Technological', 'Political'], answer: 1, memo: 'Employing locals and sourcing locally supports both Economic (Profit) and Social (People) sustainability.' },
        { type: 'true_false', marks: 1, question: 'Responsible tourism only focuses on protecting wildlife and the environment.', answer: 'False', memo: 'False. It covers all three pillars: Environmental, Economic, and Social.' },
      ],
      {
        overview: '==Sustainable & Responsible Tourism== is a high-mark topic in Grade 12 Tourism. Every exam asks how a tourism business balances ==People (Social)==, ==Planet (Environment)==, and ==Profit (Economy)==.',
        diagram: {
          title: 'Triple Bottom Line in Tourism',
          type: 'cycle',
          steps: [
            { label: '🌍 Planet (Environment)', detail: 'Save water & energy, recycle, protect biodiversity, zero litter.', color: 'green' },
            { label: '💵 Profit (Economy)', detail: 'Buy local supplies, pay ==fair wages==, grow the ==multiplier effect==.', color: 'orange' },
            { label: '🤝 People (Social)', detail: 'Hire locals, respect local culture & heritage, support community CSI.', color: 'blue' },
          ],
        },
        key_definitions: [
          { term: 'Sustainable Tourism', definition: 'Tourism that meets present needs without compromising the ability of future generations to meet theirs.' },
          { term: 'Fair Trade Tourism (FTT)', definition: 'South African certification for businesses that practise ==fair wages==, ethical labour, and environmental care.' },
        ],
        core_concepts: [
          { heading: '♻️ Practical Exam Examples', points: ['Environment: ==solar geysers==, ==greywater== for gardens, ==towel reuse== cards.', 'Economy: sourcing food from local small-scale farmers so money stays in the community.'] },
        ],
        formulas_or_rules: [],
        exam_tips: ['Always link your example to the SPECIFIC pillar asked in the question (Social vs Economic vs Environmental).'],
      }),

    set('Tourism Sectors, Communication & Customer Care', 'Tourism',
      'Grade 12 Tourism. Tourism sectors: Accommodation, Transport, Attractions, Hospitality, Travel Organisers. Professional image of staff (dress code, hygiene, body language). Methods of obtaining customer feedback (surveys, suggestion boxes, Mystery Customer, online reviews/TripAdvisor). Handling complaints: Listen calmly, Apologise, Solve/Compensate, Follow up.',
      [
        { front: 'Name 4 methods a tourism business uses to get customer feedback.', back: 'Comment cards / questionnaires, online reviews (e.g. TripAdvisor), suggestion boxes, Mystery Customer / secret shopper, and follow-up emails/calls.', hint: 'Surveys, reviews, mystery shopper' },
        { front: 'List the steps to handle a customer complaint professionally.', back: '1. Listen calmly without interrupting. 2. Apologise sincerely. 3. Ask questions & offer a fair solution. 4. Follow up to ensure satisfaction.', hint: 'Listen → Apologise → Solve → Follow up' },
        { front: 'Why is a professional image important for tourism staff?', back: 'Staff are the first impression of the business; good hygiene, neat uniform, and warm body language build trust and repeat business.', hint: 'First impression & repeat guests' },
        { front: 'What is a "Mystery Customer" (secret shopper)?', back: 'An evaluator hired to pose as an ordinary guest to secretly test service quality, cleanliness, and staff attitude.', hint: 'Secret quality test' },
      ],
      [
        { type: 'mcq', marks: 2, question: 'When an angry guest complains at reception, the FIRST step is to:', options: ['Blame another department', 'Listen calmly without interrupting', 'Offer a full cash refund immediately', 'Ask them to leave'], answer: 1, memo: 'Always listen calmly and empathetically first before apologising and solving the problem.' },
        { type: 'true_false', marks: 1, question: 'Negative online reviews should be ignored so other guests do not see them.', answer: 'False', memo: 'False. Businesses should respond politely, apologise, and explain how they fixed the issue.' },
      ]),
  ];
})(typeof window !== 'undefined' ? window : globalThis);
