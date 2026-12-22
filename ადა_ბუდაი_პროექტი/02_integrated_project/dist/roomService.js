"use strict";
// =========================================================================
// სტუდენტი 3: ადა ბუდაი
// მოდული: ოთახის სერვისი და დამატებითი ხარჯები (ინტეგრირებული ვერსია)
// =========================================================================
function getDefaultServiceItems() {
    return [
        { id: "srv-1", name: "მინერალური წყალი და წვენები", category: "minibar", categoryLabel: "მინი-ბარი", price: 35, selected: true },
        { id: "srv-2", name: "პრემიუმ ყავა და შოკოლადი", category: "minibar", categoryLabel: "მინი-ბარი", price: 45, selected: true },
        { id: "srv-3", name: "ადგილობრივი ღვინის ნაკრები", category: "minibar", categoryLabel: "მინი-ბარი", price: 85, selected: true },
        { id: "srv-4", name: "სარელაქსაციო მასაჟი (60 წთ)", category: "spa", categoryLabel: "სპა ცენტრი", price: 140, selected: true },
        { id: "srv-5", name: "საუნა და თერმული აუზი", category: "spa", categoryLabel: "სპა ცენტრი", price: 90, selected: true },
        { id: "srv-6", name: "სახის მოვლის სპა პროცედურა", category: "spa", categoryLabel: "სპა ცენტრი", price: 110, selected: true },
    ];
}
function calculateRoomServiceCart(input) {
    const safeDepositMax = Math.max(0, input.depositMaxLimit);
    const safeFreeLimitInput = Math.max(0, input.freeLimitAmount);
    // ლოგიკური ოპერატორები (&&, ||, !)
    const isEligibleForPerk = !input.isAccountBlocked && (input.isVipGuest || input.hasPromoPackage);
    const hasFreeLimitAccess = isEligibleForPerk && safeFreeLimitInput > 0;
    let eligibilityReason;
    if (input.isAccountBlocked) {
        eligibilityReason = "ანგარიში შეზღუდულია — უფასო ლიმიტი არ მოქმედებს.";
    }
    else if (hasFreeLimitAccess) {
        eligibilityReason = `უფასო ლიმიტი აქტიურია (${safeFreeLimitInput} ₾).`;
    }
    else {
        eligibilityReason = "სტუმარს არ აქვს გააქტიურებული უფასო ლიმიტი მინი-ბარსა და სპაზე.";
    }
    const chosenItems = input.items.filter((item) => item.selected);
    let remainingFreeLimit = hasFreeLimitAccess ? safeFreeLimitInput : 0;
    let runningDebt = 0;
    let totalOriginalPrice = 0;
    let totalFreeDiscount = 0;
    let addedCount = 0;
    let stoppedCount = 0;
    let stoppedByDeposit = false;
    const cartEntries = [];
    // while ციკლი კალათის შესავსებად დეპოზიტის მაქსიმუმამდე
    let index = 0;
    while (index < chosenItems.length && runningDebt <= safeDepositMax) {
        const item = chosenItems[index];
        const isCoveredCategory = item.category === "minibar" || item.category === "spa";
        const canApplyFree = hasFreeLimitAccess && isCoveredCategory && remainingFreeLimit > 0;
        const freeCoveredAmount = canApplyFree
            ? Math.min(item.price, remainingFreeLimit)
            : 0;
        const chargedAmount = item.price - freeCoveredAmount;
        if (runningDebt + chargedAmount <= safeDepositMax) {
            runningDebt += chargedAmount;
            remainingFreeLimit -= freeCoveredAmount;
            totalOriginalPrice += item.price;
            totalFreeDiscount += freeCoveredAmount;
            addedCount += 1;
            const statusText = freeCoveredAmount === item.price
                ? "დამატებულია (უფასო ლიმიტით)"
                : freeCoveredAmount > 0
                    ? "დამატებულია (ნაწილობრივი ფასდაკლებით)"
                    : "დამატებულია";
            cartEntries.push({
                name: item.name,
                categoryLabel: item.categoryLabel,
                originalPrice: item.price,
                freeCoveredAmount: freeCoveredAmount,
                chargedAmount: chargedAmount,
                runningDebt: runningDebt,
                statusText: statusText,
                added: true,
            });
            index += 1;
        }
        else {
            stoppedByDeposit = true;
            break;
        }
    }
    while (index < chosenItems.length) {
        const skipped = chosenItems[index];
        stoppedCount += 1;
        cartEntries.push({
            name: skipped.name,
            categoryLabel: skipped.categoryLabel,
            originalPrice: skipped.price,
            freeCoveredAmount: 0,
            chargedAmount: 0,
            runningDebt: runningDebt,
            statusText: "არ დაემატა (დეპოზიტის ლიმიტი ამოიწურა)",
            added: false,
        });
        index += 1;
    }
    return {
        guestName: input.guestName.trim() || "სტუმარი",
        hasFreeLimitAccess: hasFreeLimitAccess,
        eligibilityReason: eligibilityReason,
        depositMaxLimit: safeDepositMax,
        totalOriginalPrice: totalOriginalPrice,
        totalFreeDiscount: totalFreeDiscount,
        totalDebtToPay: runningDebt,
        remainingDeposit: Math.max(0, safeDepositMax - runningDebt),
        addedCount: addedCount,
        stoppedCount: stoppedCount,
        stoppedByDeposit: stoppedByDeposit,
        cartEntries: cartEntries,
    };
}
function buildRoomServiceLogLines(result) {
    const lines = [
        "=== [3] ადა ბუდაი — ოთახის სერვისი და დამატებითი ხარჯები ===",
        `უფასო ლიმიტი: ${result.hasFreeLimitAccess ? "აქტიური" : "არააქტიური"} | დეპოზიტის მაქსიმუმი: ${result.depositMaxLimit} ₾`,
    ];
    let idx = 0;
    while (idx < result.cartEntries.length) {
        const entry = result.cartEntries[idx];
        lines.push(`  ${idx + 1}. [${entry.categoryLabel}] ${entry.name}: ${entry.chargedAmount} ₾ (ჯამი: ${entry.runningDebt} ₾) — ${entry.statusText}`);
        idx += 1;
    }
    lines.push(`დამატებული: ${result.addedCount} | შეჩერებული: ${result.stoppedCount} | დაზოგილი: ${result.totalFreeDiscount} ₾ | დავალიანება: ${result.totalDebtToPay} ₾`);
    return lines;
}
