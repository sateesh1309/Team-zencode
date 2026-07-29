export type Question = {
  id: number;
  category: string;
  text: string;
  options: [string, string, string, string];
  answer: 0 | 1 | 2 | 3;
  explanation: string;
};

export type QuizSet = {
  id: 1 | 2 | 3;
  name: string;
  difficulty: string;
  blurb: string;
  questions: Question[];
};

const set1: Question[] = [
  {
    id: 1,
    category: "Logical Reasoning",
    text: "All roses in a garden are red. Some red things fade in sunlight. Which statement is definitely true?",
    options: [
      "All roses fade in sunlight",
      "Every rose in the garden is red",
      "No rose fades in sunlight",
      "Only roses are red",
    ],
    answer: 1,
    explanation: "The first statement directly tells us every rose in that garden is red. The rest are assumptions.",
  },
  {
    id: 2,
    category: "Logical Reasoning",
    text: "If MONDAY is written as NPOEBZ, how is FRIDAY written?",
    options: ["GSJEBZ", "GSJDBZ", "GSIEBZ", "GRJEBZ"],
    answer: 0,
    explanation: "Each letter moves one step forward: F→G, R→S, I→J, D→E, A→B, Y→Z.",
  },
  {
    id: 3,
    category: "Logical Reasoning",
    text: "Ravi is taller than Sam. Sam is taller than Anu. Who is the shortest?",
    options: ["Ravi", "Sam", "Anu", "Cannot be decided"],
    answer: 2,
    explanation: "The order is Ravi > Sam > Anu, so Anu is the shortest.",
  },
  {
    id: 4,
    category: "Number Pattern",
    text: "Find the next number: 2, 6, 12, 20, 30, ___",
    options: ["36", "40", "42", "44"],
    answer: 2,
    explanation: "The differences increase by 2: +4, +6, +8, +10, +12. So 30 + 12 = 42.",
  },
  {
    id: 5,
    category: "Number Pattern",
    text: "Find the missing term: 3, 9, 27, 81, ___",
    options: ["162", "243", "216", "324"],
    answer: 1,
    explanation: "Each term is multiplied by 3, so 81 × 3 = 243.",
  },
  {
    id: 6,
    category: "Basic Mathematics",
    text: "A shirt costs ₹800. During a sale it is sold at 25% off. What is the sale price?",
    options: ["₹575", "₹600", "₹620", "₹650"],
    answer: 1,
    explanation: "25% of 800 is 200, so the sale price is 800 − 200 = ₹600.",
  },
  {
    id: 7,
    category: "Basic Mathematics",
    text: "The average of 4 numbers is 15. What is their total?",
    options: ["45", "50", "60", "75"],
    answer: 2,
    explanation: "Total = average × count = 15 × 4 = 60.",
  },
  {
    id: 8,
    category: "General Knowledge",
    text: "Which instrument is used to measure atmospheric pressure?",
    options: ["Barometer", "Thermometer", "Anemometer", "Hygrometer"],
    answer: 0,
    explanation: "A barometer measures atmospheric pressure; a thermometer measures temperature.",
  },
  {
    id: 9,
    category: "General Knowledge",
    text: "Which of these rivers is the longest in India?",
    options: ["Yamuna", "Godavari", "Ganga", "Narmada"],
    answer: 2,
    explanation: "The Ganga is the longest river flowing within India, roughly 2,525 km.",
  },
  {
    id: 10,
    category: "Basic Science",
    text: "Which gas do plants mainly absorb from the air during photosynthesis?",
    options: ["Oxygen", "Nitrogen", "Carbon dioxide", "Hydrogen"],
    answer: 2,
    explanation: "Plants take in carbon dioxide and release oxygen during photosynthesis.",
  },
];

