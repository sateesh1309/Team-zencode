export type Riddle = {
  id: number;
  level: "Easy" | "Medium" | "Hard";
  text: string;
  answers: string[];
  hints: [string, string];
  explanation: string;
};

export const RIDDLES: Riddle[] = [
  {
    id: 1,
    level: "Easy",
    text: "I have keys but open no locks. I have space but no room. You can enter, but you can't go outside. What am I?",
    answers: ["keyboard", "a keyboard", "computer keyboard"],
    hints: ["You touch me every day while typing.", "My keys include Space and Enter."],
    explanation: "A keyboard has keys, a space bar and an enter key — but no locks or rooms.",
  },
  {
    id: 2,
    level: "Easy",
    text: "The more of me you take, the more you leave behind. What am I?",
    answers: ["footsteps", "steps", "footprint", "footprints"],
    hints: ["Think about walking on wet sand.", "You leave one every time you move forward."],
    explanation: "Each step you take leaves another footstep behind you.",
  },
  {
    id: 3,
    level: "Easy",
    text: "What has a head and a tail but no body?",
    answers: ["coin", "a coin", "coins"],
    hints: ["You might flip me to decide something.", "I am small, round and metallic."],
    explanation: "A coin has a heads side and a tails side, and no body at all.",
  },
  {
    id: 4,
    level: "Medium",
    text: "I am always in front of you, yet you can never see me. What am I?",
    answers: ["future", "the future", "tomorrow"],
    hints: ["I am about time, not objects.", "Every second brings you closer to me."],
    explanation: "The future is always ahead of you but can never be seen.",
  },
  {
    id: 5,
    level: "Medium",
    text: "A farmer has 17 sheep and all but 9 run away. How many sheep are left?",
    answers: ["9", "nine", "9 sheep"],
    hints: ["Read the phrase 'all but' very carefully.", "It is not a subtraction problem."],
    explanation: "'All but 9 run away' means 9 sheep stayed behind.",
  },
  {
    id: 6,
    level: "Medium",
    text: "What can travel around the world while staying in a corner?",
    answers: ["stamp", "a stamp", "postage stamp"],
    hints: ["I am attached to letters.", "You find me in the corner of an envelope."],
    explanation: "A postage stamp sits in the corner of an envelope and travels worldwide.",
  },
  {
    id: 7,
    level: "Hard",
    text: "Two fathers and two sons went fishing. Each caught exactly one fish, yet only three fish were caught. How is this possible?",
    answers: [
      "grandfather father son",
      "three generations",
      "one is both father and son",
      "grandfather, father and son",
    ],
    hints: ["Count the people, not the roles.", "One person can hold two roles at once."],
    explanation: "The group is a grandfather, his son and his grandson — three people filling four roles.",
  },
  {
    id: 8,
    level: "Hard",
    text: "I am an odd number. Take away one letter and I become even. What number am I?",
    answers: ["seven", "7", "seven (7)"],
    hints: ["Think about the spelled-out word, not the digit.", "Remove the first letter."],
    explanation: "Remove the 's' from SEVEN and you are left with EVEN.",
  },
  {
    id: 9,
    level: "Hard",
    text: "A man looks at a portrait and says, 'Brothers and sisters I have none, but that man's father is my father's son.' Who is in the portrait?",
    answers: ["his son", "son", "the man's son"],
    hints: ["He has no siblings, so 'my father's son' is himself.", "So the portrait's father is the speaker."],
    explanation: "With no siblings, 'my father's son' is the speaker himself, so the portrait shows his son.",
  },
];

export function normalise(s: string) {
  return s.toLowerCase().replace(/[^a-z0-9 ]/g, "").replace(/\s+/g, " ").trim();
}

export function checkRiddle(riddle: Riddle, guess: string) {
  const g = normalise(guess);
  if (!g) return false;
  return riddle.answers.some((a) => {
    const n = normalise(a);
    return g === n || g.includes(n) || n.includes(g);
  });
}

export const ENCOURAGEMENT = [
  "Good instinct — you're circling the idea.",
  "Close thinking. Try shifting the angle a little.",
  "Not it yet, but your reasoning is sound.",
  "Keep going, you're closer than you think.",
];
