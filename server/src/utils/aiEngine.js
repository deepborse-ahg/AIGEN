const categoryRules = [
  {
    category: "Plumbing Repair",
    keywords: ["leak", "sink", "pipe", "faucet", "water pressure", "drain"],
    priceRange: "₹700 - ₹2500"
  },
  {
    category: "Electrical",
    keywords: ["switch", "outlet", "short", "wire", "breaker", "power"],
    priceRange: "₹800 - ₹3200"
  },
  {
    category: "Appliance Repair",
    keywords: ["dishwasher", "washer", "dryer", "fridge", "ac", "appliance"],
    priceRange: "₹900 - ₹4500"
  }
];

const STOP_WORDS = new Set([
  "the",
  "is",
  "am",
  "are",
  "a",
  "an",
  "to",
  "of",
  "in",
  "on",
  "for",
  "with",
  "my",
  "it",
  "and",
  "or",
  "at",
  "from",
  "by",
  "be",
  "was",
  "were",
  "this",
  "that",
  "there",
  "here",
  "have",
  "has",
  "had"
]);

function tokenize(text) {
  return String(text ?? "")
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter((token) => token && !STOP_WORDS.has(token));
}

export function detectCategory(problemText) {
  const normalized = problemText.toLowerCase();
  const scored = categoryRules
    .map((rule) => ({
      ...rule,
      score: rule.keywords.reduce(
        (count, keyword) => (normalized.includes(keyword) ? count + 1 : count),
        0
      )
    }))
    .sort((left, right) => right.score - left.score);

  const match = scored[0];
  if (!match || match.score === 0) {
    return {
      category: "General Service",
      priceRange: "Rs.500 - Rs.3000",
      confidence: "low"
    };
  }

  return {
    category: match.category,
    priceRange: match.priceRange,
    confidence: match.score > 1 ? "high" : "medium"
  };
}

export function rankTechnicians(technicians, category, problemText = "") {
  const problemTokens = new Set(tokenize(problemText));

  return [...technicians]
    .filter((technician) => technician.status === "approved")
    .sort((left, right) => {
      const leftCorpus = tokenize([
        left.category,
        ...(left.serviceCategories ?? []),
        ...(left.skills ?? []),
        left.specialty
      ].join(" "));
      const rightCorpus = tokenize([
        right.category,
        ...(right.serviceCategories ?? []),
        ...(right.skills ?? []),
        right.specialty
      ].join(" "));

      const leftKeywordScore = leftCorpus.reduce(
        (count, token) => (problemTokens.has(token) ? count + 1 : count),
        0
      );
      const rightKeywordScore = rightCorpus.reduce(
        (count, token) => (problemTokens.has(token) ? count + 1 : count),
        0
      );

      const leftCategoryBonus =
        category && category !== "General Service" && left.category === category ? 4 : 0;
      const rightCategoryBonus =
        category && category !== "General Service" && right.category === category ? 4 : 0;

      const leftScore =
        leftKeywordScore * 6 +
        leftCategoryBonus +
        left.rating * 5 +
        (left.isAvailable ? 2 : 0) -
        (left.distanceKm ?? 0);
      const rightScore =
        rightKeywordScore * 6 +
        rightCategoryBonus +
        right.rating * 5 +
        (right.isAvailable ? 2 : 0) -
        (right.distanceKm ?? 0);

      return rightScore - leftScore;
    })
    .slice(0, 5)
    .map((technician) => ({
      ...technician,
      id: technician._id.toString()
    }));
}
