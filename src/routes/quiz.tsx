import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import {
  QUIZ_SETS,
  SECONDS_PER_QUESTION,
  badgeFor,
  scoreAnswer,
  type Question,
} from "@/lib/quiz-data";

export const Route = createFileRoute("/quiz")({
  head: () => ({
    meta: [
      { title: "Reasoning Quiz Arena — 30 Questions, 3 Sets | GameVerse" },
      {
        name: "description",
        content:
          "Three rounds, ten questions each: logic, number patterns, maths, science and critical thinking, with 30-second timers, speed bonuses and explained answers.",
      },
      { property: "og:title", content: "Reasoning Quiz Arena — GameVerse" },
      {
        property: "og:description",
        content: "30 reasoning questions across Foundation, Thinking and Challenge rounds.",
      },
    ],
  }),
  component: QuizPage,
});

type Answer = { qid: number; chosen: number | null; correct: boolean; points: number; seconds: number };

const LEADERBOARD = [
  { name: "Aarav", score: 268 },
  { name: "Meera", score: 241 },
  { name: "Ishan", score: 233 },
  { name: "Riya", score: 205 },
  { name: "Kabir", score: 188 },
];

function QuizPage() {
  const [stage, setStage] = useState<"intro" | "playing" | "setResult" | "final">("intro");
  const [setIndex, setSetIndex] = useState(0);
  const [qIndex, setQIndex] = useState(0);
  const [chosen, setChosen] = useState<number | null>(null);
  const [locked, setLocked] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState(SECONDS_PER_QUESTION);
  const [answers, setAnswers] = useState<Answer[]>([]);
  const [review, setReview] = useState(false);

  const activeSet = QUIZ_SETS[setIndex];
  const question: Question | undefined = activeSet?.questions[qIndex];

  useEffect(() => {
    if (stage !== "playing" || locked) return;
    if (secondsLeft <= 0) {
      submit(null);
      return;
    }
    const id = setTimeout(() => setSecondsLeft((s) => s - 1), 1000);
    return () => clearTimeout(id);
  }, [stage, locked, secondsLeft]);

  function submit(explicit: number | null = chosen) {
    if (!question || locked) return;
    const correct = explicit === question.answer;
    const points = scoreAnswer(correct, secondsLeft).total;
    setAnswers((prev) => [
      ...prev,
      {
        qid: question.id,
        chosen: explicit,
        correct,
        points,
        seconds: SECONDS_PER_QUESTION - secondsLeft,
      },
    ]);
    setChosen(explicit);
    setLocked(true);
  }

  function next() {
    if (qIndex + 1 < activeSet.questions.length) {
      setQIndex((i) => i + 1);
      setChosen(null);
      setLocked(false);
      setSecondsLeft(SECONDS_PER_QUESTION);
    } else {
      setStage(setIndex === 2 ? "final" : "setResult");
    }
  }

  function startSet(index: number) {
    setSetIndex(index);
    setQIndex(0);
    setChosen(null);
    setLocked(false);
    setSecondsLeft(SECONDS_PER_QUESTION);
    setStage("playing");
  }

  function restart() {
    setAnswers([]);
    setReview(false);
    startSet(0);
  }

  const setAnswers_ = useMemo(() => {
    const ids = activeSet?.questions.map((q) => q.id) ?? [];
    return answers.filter((a) => ids.includes(a.qid));
  }, [answers, activeSet]);

  const totals = useMemo(() => {
    const score = answers.reduce((s, a) => s + a.points, 0);
    const correct = answers.filter((a) => a.correct).length;
    const time = answers.reduce((s, a) => s + a.seconds, 0);
    const accuracy = answers.length ? Math.round((correct / answers.length) * 100) : 0;
    return { score, correct, time, accuracy, attempted: answers.length };
  }, [answers]);

  if (stage === "intro") return <Intro onStart={() => startSet(0)} />;

  if (stage === "setResult") {
    const setScore = setAnswers_.reduce((s, a) => s + a.points, 0);
    const setCorrect = setAnswers_.filter((a) => a.correct).length;
    const setTime = setAnswers_.reduce((s, a) => s + a.seconds, 0);
    return (
      <SetResult
        setNumber={setIndex + 1}
        setScore={setScore}
        setCorrect={setCorrect}
        totalScore={totals.score}
        setTime={setTime}
        onNext={() => startSet(setIndex + 1)}
      />
    );
  }

  if (stage === "final") {
    return (
      <FinalResult
        totals={totals}
        answers={answers}
        review={review}
        onReview={() => setReview((r) => !r)}
        onRestart={restart}
      />
    );
  }

  if (!question) return null;
  const urgent = secondsLeft <= 10;

  return (
    <main className="canvas-ambient min-h-[calc(100vh-4rem)]">
      <div className="mx-auto max-w-5xl px-5 py-10">
        <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-4">
          <div className="min-w-0">
            <p className="eyebrow text-royal">
              Set {setIndex + 1} of 3 · {activeSet.name}
            </p>
            <h1 className="truncate font-display text-2xl font-bold text-navy">
              Question {qIndex + 1} of {activeSet.questions.length}
            </h1>
          </div>
          <div
            className={`shrink-0 rounded-2xl px-5 py-3 text-center ring-1 ${
              urgent ? "bg-destructive/10 ring-destructive/30" : "bg-white ring-border"
            }`}
          >
            <p className="eyebrow text-slate-ink">Time Remaining</p>
            <p
              className={`num text-2xl font-bold ${urgent ? "text-destructive" : "text-navy"}`}
            >
              00:{String(Math.max(0, secondsLeft)).padStart(2, "0")}
            </p>
          </div>
        </div>

        <div className="mt-5 h-2 overflow-hidden rounded-full bg-secondary">
          <div
            className="h-full rounded-full bg-gold transition-all"
            style={{ width: `${((qIndex + (locked ? 1 : 0)) / activeSet.questions.length) * 100}%` }}
          />
        </div>

        <section className="surface-navy mt-7 p-7 sm:p-9">
          <p className="eyebrow text-gold">{question.category}</p>
          <h2 className="mt-3 font-display text-xl leading-snug font-bold text-white sm:text-2xl">
            {question.text}
          </h2>
        </section>

        <div className="mt-5 grid gap-3 sm:grid-cols-2">
          {question.options.map((opt, i) => {
            const letter = "ABCD"[i];
            const isChosen = chosen === i;
            const isAnswer = question.answer === i;
            const state = !locked
              ? isChosen
                ? "chosen"
                : "idle"
              : isAnswer
                ? "correct"
                : isChosen
                  ? "wrong"
                  : "idle";
            return (
              <button
                key={opt}
                disabled={locked}
                onClick={() => setChosen(i)}
                className={`flex items-center gap-4 rounded-2xl border p-4 text-left transition-all ${
                  state === "correct"
                    ? "border-emerald bg-emerald/10"
                    : state === "wrong"
                      ? "border-destructive bg-destructive/8"
                      : state === "chosen"
                        ? "border-gold bg-gold-soft"
                        : "border-border bg-white hover:-translate-y-0.5 hover:border-gold/60"
                }`}
              >
                <span
                  className={`grid h-9 w-9 shrink-0 place-items-center rounded-xl text-sm font-bold ${
                    state === "correct"
                      ? "bg-emerald text-white"
                      : state === "wrong"
                        ? "bg-destructive text-white"
                        : state === "chosen"
                          ? "bg-gold text-navy"
                          : "bg-secondary text-navy"
                  }`}
                >
                  {letter}
                </span>
                <span className="min-w-0 text-sm font-semibold text-navy">{opt}</span>
              </button>
            );
          })}
        </div>

        {!locked ? (
          <button
            onClick={() => submit()}
            disabled={chosen === null}
            className="mt-7 w-full rounded-full bg-gold px-6 py-4 text-sm font-bold text-navy shadow-gold transition-transform hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:bg-secondary disabled:text-slate-ink disabled:shadow-none"
          >
            Submit Answer
          </button>
        ) : (
          <div className="surface-card mt-7 p-6">
            <p
              className={`font-display text-lg font-bold ${
                chosen === question.answer ? "text-emerald" : "text-destructive"
              }`}
            >
              {chosen === null
                ? "Time's Up!"
                : chosen === question.answer
                  ? "Correct! Excellent reasoning."
                  : `Not quite. The correct answer is ${"ABCD"[question.answer]}.`}
            </p>
            <p className="mt-2 text-sm leading-relaxed text-slate-ink">{question.explanation}</p>
            <div className="mt-5 flex flex-wrap items-center justify-between gap-4">
              <div className="flex gap-6">
                <Stat label="Score" value={String(totals.score)} />
                <Stat
                  label="Accuracy"
                  value={`${totals.attempted ? Math.round((totals.correct / totals.attempted) * 100) : 0}%`}
                />
                <Stat label="Live rank" value="#2" />
              </div>
              <button
                onClick={next}
                className="rounded-full bg-navy px-6 py-3 text-sm font-bold text-white"
              >
                {qIndex + 1 === activeSet.questions.length ? "See set results" : "Next question"}
              </button>
            </div>
          </div>
        )}
      </div>
    </main>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="eyebrow text-slate-ink">{label}</p>
      <p className="num text-xl font-bold text-navy">{value}</p>
    </div>
  );
}