const set2: Question[] = [
  {
    id: 11,
    category: "Logical Reasoning",
    text: "In a row of 25 students, Meera is 7th from the left. What is her position from the right?",
    options: ["18th", "19th", "20th", "17th"],
    answer: 1,
    explanation: "Position from right = 25 − 7 + 1 = 19.",
  },
  {
    id: 12,
    category: "Logical Reasoning",
    text: "Pointing to a photo, a man said, 'She is the daughter of my grandfather's only son.' Who is she?",
    options: ["His sister", "His daughter", "His cousin", "His niece"],
    answer: 0,
    explanation: "The grandfather's only son is the man's father, so his daughter is the man's sister.",
  },
  {
    id: 13,
    category: "Logical Reasoning",
    text: "Using A=1, B=2 … Z=26, the word PEN is coded as 35 (16+5+14). What is the code for INK?",
    options: ["32", "33", "34", "36"],
    answer: 2,
    explanation: "I=9, N=14, K=11 and 9 + 14 + 11 = 34.",
  },
  {
    id: 14,
    category: "Mathematical Reasoning",
    text: "A train covers 180 km in 3 hours. How long will it take to cover 300 km at the same speed?",
    options: ["4 hours", "4.5 hours", "5 hours", "5.5 hours"],
    answer: 2,
    explanation: "Speed = 60 km/h, so 300 ÷ 60 = 5 hours.",
  },
  {
    id: 15,
    category: "Mathematical Reasoning",
    text: "If 3 pens cost ₹45, how much do 7 pens cost?",
    options: ["₹95", "₹100", "₹105", "₹115"],
    answer: 2,
    explanation: "One pen costs ₹15, so 7 pens cost 7 × 15 = ₹105.",
  },
  {
    id: 16,
    category: "Mathematical Reasoning",
    text: "The perimeter of a square is 48 cm. What is its area?",
    options: ["124 cm²", "144 cm²", "156 cm²", "196 cm²"],
    answer: 1,
    explanation: "Side = 48 ÷ 4 = 12 cm, so area = 12 × 12 = 144 cm².",
  },
  {
    id: 17,
    category: "Pattern Recognition",
    text: "Find the next term: 1, 4, 9, 16, 25, ___",
    options: ["30", "34", "36", "42"],
    answer: 2,
    explanation: "These are perfect squares; the next is 6² = 36.",
  },
  {
    id: 18,
    category: "Pattern Recognition",
    text: "Complete the series: 5, 11, 23, 47, ___",
    options: ["82", "91", "95", "99"],
    answer: 2,
    explanation: "Each term is double the previous plus 1: 47 × 2 + 1 = 95.",
  },
  {
    id: 19,
    category: "English Reasoning",
    text: "Choose the word that is most opposite in meaning to 'SCARCE'.",
    options: ["Rare", "Abundant", "Limited", "Costly"],
    answer: 1,
    explanation: "Scarce means in short supply; abundant means plentiful.",
  },
  {
    id: 20,
    category: "Science Reasoning",
    text: "A metal spoon feels colder than a wooden spoon in the same room. Why?",
    options: [
      "Metal is actually at a lower temperature",
      "Metal conducts heat away from your hand faster",
      "Wood produces heat",
      "Metal reflects light better",
    ],
    answer: 1,
    explanation: "Both are at room temperature, but metal conducts heat away from your skin faster, so it feels colder.",
  },
];

