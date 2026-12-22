"use strict";
// =========================================================================
// სტუდენტი 1: არმენ ბადიკიანი
// მოდული: ოთახის ტარიფი სეზონურობით (ინტეგრირებული ვერსია)
// =========================================================================
function getSeasonDetails(season) {
    // switch-case სეზონის განსასაზღვრად (High / Shoulder / Low Season)
    switch (season) {
        case "high":
            return { label: "მაღალი სეზონი", baseRate: 220, multiplier: 1.25 };
        case "low":
            return { label: "დაბალი სეზონი", baseRate: 130, multiplier: 1.0 };
        case "shoulder":
            return { label: "საშუალო სეზონი", baseRate: 175, multiplier: 1.1 };
        default:
            return { label: "დაბალი სეზონი", baseRate: 130, multiplier: 1.0 };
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
    // არითმეტიკული ოპერატორები დამატებითი საწოლის ღირებულების გამოსათვლელად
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
    // for ციკლი სასტუმროში ყოფნის თითოეული დღის თარიღისა და დღიური ღირებულებისთვის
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
        "=== [1] არმენ ბადიკიანი — ოთახის ტარიფი სეზონურობით ===",
        `სტუმარი: ${result.guestName} | სეზონი: ${result.seasonLabel} (×${result.seasonMultiplier})`,
        `სტუმრები: ${result.guestsCount} | დამატებითი საწოლი: ${result.extraBedsCount} ც. (${result.extraBedFeePerNight} ₾/ღამე)`,
        `დღიური ტარიფი: ${result.baseNightRate} ₾ + ${result.extraBedFeePerNight} ₾ = ${result.dailyTotal} ₾`,
    ];
    for (let i = 0; i < result.schedule.length; i++) {
        const row = result.schedule[i];
        lines.push(`  დღე ${row.dayNumber} (${row.dateFormatted}): ${row.dailyTotal} ₾`);
    }
    lines.push(`ჯამური განთავსების ღირებულება (${result.nights} ღამე): ${result.totalStayCost} ₾`);
    return lines;
}