function Intro({ onStart }: { onStart: () => void }) {
  return (
    <main className="canvas-ambient min-h-[calc(100vh-4rem)]">
      <div className="mx-auto max-w-6xl px-5 py-16">
        <p className="eyebrow text-royal">Quiz Arena</p>
        <h1 className="mt-3 max-w-2xl text-4xl font-bold text-navy sm:text-5xl">
          Thirty questions. Three rounds. One ranking.
        </h1>
        <p className="mt-5 max-w-2xl text-slate-ink">
          Every question runs on a 30-second timer, awards 10 points plus up to 5 speed points, and
          ends with a short explanation so players actually learn something.
        </p>

        <div className="mt-12 grid gap-6 lg:grid-cols-3">
          {QUIZ_SETS.map((s, i) => (
            <article
              key={s.id}
              className={`p-7 ${i === 0 ? "surface-navy" : "surface-card"}`}
            >
              <p className={`eyebrow ${i === 0 ? "text-gold" : "text-slate-ink"}`}>
                Set {s.id} of 3 · {s.difficulty}
              </p>
              <h2
                className={`mt-2 font-display text-xl font-bold ${i === 0 ? "text-white" : "text-navy"}`}
              >
                {s.name}
              </h2>
              <p
                className={`mt-2.5 text-sm leading-relaxed ${i === 0 ? "text-white/70" : "text-slate-ink"}`}
              >
                {s.blurb}
              </p>
              <p
                className={`num mt-5 text-sm font-bold ${i === 0 ? "text-gold" : "text-royal"}`}
              >
                10 questions · 100+ points
              </p>
            </article>
          ))}
        </div>

        <button
          onClick={onStart}
          className="mt-10 rounded-full bg-gold px-8 py-4 text-sm font-bold text-navy shadow-gold transition-transform hover:-translate-y-0.5"
        >
          Start Set 1
        </button>
      </div>
    </main>
  );
}