const set3: Question[] = [
  {
    id: 21,
    category: "Analytical Reasoning",
    text: "Five friends sit in a row. B is to the immediate right of A, C is at one end, D is between B and E. Who cannot sit at the left end?",
    options: ["A", "B", "C", "E"],
    answer: 1,
    explanation: "B is immediately right of A, so someone (A) is always to B's left — B can never be at the left end.",
  },
  {
    id: 22,
    category: "Analytical Reasoning",
    text: "In a class, every student learns either French or German, 30 learn French, 25 learn German and 10 learn both. How many students are there?",
    options: ["40", "45", "55", "65"],
    answer: 1,
    explanation: "Total = 30 + 25 − 10 = 45.",
  },
  {
    id: 23,
    category: "Analytical Reasoning",
    text: "A clock shows 3:15. What is the angle between the hour and minute hands?",
    options: ["0°", "7.5°", "12.5°", "15°"],
    answer: 1,
    explanation: "The minute hand is at 90°; the hour hand is at 90° + 15 × 0.5° = 97.5°. The difference is 7.5°.",
  },
  {
    id: 24,
    category: "Multi-step Number Pattern",
    text: "Find the next term: 2, 3, 5, 9, 17, ___",
    options: ["29", "31", "33", "35"],
    answer: 2,
    explanation: "Differences double each time: +1, +2, +4, +8, +16 → 17 + 16 = 33.",
  },
  {
    id: 25,
    category: "Multi-step Number Pattern",
    text: "Complete the series: 6, 12, 21, 33, ___",
    options: ["45", "48", "51", "54"],
    answer: 1,
    explanation: "Differences increase by 3: +6, +9, +12, +15 → 33 + 15 = 48.",
  },
  {
    id: 26,
    category: "Critical Thinking",
    text: "A statement says: 'Students who sleep more score better.' Which finding would most weaken it?",
    options: [
      "Top scorers report irregular sleep and long study hours",
      "Sleep improves memory in laboratory tests",
      "Most students want more sleep",
      "Schools start early in the morning",
    ],
    answer: 0,
    explanation: "Evidence of top scorers sleeping irregularly directly contradicts the claimed relationship.",
  },
  {
    id: 27,
    category: "Critical Thinking",
    text: "A shop claims 'Buy 2 get 1 free' on ₹300 items. What is the effective discount per item?",
    options: ["25%", "30%", "33.3%", "50%"],
    answer: 2,
    explanation: "You pay ₹600 for 3 items worth ₹900, saving ₹300 out of ₹900 — about 33.3%.",
  },
  {
    id: 28,
    category: "Real-World Problem Solving",
    text: "A tap fills a tank in 6 hours and another in 12 hours. Working together, how long do they take?",
    options: ["3 hours", "4 hours", "4.5 hours", "9 hours"],
    answer: 1,
    explanation: "Combined rate = 1/6 + 1/12 = 1/4 tank per hour, so 4 hours.",
  },
  {
    id: 29,
    category: "Real-World Problem Solving",
    text: "An event has 96 participants split into full teams of 7, and everyone left over becomes a volunteer. How many volunteers are there?",
    options: ["3", "4", "5", "6"],
    answer: 2,
    explanation: "13 full teams use 13 × 7 = 91 participants, leaving 96 − 91 = 5 volunteers.",
  },
  {
    id: 30,
    category: "Data Interpretation",
    text: "A class scored: Maths 40, Science 55, English 45, History 60 (out of 300 total marks). What percentage came from Science?",
    options: ["Around 18%", "Around 25%", "Around 28%", "Around 33%"],
    answer: 2,
    explanation: "Total scored = 200. Science share = 55 ÷ 200 = 27.5%, which is about 28%.",
  },
];

export const QUIZ_SETS: QuizSet[] = [
  {
    id: 1,
    name: "Foundation Round",
    difficulty: "Easy",
    blurb: "Warm-up logic, patterns and everyday knowledge.",
    questions: set1,
  },
  {
    id: 2,
    name: "Thinking Round",
    difficulty: "Medium",
    blurb: "Sharper reasoning, sequences and applied maths.",
    questions: set2,
  },
  {
    id: 3,
    name: "Challenge Round",
    difficulty: "Medium to Challenging",
    blurb: "Multi-step analysis, critical thinking and interpretation.",
    questions: set3,
  },
];

export const SECONDS_PER_QUESTION = 30;

/** Backend-shaped scoring: 10 points for a correct answer plus up to 5 speed points. */
export function scoreAnswer(correct: boolean, secondsLeft: number) {
  if (!correct) return { base: 0, bonus: 0, total: 0 };
  const bonus = Math.round((Math.max(0, secondsLeft) / SECONDS_PER_QUESTION) * 5);
  return { base: 10, bonus, total: 10 + bonus };
}

export function badgeFor(accuracy: number) {
  if (accuracy >= 90) return "Grandmaster Thinker";
  if (accuracy >= 75) return "Sharp Strategist";
  if (accuracy >= 55) return "Rising Challenger";
  return "Curious Explorer";
}
