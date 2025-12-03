import React, { useState } from "react";
import "./App.css";

export default function App() {
  const [age, setAge] = useState("");
  const [sex, setSex] = useState("female");
  const [unit, setUnit] = useState("kg");
  const [w1, setW1] = useState("");
  const [w2, setW2] = useState("");
  const [w3, setW3] = useState("");
  const [w4, setW4] = useState("");
  const [goal, setGoal] = useState("maintain");
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");

  const inputBase =
    "w-full border border-gray-300 rounded-lg px-3 py-2 outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm";

  const handleSubmit = (e) => {
    e.preventDefault();
    setError("");
    setResult(null);

    const ageNum = Number(age);
    if (!ageNum || ageNum < 16) {
      setError("Please enter a valid age (16+).");
      return;
    }

    const weights = [w1, w2, w3, w4]
      .map((v) => Number(v))
      .filter((v) => !Number.isNaN(v) && v > 0);

    if (weights.length < 3) {
      setError("Please enter at least 3 recent weight readings.");
      return;
    }

    const analysis = analyzeWeights(weights);
    const zone = classifyStability(analysis);
    const interpretation = interpretStability(zone, goal, unit);
    const tips = lifestyleAdvice(zone, goal);

    setResult({
      zone,
      analysis,
      interpretation,
      tips,
      meta: {
        unit,
        goal,
        age: ageNum,
        sex,
        count: weights.length,
      },
    });
  };

  const analyzeWeights = (weights) => {
    const first = weights[0];
    const last = weights[weights.length - 1];
    const min = Math.min(...weights);
    const max = Math.max(...weights);

    const mean =
      weights.reduce((sum, v) => sum + v, 0) / (weights.length || 1);

    const deltaAbs = last - first;
    const deltaPct = mean > 0 ? (deltaAbs / mean) * 100 : 0;

    // Range as % of mean (for variability)
    const range = max - min;
    const rangePct = mean > 0 ? (range / mean) * 100 : 0;

    return {
      first,
      last,
      min,
      max,
      mean: Number(mean.toFixed(1)),
      deltaAbs: Number(deltaAbs.toFixed(1)),
      deltaPct: Number(deltaPct.toFixed(1)),
      rangeAbs: Number(range.toFixed(1)),
      rangePct: Number(rangePct.toFixed(1)),
    };
  };

  const classifyStability = (analysis) => {
    const { deltaPct, rangePct } = analysis;

    // Simple, non-medical bands:
    // Stable: small change and low variability
    if (Math.abs(deltaPct) < 1 && rangePct < 2) {
      return {
        level: "stable",
        label: "Relatively Stable",
        description:
          "Your recent weights are clustering in a narrow band, suggesting overall stability.",
      };
    }

    // Fluctuating / “yo-yo”
    if (rangePct >= 4 && Math.abs(deltaPct) < 2) {
      return {
        level: "fluctuating",
        label: "Fluctuating",
        description:
          "Your weight is moving up and down by a few percent without a clear overall direction.",
      };
    }

    // Downward trend
    if (deltaPct <= -1 && deltaPct > -5) {
      return {
        level: "gentleLoss",
        label: "Gentle Downward Drift",
        description:
          "Your trend over these readings points slightly downward, suggesting gentle loss.",
      };
    }

    if (deltaPct <= -5) {
      return {
        level: "clearLoss",
        label: "Clear Downward Trend",
        description:
          "These readings show a more pronounced downward change over the period.",
      };
    }

    // Upward trend
    if (deltaPct >= 1 && deltaPct < 5) {
      return {
        level: "gentleGain",
        label: "Gentle Upward Drift",
        description:
          "Your trend is slightly upward, suggesting a gentle gain.",
      };
    }

    if (deltaPct >= 5) {
      return {
        level: "clearGain",
        label: "Clear Upward Trend",
        description:
          "These readings show a more pronounced upward change over the period.",
      };
    }

    // Fallback
    return {
      level: "mixed",
      label: "Mixed Pattern",
      description:
        "There is some movement, but it does not fit neatly into a single label.",
    };
  };

  const interpretStability = (zone, goal, unit) => {
    const goalTextMap = {
      maintain: "maintaining your current weight range",
      lose: "gradual fat loss",
      gain: "gradual weight/muscle gain",
      recomposition: "body recomposition (more muscle, less fat)",
    };

    const goalText = goalTextMap[goal] || "your current goals";

    switch (zone.level) {
      case "stable":
        return (
          "These readings look reasonably steady for the short window you entered. " +
          `That can be helpful if your focus is ${goalText}. Daily shifts of a few ${unit} up or down are normal, ` +
          "especially with changes in fluids, carbs, and digestion."
        );
      case "fluctuating":
        return (
          "Your pattern shows more back-and-forth changes without a clear drift up or down. " +
          "This can happen with irregular eating times, variable sodium intake, or inconsistent weigh-in routines."
        );
      case "gentleLoss":
        return (
          "You appear to have a mild downward drift. For many people, this kind of gentle change is easier to sustain " +
          "than aggressive drops, as long as energy and recovery remain okay."
        );
      case "clearLoss":
        return (
          "You’re trending clearly downward over this short period. That may align with a fat-loss goal, " +
          "but if the pace feels fast or you notice low energy, hunger, or mood changes, consider easing the rate."
        );
      case "gentleGain":
        return (
          "You appear to be drifting gently upward. For someone aiming to gain muscle or rebuild weight, " +
          "a slow, controlled upward trend is often more comfortable than rapid gain."
        );
      case "clearGain":
        return (
          "Your readings show a clear upward trend over this window. If that’s intentional (e.g., muscle gain or recovery of low weight), " +
          "a coach or clinician can help you check the pace. If it’s unintentional, it may be worth reviewing habits and routines."
        );
      case "mixed":
      default:
        return (
          "Your short-term pattern is a bit mixed. A longer time period and a consistent weigh-in routine " +
          "usually give a clearer picture of what’s really happening."
        );
    }
  };

  const lifestyleAdvice = (zone, goal) => {
    const general = [
      "Weigh at roughly the same time of day (often morning after using the bathroom, before eating).",
      "Use the same scale and a similar level of clothing for more comparable readings.",
      "Remember that hydration, sodium, carbs, and menstrual cycle can shift scale weight without real tissue change.",
      "Track trends over weeks, not just single days.",
    ];

    switch (zone.level) {
      case "stable":
        return [
          "If your goal is maintenance, focus on consistent habits and monitoring how you feel, not just the scale.",
          "If you’re trying to change weight but the trend is flat, small nudges in movement or intake may help.",
          ...general,
        ];
      case "fluctuating":
        return [
          "Try to tighten up weigh-in conditions: same time, similar clothing, same routine.",
          "Reduce day-to-day extremes in food, fluids, and bedtimes to calm down big swings.",
          "Pair scale data with tape measurements, photos, or how clothes fit.",
          ...general,
        ];
      case "gentleLoss":
        return [
          "Watch energy, hunger, and performance—if they stay okay, this pace may be sustainable.",
          "Keep protein intake consistent and include some resistance training if possible to protect muscle.",
          ...general,
        ];
      case "clearLoss":
        return [
          "Be alert for excessive fatigue, irritability, or preoccupation with food.",
          "If loss is unintentional or feels too fast, consider increasing intake slightly and/or speaking with a professional.",
          ...general,
        ];
      case "gentleGain":
        return [
          "Anchor your gain around higher-quality foods and regular strength training if muscle is the goal.",
          "Monitor waist or other measurements so gain is mostly in the direction you want.",
          ...general,
        ];
      case "clearGain":
        return [
          "If gain is intentional, check that you’re comfortable with the pace and how your clothes fit.",
          "If gain is unintentional, reviewing sleep, stress eating, liquid calories, and snacking may help.",
          ...general,
        ];
      case "mixed":
      default:
        return [
          "Collect more data (e.g., 4–8 weeks) before making big changes based only on the scale.",
          ...general,
        ];
    }
  };

  const badgeClass = (level) => {
    switch (level) {
      case "stable":
        return "bg-emerald-100 text-emerald-700";
      case "fluctuating":
        return "bg-yellow-100 text-yellow-700";
      case "gentleLoss":
      case "clearLoss":
        return "bg-blue-100 text-blue-700";
      case "gentleGain":
      case "clearGain":
        return "bg-orange-100 text-orange-700";
      case "mixed":
        return "bg-purple-100 text-purple-700";
      default:
        return "bg-gray-100 text-gray-700";
    }
  };

  return (
    <div className="min-h-screen bg-gray-100 flex justify-center py-10 px-4">
      <div className="w-full max-w-md bg-white shadow-md rounded-xl p-6">
        <h2 className="text-2xl font-semibold text-center mb-2">
          Weight Stability Detector
        </h2>
        <p className="text-gray-500 text-sm text-center mb-5">
          Look at short-term weight readings to see if things appear stable,
          drifting, or fluctuating. Educational only and{" "}
          <span className="font-semibold">not</span> medical or diagnostic
          advice.
        </p>

        {/* FORM */}
        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Row: Age + Sex */}
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="text-sm font-medium block">Age (years)</label>
              <input
                className={inputBase}
                type="number"
                placeholder="e.g. 32"
                value={age}
                onChange={(e) => setAge(e.target.value)}
                required
              />
            </div>
            <div className="space-y-1">
              <label className="text-sm font-medium block">Sex</label>
              <select
                className={inputBase}
                value={sex}
                onChange={(e) => setSex(e.target.value)}
              >
                <option value="female">Female</option>
                <option value="male">Male</option>
                <option value="other">Other / Prefer not to say</option>
              </select>
            </div>
          </div>

          {/* Unit + Goal */}
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="text-sm font-medium block">
                Weight unit
              </label>
              <select
                className={inputBase}
                value={unit}
                onChange={(e) => setUnit(e.target.value)}
              >
                <option value="kg">Kilograms (kg)</option>
                <option value="lb">Pounds (lb)</option>
              </select>
            </div>

            <div className="space-y-1">
              <label className="text-sm font-medium block">
                Current main goal
              </label>
              <select
                className={inputBase}
                value={goal}
                onChange={(e) => setGoal(e.target.value)}
              >
                <option value="maintain">Maintain weight range</option>
                <option value="lose">Lose weight</option>
                <option value="gain">Gain weight / muscle</option>
                <option value="recomposition">
                  Recomposition (muscle up, fat down)
                </option>
              </select>
            </div>
          </div>

          {/* Weights */}
          <div className="space-y-1">
            <label className="text-sm font-medium block">
              Recent scale readings ({unit})
            </label>
            <div className="grid grid-cols-2 gap-3">
              <input
                className={inputBase}
                type="number"
                placeholder={`Reading 1`}
                value={w1}
                onChange={(e) => setW1(e.target.value)}
              />
              <input
                className={inputBase}
                type="number"
                placeholder={`Reading 2`}
                value={w2}
                onChange={(e) => setW2(e.target.value)}
              />
              <input
                className={inputBase}
                type="number"
                placeholder={`Reading 3`}
                value={w3}
                onChange={(e) => setW3(e.target.value)}
              />
              <input
                className={inputBase}
                type="number"
                placeholder={`Reading 4 (optional)`}
                value={w4}
                onChange={(e) => setW4(e.target.value)}
              />
            </div>
            <p className="text-[11px] text-gray-400">
              Use 3–4 recent readings (e.g., consecutive days or weekly check-ins),
              ideally taken in similar conditions.
            </p>
          </div>

          <button
            type="submit"
            className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2 rounded-lg text-sm transition"
          >
            Detect Stability
          </button>
        </form>

        {/* ERROR */}
        {error && (
          <p className="mt-4 bg-red-100 text-red-600 p-3 rounded-lg text-sm">
            {error}
          </p>
        )}

        {/* RESULT */}
        {result && (
          <div className="bg-gray-50 p-4 rounded-lg shadow-inner mt-6">
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-lg font-medium">Your Pattern Snapshot</h3>
              <span
                className={`px-2 py-1 rounded-full text-xs font-semibold ${badgeClass(
                  result.zone.level
                )}`}
              >
                {result.zone.label}
              </span>
            </div>

            {/* Numbers summary */}
            <div className="text-xs text-gray-500 mb-3 space-y-1">
              <p>
                Average:{" "}
                <span className="font-semibold">
                  {result.analysis.mean} {result.meta.unit}
                </span>
              </p>
              <p>
                First → Last change:{" "}
                <span className="font-semibold">
                  {result.analysis.deltaAbs > 0 ? "+" : ""}
                  {result.analysis.deltaAbs} {result.meta.unit} (
                  {result.analysis.deltaPct > 0 ? "+" : ""}
                  {result.analysis.deltaPct}
                  %)
                </span>
              </p>
              <p>
                Range (min–max):{" "}
                <span className="font-semibold">
                  {result.analysis.min} – {result.analysis.max}{" "}
                  {result.meta.unit} ({result.analysis.rangePct}% spread)
                </span>
              </p>
            </div>

            <p className="text-sm text-gray-700 mb-2">
              {result.zone.description}
            </p>
            <p className="text-sm text-gray-700 mb-3">
              {result.interpretation}
            </p>

            {result.tips?.length > 0 && (
              <>
                <h4 className="text-sm font-semibold mb-1">
                  Helpful context & habit ideas:
                </h4>
                <ul className="list-disc list-inside text-sm text-gray-700 space-y-1">
                  {result.tips.map((tip, idx) => (
                    <li key={idx}>{tip}</li>
                  ))}
                </ul>
              </>
            )}

            <hr className="my-3" />

            <p className="text-[11px] text-gray-400">
              Scale weight is only one signal and can change from fluids,
              digestion, and hormones. This tool looks at simple trends over a
              short window and does not replace professional medical or
              nutritional advice.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
