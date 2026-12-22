"use strict";
// =========================================================================
// სტუდენტი 1: არმენ ბადიკიანი
// მოდული: ოთახის ტარიფი სეზონურობით (სცენარი 4 — სასტუმროს რეზერვაცია)
// მოთხოვნები:
//   - switch-case ოპერატორი სეზონის განსასაზღვრად (High Season / Low Season)
//   - არითმეტიკული ოპერატორები დამატებითი საწოლის ღირებულების დასამატებლად
//   - for ციკლი სასტუმროში ყოფნის თითოეული დღის თარიღისა და ფასის გამოსატანად
//   - ტიპიზებული ცვლადები, ინტერფეისები და ფუნქციები (TypeScript strict)
// =========================================================================
function getSeasonDetails(season) {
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
function formatDateGeorgian(date) {
    const day = String(date.getDate()).padStart(2, "0");
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const year = date.getFullYear();
    return `${day}.${month}.${year}`;
}
function calculateRoomPricing(input) {
    const seasonInfo = getSeasonDetails(input.season);
    // არითმეტიკული ოპერატორები: სეზონური კოეფიციენტი და დამატებითი საწოლების ღირებულება
    const effectiveBaseRate = Math.round(seasonInfo.baseRate * seasonInfo.multiplier);
    const safeNights = Math.max(1, Math.floor(input.nights));
    const safeGuests = Math.max(1, Math.floor(input.guestsCount));
    const extraBedsCount = safeGuests > input.includedGuests ? safeGuests - input.includedGuests : 0;
    const extraBedFeePerNight = extraBedsCount * Math.max(0, input.extraBedPricePerNight);
    const dailyTotal = effectiveBaseRate + extraBedFeePerNight;
    const schedule = [];
    let totalStayCost = 0;
    const startDate = input.checkInDate
        ? new Date(`${input.checkInDate}T00:00:00`)
        : new Date();
    const validStartDate = Number.isNaN(startDate.getTime())
        ? new Date()
        : startDate;
    // for ციკლი სასტუმროში ყოფნის თითოეული დღის თარიღისა და ღირებულების გამოსათვლელად
    for (let i = 0; i < safeNights; i++) {
        const currentDay = new Date(validStartDate);
        currentDay.setDate(validStartDate.getDate() + i);
        const row = {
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
function buildRoomPricingLogLines(result) {
    const lines = [
        "=== სტუდენტი 1 (არმენ ბადიკიანი) — ოთახის ტარიფი სეზონურობით ===",
        `სტუმარი: ${result.guestName}`,
        `სეზონი: ${result.seasonLabel} (კოეფიციენტი: ×${result.seasonMultiplier})`,
        `სტუმრების რაოდენობა: ${result.guestsCount} | დამატებითი საწოლი: ${result.extraBedsCount} ც.`,
        `საბაზისო დღიური ტარიფი: ${result.baseNightRate} ₾ | დამატებითი საწოლები/ღამე: ${result.extraBedFeePerNight} ₾`,
        `სულ დღიური ღირებულება: ${result.dailyTotal} ₾`,
        "--- დღეების განრიგი (for ციკლი) ---",
    ];
    // თითოეული დღის თარიღი და ფასი
    for (let i = 0; i < result.schedule.length; i++) {
        const row = result.schedule[i];
        lines.push(`დღე ${row.dayNumber} (${row.dateFormatted}): ოთახი ${row.baseRate} ₾ + დამატებითი საწოლი ${row.extraBedCost} ₾ = ${row.dailyTotal} ₾`);
    }
    lines.push(`ჯამური განთავსების ღირებულება (${result.nights} ღამე): ${result.totalStayCost} ₾`);
    return lines;
}
function printRoomPricingToConsole(result) {
    const lines = buildRoomPricingLogLines(result);
    for (let i = 0; i < lines.length; i++) {
        console.log(lines[i]);
    }
    return lines;
}
function renderRoomPricingIndividualApp() {
    const guestInput = document.getElementById("rp-guest");
    const seasonSelect = document.getElementById("rp-season");
    const checkInInput = document.getElementById("rp-checkin");
    const nightsInput = document.getElementById("rp-nights");
    const guestsInput = document.getElementById("rp-guests");
    const extraBedInput = document.getElementById("rp-extrabed");
    const calcBtn = document.getElementById("rp-calc-btn");
    const kpiDaily = document.getElementById("rp-kpi-daily");
    const kpiExtra = document.getElementById("rp-kpi-extra");
    const kpiTotal = document.getElementById("rp-kpi-total");
    const kpiSeason = document.getElementById("rp-kpi-season");
    const tbody = document.getElementById("rp-schedule-body");
    const consoleBox = document.getElementById("rp-console");
    if (!seasonSelect || !checkInInput || !nightsInput || !guestsInput || !extraBedInput) {
        return;
    }
    const update = () => {
        const input = {
            guestName: guestInput ? guestInput.value : "გიორგი ბერიძე",
            season: seasonSelect.value || "high",
            checkInDate: checkInInput.value || "2026-07-10",
            nights: Number(nightsInput.value) || 1,
            guestsCount: Number(guestsInput.value) || 2,
            extraBedPricePerNight: Number(extraBedInput.value) || 0,
            includedGuests: 2,
        };
        const result = calculateRoomPricing(input);
        if (kpiDaily)
            kpiDaily.textContent = `${result.dailyTotal} ₾`;
        if (kpiExtra)
            kpiExtra.textContent = `${result.extraBedFeePerNight} ₾ (${result.extraBedsCount} ც.)`;
        if (kpiTotal)
            kpiTotal.textContent = `${result.totalStayCost} ₾`;
        if (kpiSeason)
            kpiSeason.textContent = `${result.seasonLabel}`;
        if (tbody) {
            tbody.innerHTML = result.schedule
                .map((row) => `<tr>
              <td>დღე ${row.dayNumber}</td>
              <td>${row.dateFormatted}</td>
              <td class="num">${row.baseRate} ₾</td>
              <td class="num">${row.extraBedCost} ₾</td>
              <td class="num"><strong>${row.dailyTotal} ₾</strong></td>
            </tr>`)
                .join("");
        }
        console.clear();
        const lines = printRoomPricingToConsole(result);
        if (consoleBox) {
            consoleBox.textContent = lines.join("\n");
        }
    };
    if (calcBtn) {
        calcBtn.addEventListener("click", update);
    }
    [guestInput, seasonSelect, checkInInput, nightsInput, guestsInput, extraBedInput].forEach((el) => {
        if (el) {
            el.addEventListener("input", update);
            el.addEventListener("change", update);
        }
    });
    update();
}
document.addEventListener("DOMContentLoaded", renderRoomPricingIndividualApp);
