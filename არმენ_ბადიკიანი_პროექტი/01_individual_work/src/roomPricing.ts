// =========================================================================
// სტუდენტი 1: არმენ ბადიკიანი
// მოდული: ოთახის ტარიფი სეზონურობით (სცენარი 4 — სასტუმროს რეზერვაცია)
// მოთხოვნები:
//   - switch-case ოპერატორი სეზონის განსასაზღვრად (High Season / Low Season)
//   - არითმეტიკული ოპერატორები დამატებითი საწოლის ღირებულების დასამატებლად
//   - for ციკლი სასტუმროში ყოფნის თითოეული დღის თარიღისა და ფასის გამოსატანად
//   - ტიპიზებული ცვლადები, ინტერფეისები და ფუნქციები (TypeScript strict)
// =========================================================================

type SeasonCode = "high" | "low" | "shoulder";

interface RoomPricingInput {
  guestName: string;
  season: SeasonCode;
  checkInDate: string; // ფორმატი: YYYY-MM-DD
  nights: number;
  guestsCount: number;
  extraBedPricePerNight: number;
  includedGuests: number;
}

interface DailyPriceRow {
  dayNumber: number;
  dateFormatted: string;
  baseRate: number;
  extraBedCost: number;
  dailyTotal: number;
}

interface RoomPricingResult {
  guestName: string;
  season: SeasonCode;
  seasonLabel: string;
  seasonMultiplier: number;
  baseNightRate: number;
  extraBedsCount: number;
  extraBedFeePerNight: number;
  dailyTotal: number;
  nights: number;
  guestsCount: number;
  totalStayCost: number;
  schedule: DailyPriceRow[];
}

function getSeasonDetails(season: SeasonCode): {
  label: string;
  baseRate: number;
  multiplier: number;
} {
  // switch-case ოპერატორი სეზონის მიხედვით საბაზისო ტარიფის დასადგენად
  switch (season) {
    case "high":
      return {
        label: "მაღალი სეზონი",
        baseRate: 220,
        multiplier: 1.25,
      };
    case "low":
      return {
        label: "დაბალი სეზონი",
        baseRate: 130,
        multiplier: 1.0,
      };
    case "shoulder":
      return {
        label: "საშუალო სეზონი",
        baseRate: 175,
        multiplier: 1.1,
      };
    default:
      return {
        label: "დაბალი სეზონი",
        baseRate: 130,
        multiplier: 1.0,
      };
  }
}

function formatDateGeorgian(date: Date): string {
  const day: string = String(date.getDate()).padStart(2, "0");
  const month: string = String(date.getMonth() + 1).padStart(2, "0");
  const year: number = date.getFullYear();
  return `${day}.${month}.${year}`;
}

function calculateRoomPricing(input: RoomPricingInput): RoomPricingResult {
  const seasonInfo = getSeasonDetails(input.season);

  // არითმეტიკული ოპერატორები: სეზონური კოეფიციენტი და დამატებითი საწოლების ღირებულება
  const effectiveBaseRate: number = Math.round(
    seasonInfo.baseRate * seasonInfo.multiplier
  );
  const safeNights: number = Math.max(1, Math.floor(input.nights));
  const safeGuests: number = Math.max(1, Math.floor(input.guestsCount));

  const extraBedsCount: number =
    safeGuests > input.includedGuests ? safeGuests - input.includedGuests : 0;
  const extraBedFeePerNight: number =
    extraBedsCount * Math.max(0, input.extraBedPricePerNight);
  const dailyTotal: number = effectiveBaseRate + extraBedFeePerNight;

  const schedule: DailyPriceRow[] = [];
  let totalStayCost: number = 0;

  const startDate: Date = input.checkInDate
    ? new Date(`${input.checkInDate}T00:00:00`)
    : new Date();
  const validStartDate: Date = Number.isNaN(startDate.getTime())
    ? new Date()
    : startDate;

  // for ციკლი სასტუმროში ყოფნის თითოეული დღის თარიღისა და ღირებულების გამოსათვლელად
  for (let i: number = 0; i < safeNights; i++) {
    const currentDay: Date = new Date(validStartDate);
    currentDay.setDate(validStartDate.getDate() + i);

    const row: DailyPriceRow = {
      dayNumber: i + 1,
      dateFormatted: formatDateGeorgian(currentDay),
      baseRate: effectiveBaseRate,
      extraBedCost: extraBedFeePerNight,
      dailyTotal: dailyTotal,
    };

    schedule.push(row);
    totalStayCost += row.dailyTotal;
  }

  return {
    guestName: input.guestName.trim() || "სტუმარი",
    season: input.season,
    seasonLabel: seasonInfo.label,
    seasonMultiplier: seasonInfo.multiplier,
    baseNightRate: effectiveBaseRate,
    extraBedsCount: extraBedsCount,
    extraBedFeePerNight: extraBedFeePerNight,
    dailyTotal: dailyTotal,
    nights: safeNights,
    guestsCount: safeGuests,
    totalStayCost: totalStayCost,
    schedule: schedule,
  };
}