function SetResult({
  setNumber,
  setScore,
  setCorrect,
  totalScore,
  setTime,
  onNext,
}: {
  setNumber: number;
  setScore: number;
  setCorrect: number;
  totalScore: number;
  setTime: number;
  onNext: () => void;
}) {
  const accuracy = Math.round((setCorrect / 10) * 100);
  return (
    <main className="canvas-ambient min-h-[calc(100vh-4rem)]">
      <div className="mx-auto max-w-4xl px-5 py-16">
        <div className="surface-card animate-pop p-9">
          <p className="eyebrow text-royal">Set {setNumber} of 3</p>
          <h1 className="mt-3 font-display text-4xl font-bold text-navy">Set {setNumber} completed!</h1>

          <div className="mt-9 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[
              ["Set score", String(setScore)],
              ["Correct", `${setCorrect}/10`],
              ["Incorrect", `${10 - setCorrect}/10`],
              ["Accuracy", `${accuracy}%`],
            ].map(([k, v]) => (
              <div key={k} className="rounded-2xl border border-border bg-ivory p-5">
                <p className="eyebrow text-slate-ink">{k}</p>
                <p className="num mt-1.5 text-2xl font-bold text-navy">{v}</p>
              </div>
            ))}
          </div>

          <div className="mt-6 grid gap-4 sm:grid-cols-3">
            <div className="rounded-2xl bg-navy p-5">
              <p className="eyebrow text-white/50">Total so far</p>
              <p className="num mt-1.5 text-2xl font-bold text-gold">{totalScore}</p>
            </div>
            <div className="rounded-2xl border border-border bg-white p-5">
              <p className="eyebrow text-slate-ink">Time taken</p>
              <p className="num mt-1.5 text-2xl font-bold text-navy">{setTime}s</p>
            </div>
            <div className="rounded-2xl border border-border bg-white p-5">
              <p className="eyebrow text-slate-ink">Current rank</p>
              <p className="num mt-1.5 text-2xl font-bold text-navy">#2</p>
            </div>
          </div>

          <LiveBoard />

          <button
            onClick={onNext}
            className="mt-9 w-full rounded-full bg-gold px-6 py-4 text-sm font-bold text-navy shadow-gold"
          >
            {setNumber === 2 ? "Start Final Set" : `Start Set ${setNumber + 1}`}
          </button>
        </div>
      </div>
    </main>
  );
}

