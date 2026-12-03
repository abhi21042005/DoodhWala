const USAGE_GUIDE = {
  adultLitresPerDay: 0.25,
  childLitresPerDay: 0.15,
  teaMilkLitresPerCup: 0.03,
  coffeeMilkLitresPerCup: 0.1,
};

export function calculateMilkRequirement(input) {
  const adults = clampInteger(input.adults, 0, 20);
  const children = clampInteger(input.children, 0, 20);
  const teaCups = clampInteger(input.teaCups, 0, 40);
  const coffeeCups = clampInteger(input.coffeeCups, 0, 40);
  const cookingLitres = clampNumber(input.cookingLitres, 0, 10);
  const weekendExtraLitres = clampNumber(input.weekendExtraLitres, 0, 10);

  const householdLitres = adults * USAGE_GUIDE.adultLitresPerDay + children * USAGE_GUIDE.childLitresPerDay;
  const drinksLitres = teaCups * USAGE_GUIDE.teaMilkLitresPerCup + coffeeCups * USAGE_GUIDE.coffeeMilkLitresPerCup;
  const weekdayLitres = roundTwo(householdLitres + drinksLitres + cookingLitres);
  const weekendLitres = roundTwo(weekdayLitres + weekendExtraLitres);
  const weeklyLitres = roundTwo(weekdayLitres * 5 + weekendLitres * 2);
  const monthlyLitres = roundTwo((weeklyLitres * 30) / 7);

  return {
    weekdayLitres,
    weekendLitres,
    weeklyLitres,
    monthlyLitres,
    averageDailyLitres: roundTwo(weeklyLitres / 7),
    formula: `(${adults} adults × 0.25 L) + (${children} children × 0.15 L) + (${teaCups} tea × 0.03 L) + (${coffeeCups} coffee × 0.10 L) + ${cookingLitres} L cooking`,
  };
}

export function estimateMilkCost(monthlyLitres, pricePerLitre) {
  return roundTwo(Math.max(0, Number(monthlyLitres) || 0) * Math.max(0, Number(pricePerLitre) || 0));
}

function clampInteger(value, min, max) {
  const numeric = Math.trunc(Number(value) || 0);
  return Math.min(max, Math.max(min, numeric));
}

function clampNumber(value, min, max) {
  const numeric = Number(value) || 0;
  return Math.min(max, Math.max(min, numeric));
}

function roundTwo(value) {
  return Math.round(value * 100) / 100;
}