function buildRoomPricingLogLines(result: RoomPricingResult): string[] {
  const lines: string[] = [
    "=== სტუდენტი 1 (არმენ ბადიკიანი) — ოთახის ტარიფი სეზონურობით ===",
    `სტუმარი: ${result.guestName}`,
    `სეზონი: ${result.seasonLabel} (კოეფიციენტი: ×${result.seasonMultiplier})`,
    `სტუმრების რაოდენობა: ${result.guestsCount} | დამატებითი საწოლი: ${result.extraBedsCount} ც.`,
    `საბაზისო დღიური ტარიფი: ${result.baseNightRate} ₾ | დამატებითი საწოლები/ღამე: ${result.extraBedFeePerNight} ₾`,
    `სულ დღიური ღირებულება: ${result.dailyTotal} ₾`,
    "--- დღეების განრიგი (for ციკლი) ---",
  ];

  // თითოეული დღის თარიღი და ფასი
  for (let i: number = 0; i < result.schedule.length; i++) {
    const row: DailyPriceRow = result.schedule[i];
    lines.push(
      `დღე ${row.dayNumber} (${row.dateFormatted}): ოთახი ${row.baseRate} ₾ + დამატებითი საწოლი ${row.extraBedCost} ₾ = ${row.dailyTotal} ₾`
    );
  }

  lines.push(
    `ჯამური განთავსების ღირებულება (${result.nights} ღამე): ${result.totalStayCost} ₾`
  );
  return lines;
}

function printRoomPricingToConsole(result: RoomPricingResult): string[] {
  const lines: string[] = buildRoomPricingLogLines(result);
  for (let i: number = 0; i < lines.length; i++) {
    console.log(lines[i]);
  }
  return lines;
}

function renderRoomPricingIndividualApp(): void {
  const guestInput = document.getElementById("rp-guest") as HTMLInputElement | null;
  const seasonSelect = document.getElementById("rp-season") as HTMLSelectElement | null;
  const checkInInput = document.getElementById("rp-checkin") as HTMLInputElement | null;
  const nightsInput = document.getElementById("rp-nights") as HTMLInputElement | null;
  const guestsInput = document.getElementById("rp-guests") as HTMLInputElement | null;
  const extraBedInput = document.getElementById("rp-extrabed") as HTMLInputElement | null;
  const calcBtn = document.getElementById("rp-calc-btn") as HTMLButtonElement | null;

  const kpiDaily = document.getElementById("rp-kpi-daily");
  const kpiExtra = document.getElementById("rp-kpi-extra");
  const kpiTotal = document.getElementById("rp-kpi-total");
  const kpiSeason = document.getElementById("rp-kpi-season");
  const tbody = document.getElementById("rp-schedule-body");
  const consoleBox = document.getElementById("rp-console");

  if (!seasonSelect || !checkInInput || !nightsInput || !guestsInput || !extraBedInput) {
    return;
  }

  const update = (): void => {
    const input: RoomPricingInput = {
      guestName: guestInput ? guestInput.value : "გიორგი ბერიძე",
      season: (seasonSelect.value as SeasonCode) || "high",
      checkInDate: checkInInput.value || "2026-07-10",
      nights: Number(nightsInput.value) || 1,
      guestsCount: Number(guestsInput.value) || 2,
      extraBedPricePerNight: Number(extraBedInput.value) || 0,
      includedGuests: 2,
    };

    const result: RoomPricingResult = calculateRoomPricing(input);

    if (kpiDaily) kpiDaily.textContent = `${result.dailyTotal} ₾`;
    if (kpiExtra) kpiExtra.textContent = `${result.extraBedFeePerNight} ₾ (${result.extraBedsCount} ც.)`;
    if (kpiTotal) kpiTotal.textContent = `${result.totalStayCost} ₾`;
    if (kpiSeason) kpiSeason.textContent = `${result.seasonLabel}`;

    if (tbody) {
      tbody.innerHTML = result.schedule
        .map(
          (row: DailyPriceRow) =>
            `<tr>
              <td>დღე ${row.dayNumber}</td>
              <td>${row.dateFormatted}</td>
              <td class="num">${row.baseRate} ₾</td>
              <td class="num">${row.extraBedCost} ₾</td>
              <td class="num"><strong>${row.dailyTotal} ₾</strong></td>
            </tr>`
        )
        .join("");
    }

    console.clear();
    const lines: string[] = printRoomPricingToConsole(result);
    if (consoleBox) {
      consoleBox.textContent = lines.join("\n");
    }
  };

  if (calcBtn) {
    calcBtn.addEventListener("click", update);
  }
  [guestInput, seasonSelect, checkInInput, nightsInput, guestsInput, extraBedInput].forEach(
    (el) => {
      if (el) {
        el.addEventListener("input", update);
        el.addEventListener("change", update);
      }
    }
  );

  update();
}

document.addEventListener("DOMContentLoaded", renderRoomPricingIndividualApp);