function LiveBoard() {
  return (
    <div className="mt-8">
      <p className="eyebrow text-slate-ink">Live leaderboard</p>
      <ul className="mt-3 space-y-2">
        {LEADERBOARD.map((p, i) => (
          <li
            key={p.name}
            className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3 rounded-xl border border-border bg-white px-4 py-3"
          >
            <span className="text-sm">{["🥇", "🥈", "🥉"][i] ?? `#${i + 1}`}</span>
            <span className="truncate text-sm font-bold text-navy">{p.name}</span>
            <span className="num text-sm font-bold text-royal">{p.score}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

function FinalResult({
  totals,
  answers,
  review,
  onReview,
  onRestart,
}: {
  totals: { score: number; correct: number; time: number; accuracy: number };
  answers: Answer[];
  review: boolean;
  onReview: () => void;
  onRestart: () => void;
}) {
  const allQuestions = QUIZ_SETS.flatMap((s) => s.questions);
  return (
    <main className="min-h-[calc(100vh-4rem)] bg-navy">
      <div className="mx-auto max-w-4xl px-5 py-16">
        <div className="text-center">
          <span className="animate-pop mx-auto grid h-20 w-20 place-items-center rounded-full bg-gradient-to-br from-gold-bright to-gold text-4xl">
            🏆
          </span>
          <h1 className="mt-7 font-display text-4xl font-bold text-white">Quiz Completed!</h1>
          <p className="mt-3 text-gold">{badgeFor(totals.accuracy)}</p>
        </div>

        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {[
            ["🏆 Final score", String(totals.score)],
            ["📊 Overall accuracy", `${totals.accuracy}%`],
            ["⏱ Total time", `${totals.time}s`],
            ["🎯 Correct answers", `${totals.correct}/30`],
            ["📈 Final rank", "#2"],
            ["🏅 Achievement", badgeFor(totals.accuracy)],
          ].map(([k, v]) => (
            <div key={k} className="rounded-2xl bg-white/8 p-5 ring-1 ring-white/10">
              <p className="text-xs font-semibold text-white/55">{k}</p>
              <p className="num mt-1.5 text-xl font-bold text-white">{v}</p>
            </div>
          ))}
        </div>

        <div className="mt-9 flex flex-wrap justify-center gap-3">
          <Link
            to="/leaderboard"
            className="rounded-full bg-gold px-7 py-3.5 text-sm font-bold text-navy"
          >
            View Leaderboard
          </Link>
          <button
            onClick={onReview}
            className="rounded-full bg-white/10 px-7 py-3.5 text-sm font-bold text-white ring-1 ring-white/15"
          >
            {review ? "Hide Review" : "Review Answers"}
          </button>
          <button
            onClick={onRestart}
            className="rounded-full bg-white/10 px-7 py-3.5 text-sm font-bold text-white ring-1 ring-white/15"
          >
            Play Again
          </button>
        </div>

        {review && (
          <ul className="mt-10 space-y-3">
            {answers.map((a) => {
              const q = allQuestions.find((x) => x.id === a.qid)!;
              return (
                <li key={a.qid} className="rounded-2xl bg-white p-5">
                  <p className="text-sm font-bold text-navy">{q.text}</p>
                  <p
                    className={`mt-2 text-xs font-bold ${a.correct ? "text-emerald" : "text-destructive"}`}
                  >
                    {a.correct ? "Correct" : `Your answer: ${a.chosen === null ? "—" : "ABCD"[a.chosen]}`}{" "}
                    · Correct answer: {"ABCD"[q.answer]}. {q.options[q.answer]}
                  </p>
                  <p className="mt-1.5 text-xs text-slate-ink">{q.explanation}</p>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </main>
  );
}
