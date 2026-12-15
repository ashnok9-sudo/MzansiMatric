/* Starter sets: written by hand for this app so it is useful from the first minute, with no AI.
   They follow the CAPS Grade 12 wording as closely as possible, but always check them against your textbook. */
(function (g) {
  'use strict';
  const MM = (g.MM = g.MM || {});
  const set = (title, subject, notes, cards, questions) => ({ mm: 1, kind: 'set', title, subject, notes, cards, questions });
  MM.STARTERS = [
    set('Momentum and Impulse', 'Physical Sciences',
      'Paper 1 (Physics). Key ideas: momentum is a vector, so always choose a positive direction. Impulse is the change in momentum. In an isolated system total momentum is conserved. Only elastic collisions conserve kinetic energy as well.',
      [
        { front: 'Define momentum.', back: 'The product of an object\'s mass and its velocity. p = mv (unit: kg·m·s⁻¹, a vector).', hint: 'mass × velocity' },
        { front: 'State Newton\'s Second Law in terms of momentum.', back: 'The net force acting on an object is equal to the rate of change of momentum of the object, in the direction of the net force. F_net = Δp/Δt', hint: 'force = rate of change of momentum' },
        { front: 'Define impulse.', back: 'The product of the net force acting on an object and the time the net force acts on the object. Impulse = F_net·Δt (unit: N·s).', hint: 'force × time' },
        { front: 'What is the impulse-momentum theorem?', back: 'Impulse is equal to the change in momentum: F_net·Δt = Δp = mv_f − mv_i', hint: 'impulse = Δp' },
        { front: 'State the law of conservation of linear momentum.', back: 'The total linear momentum of an isolated system remains constant (is conserved).', hint: 'isolated system' },
        { front: 'What is an isolated (closed) system?', back: 'A system on which the resultant (net) external force is zero.', hint: 'no net external force' },
        { front: 'What is an elastic collision?', back: 'A collision in which both total momentum and total kinetic energy are conserved.', hint: 'KE kept' },
        { front: 'What is an inelastic collision?', back: 'A collision in which total momentum is conserved but total kinetic energy is not conserved.', hint: 'KE lost' },
        { front: 'Why do airbags and crumple zones reduce injury?', back: 'They increase the contact time. For the same change in momentum, a longer time means a smaller net force (F_net = Δp/Δt).', hint: 'longer time, smaller force' },
        { front: 'What must you do before substituting velocities in a momentum calculation?', back: 'Choose a positive direction. Velocities in the opposite direction are negative.', hint: 'direction matters' },
      ],
      [
        { type: 'mcq', marks: 2, question: 'A 2 kg ball moves at 3 m·s⁻¹ east. What is its momentum?', options: ['1,5 kg·m·s⁻¹ east', '5 kg·m·s⁻¹ east', '6 kg·m·s⁻¹ east', '18 kg·m·s⁻¹ east'], answer: 2, memo: 'p = mv = (2)(3) = 6 kg·m·s⁻¹ east.' },
        { type: 'mcq', marks: 2, question: 'Which quantity is always conserved in a collision in an isolated system?', options: ['Kinetic energy', 'Total linear momentum', 'Velocity of each object', 'Net force'], answer: 1, memo: 'Total linear momentum is conserved in every collision in an isolated system. Kinetic energy is only conserved in elastic collisions.' },
        { type: 'true_false', marks: 1, question: 'In an inelastic collision in an isolated system, momentum is not conserved.', answer: 'False', memo: 'Momentum IS conserved. It is the kinetic energy that is not conserved.' },
        { type: 'written', marks: 4, question: 'A 1 200 kg car travelling at 20 m·s⁻¹ hits a wall and stops in 0,5 s. Calculate the magnitude and direction of the average net force on the car.', answer: '48 000 N opposite to the direction of motion',
          memo: '✓ F_net·Δt = m(v_f − v_i) (1)\n✓ Take the direction of motion as positive: F_net(0,5) = 1 200(0 − 20) (1)\n✓ F_net = −48 000 N, so 48 000 N (1)\n✓ Direction: opposite to the car\'s original motion (1)' },
      ]),
    set('DNA, RNA and Protein Synthesis', 'Life Sciences',
      'Paper 1 (DNA: the code of life). DNA is replicated in the nucleus. Transcription makes mRNA in the nucleus. Translation builds the polypeptide at a ribosome. A codon is three bases on mRNA. An anticodon is three bases on tRNA.',
      [
        { front: 'What is a nucleotide made of?', back: 'A phosphate group, a pentose sugar (deoxyribose in DNA, ribose in RNA) and a nitrogenous base.', hint: 'P + sugar + base' },
        { front: 'Which bases pair in DNA?', back: 'Adenine with thymine (A–T) and cytosine with guanine (C–G).', hint: 'A-T, C-G' },
        { front: 'Which bases pair when RNA is involved?', back: 'Adenine pairs with uracil (A–U); cytosine still pairs with guanine (C–G). RNA has uracil instead of thymine.', hint: 'U replaces T' },
        { front: 'What is DNA replication?', back: 'The process in which a DNA molecule makes an exact copy of itself, so that each daughter cell receives identical DNA. It happens during interphase.', hint: 'exact copy, interphase' },
        { front: 'What is transcription?', back: 'The process in which a messenger RNA (mRNA) strand is made using one strand of a DNA gene as a template. It takes place in the nucleus.', hint: 'DNA → mRNA, nucleus' },
        { front: 'What is translation?', back: 'The process in which the sequence of codons on mRNA is used to build a polypeptide (protein) from amino acids at a ribosome, with tRNA bringing the amino acids.', hint: 'mRNA → protein, ribosome' },
        { front: 'What is a codon?', back: 'A sequence of three nitrogenous bases on mRNA that codes for one amino acid.', hint: 'triplet on mRNA' },
        { front: 'What is an anticodon?', back: 'A sequence of three bases on a tRNA molecule that is complementary to a codon on mRNA.', hint: 'triplet on tRNA' },
        { front: 'Give three differences between DNA and RNA.', back: 'DNA: double stranded, deoxyribose sugar, bases A, T, C, G. RNA: single stranded, ribose sugar, bases A, U, C, G.', hint: 'strands, sugar, base' },
        { front: 'What is a gene mutation?', back: 'A change in the sequence of nucleotides (bases) in a gene.', hint: 'base sequence changes' },
      ],
      [
        { type: 'mcq', marks: 2, question: 'Which nitrogenous base is found in RNA but NOT in DNA?', options: ['Thymine', 'Uracil', 'Adenine', 'Guanine'], answer: 1, memo: 'RNA contains uracil in place of thymine.' },
        { type: 'mcq', marks: 2, question: 'The DNA base sequence TAC GGA is transcribed. What is the mRNA sequence?', options: ['ATG CCT', 'AUG CCU', 'UAC GGA', 'ATG CCU'], answer: 1, memo: 'Pair each base: T→A, A→U, C→G, G→C, G→C, A→U, so AUG CCU.' },
        { type: 'true_false', marks: 1, question: 'Translation takes place in the nucleus.', answer: 'False', memo: 'Translation takes place at the ribosomes in the cytoplasm. Transcription takes place in the nucleus.' },
        { type: 'written', marks: 3, question: 'Describe how mRNA is formed during transcription.', answer: 'Helix unwinds; free RNA nucleotides pair with the DNA template; mRNA leaves the nucleus.',
          memo: '✓ The DNA double helix unwinds and unzips at the gene (1)\n✓ Free RNA nucleotides pair with the exposed template strand bases (A–U, C–G) (1)\n✓ A single-stranded mRNA molecule forms and leaves through a nuclear pore (1)' },
      ]),
    set('Differential Calculus', 'Mathematics',
      'Paper 1. Differentiate using the rules, not first principles, unless the question says "from first principles". Stationary points: f\'(x) = 0. Concavity and points of inflection use f\'\'(x).',
      [
        { front: 'Write the definition of the derivative (first principles).', back: 'f\'(x) = lim (h→0) [f(x + h) − f(x)] / h', hint: 'limit of the gradient between two points' },
        { front: 'What is the derivative of xⁿ?', back: 'd/dx (xⁿ) = n·xⁿ⁻¹', hint: 'bring the power down' },
        { front: 'What does f\'(a) represent?', back: 'The gradient of the tangent to the curve at x = a, and the instantaneous rate of change of f at x = a.', hint: 'tangent gradient' },
        { front: 'How do you find the x-coordinates of stationary (turning) points?', back: 'Solve f\'(x) = 0.', hint: 'gradient is zero' },
        { front: 'How do you tell a local maximum from a local minimum using f\'\'(x)?', back: 'If f\'\'(x) < 0 the graph is concave down: local maximum. If f\'\'(x) > 0 it is concave up: local minimum.', hint: 'negative → max' },
        { front: 'What is a point of inflection?', back: 'A point where the concavity of the graph changes. It is found where f\'\'(x) = 0 and the sign of f\'\'(x) changes.', hint: 'concavity changes' },
        { front: 'What is the difference between average gradient and gradient at a point?', back: 'Average gradient = [f(b) − f(a)] / (b − a) between two points. The gradient at a point is f\'(x), the gradient of the tangent there.', hint: 'secant vs tangent' },
        { front: 'How many turning points can a cubic function have?', back: 'At most two (and it has at most three x-intercepts).', hint: 'two' },
        { front: 'List the steps for an optimisation problem.', back: '1. Write the quantity to optimise in terms of ONE variable. 2. Differentiate. 3. Set the derivative to 0 and solve. 4. Check max or min (f\'\' or sign test). 5. Answer in context, with units.', hint: 'one variable, differentiate, set to 0' },
      ],
      [
        { type: 'mcq', marks: 2, question: 'If f(x) = 3x² − 5x + 1, what is f\'(x)?', options: ['6x − 5', '3x − 5', '6x² − 5', '6x + 1'], answer: 0, memo: 'Differentiate each term: 3x² → 6x, −5x → −5, constant → 0.' },
        { type: 'mcq', marks: 2, question: 'f(x) = 3x² − 5x + 1. What is the gradient of the tangent at x = 2?', options: ['5', '7', '12', '17'], answer: 1, memo: 'f\'(2) = 6(2) − 5 = 7.' },
        { type: 'true_false', marks: 1, question: 'The gradient of the tangent at a turning point is zero.', answer: 'True', memo: 'At a turning point f\'(x) = 0.' },
        { type: 'written', marks: 4, question: 'Determine f\'(x) from first principles if f(x) = x².', answer: '2x',
          memo: '✓ f\'(x) = lim (h→0) [(x + h)² − x²] / h (1)\n✓ = lim (h→0) [x² + 2xh + h² − x²] / h = lim (h→0) (2xh + h²) / h (1)\n✓ = lim (h→0) (2x + h) (1)\n✓ = 2x (1)' },
      ]),
  ];
})(typeof window !== 'undefined' ? window : globalThis);
