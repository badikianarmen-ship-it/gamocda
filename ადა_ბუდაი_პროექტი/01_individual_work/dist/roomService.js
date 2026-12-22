"use strict";
// =========================================================================
// სტუდენტი 3: ადა ბუდაი
// მოდული: ოთახის სერვისი და დამატებითი ხარჯები (სცენარი 4 — სასტუმროს რეზერვაცია)
// მოთხოვნები:
//   - მინი-ბარიდან და სპა ცენტრიდან შეკვეთილი სერვისების საფასურის დათვლა
//   - ლოგიკური ოპერატორები (&&, ||, !) უფასო ლიმიტის შესამოწმებლად
//   - while ციკლი სერვისების კალათაში დასამატებლად მანამ, სანამ ჯამური
//     დავალიანება არ მიაღწევს სასტუმროს დეპოზიტის მაქსიმუმს
//   - ტიპიზებული ცვლადები, ინტერფეისები და ფუნქციები (TypeScript strict)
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
    // ლოგიკური ოპერატორები (&&, ||, !):
    // სტუმარს ეკუთვნის უფასო ლიმიტი თუ არ არის დაბლოკილი (!) და
    // არის VIP სტუმარი ან (||) აქვს პრომო პაკეტი, ხოლო ლიმიტის თანხა > 0 (&&).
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
    // while ციკლი სერვისების კალათაში დასამატებლად დეპოზიტის მაქსიმუმამდე
    let index = 0;
    while (index < chosenItems.length && runningDebt <= safeDepositMax) {
        const item = chosenItems[index];
        // ლოგიკური შემოწმება: ეკუთვნის თუ არა სერვისი მინი-ბარს ან სპას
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
            // დეპოზიტის ლიმიტის გადაჭარბების თავიდან აცილება — ვჩერდებით!
            stoppedByDeposit = true;
            break;
        }
    }
    // დარჩენილი სერვისები, რომლებიც აღარ მოთავსდა დეპოზიტის ლიმიტში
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
        "=== სტუდენტი 3 (ადა ბუდაი) — ოთახის სერვისი და დამატებითი ხარჯები ===",
        `სტუმარი: ${result.guestName}`,
        `უფასო ლიმიტის სტატუსი: ${result.hasFreeLimitAccess ? "კი" : "არა"} — ${result.eligibilityReason}`,
        `დეპოზიტის მაქსიმალური ლიმიტი: ${result.depositMaxLimit} ₾`,
        "--- კალათის შევსება (while ციკლი) ---",
    ];
    let idx = 0;
    while (idx < result.cartEntries.length) {
        const entry = result.cartEntries[idx];
        lines.push(`${idx + 1}. [${entry.categoryLabel}] ${entry.name} — ფასი: ${entry.originalPrice} ₾ | ლიმიტით დაიფარა: ${entry.freeCoveredAmount} ₾ | გადასახდელი: ${entry.chargedAmount} ₾ | მიმდინარე დავალიანება: ${entry.runningDebt} ₾ — ${entry.statusText}`);
        idx += 1;
    }
    lines.push(`დამატებული სერვისები: ${result.addedCount} | შეჩერებული ლიმიტის გამო: ${result.stoppedCount}`);
    lines.push(`სულ დაზოგილი უფასო ლიმიტით: ${result.totalFreeDiscount} ₾`);
    lines.push(`ჯამური დამატებითი დავალიანება: ${result.totalDebtToPay} ₾ (დარჩენილი დეპოზიტი: ${result.remainingDeposit} ₾)`);
    return lines;
}
function printRoomServiceToConsole(result) {
    const lines = buildRoomServiceLogLines(result);
    for (let i = 0; i < lines.length; i++) {
        console.log(lines[i]);
    }
    return lines;
}
function renderRoomServiceIndividualApp() {
    const guestInput = document.getElementById("rs-guest");
    const depositInput = document.getElementById("rs-deposit");
    const freeLimitInput = document.getElementById("rs-freelimit");
    const vipCheck = document.getElementById("rs-vip");
    const promoCheck = document.getElementById("rs-promo");
    const blockedCheck = document.getElementById("rs-blocked");
    const catalogEl = document.getElementById("rs-catalog");
    const kpiDebt = document.getElementById("rs-kpi-debt");
    const kpiSaved = document.getElementById("rs-kpi-saved");
    const kpiRemain = document.getElementById("rs-kpi-remain");
    const kpiLimit = document.getElementById("rs-kpi-limit");
    const noticeBox = document.getElementById("rs-notice");
    const tbody = document.getElementById("rs-cart-body");
    const consoleBox = document.getElementById("rs-console");
    if (!depositInput || !freeLimitInput || !catalogEl || !tbody) {
        return;
    }
    const items = getDefaultServiceItems();
    catalogEl.innerHTML = items
        .map((item, idx) => `<div class="service-item">
          <label>
            <input type="checkbox" data-srv-idx="${idx}" ${item.selected ? "checked" : ""} />
            <span>
              ${item.name}
              <div class="service-meta">${item.categoryLabel}</div>
            </span>
          </label>
          <span class="service-price">${item.price} ₾</span>
        </div>`)
        .join("");
    const update = () => {
        const result = calculateRoomServiceCart({
            guestName: guestInput ? guestInput.value : "გიორგი ბერიძე",
            isVipGuest: vipCheck ? vipCheck.checked : false,
            hasPromoPackage: promoCheck ? promoCheck.checked : false,
            isAccountBlocked: blockedCheck ? blockedCheck.checked : false,
            freeLimitAmount: Number(freeLimitInput.value) || 0,
            depositMaxLimit: Number(depositInput.value) || 0,
            items: items,
        });
        if (kpiDebt)
            kpiDebt.textContent = `${result.totalDebtToPay} ₾`;
        if (kpiSaved)
            kpiSaved.textContent = `${result.totalFreeDiscount} ₾`;
        if (kpiRemain)
            kpiRemain.textContent = `${result.remainingDeposit} ₾`;
        if (kpiLimit) {
            kpiLimit.innerHTML = result.hasFreeLimitAccess
                ? `<span class="pill pill-ok">აქტიური</span>`
                : `<span class="pill pill-danger">არააქტიური</span>`;
        }
        if (noticeBox) {
            noticeBox.className = result.stoppedByDeposit ? "notice warn" : "notice ok";
            noticeBox.textContent = result.stoppedByDeposit
                ? `${result.eligibilityReason} ყურადღება: ${result.stoppedCount} სერვისი აღარ დაემატა, რადგან დეპოზიტის მაქსიმალური ლიმიტი (${result.depositMaxLimit} ₾) ამოიწურა.`
                : `${result.eligibilityReason} ყველა არჩეული სერვისი მოთავსდა დეპოზიტის ლიმიტში.`;
        }
        tbody.innerHTML = result.cartEntries
            .map((entry) => `<tr>
            <td>${entry.name}</td>
            <td>${entry.categoryLabel}</td>
            <td class="num">${entry.originalPrice} ₾</td>
            <td class="num">${entry.freeCoveredAmount} ₾</td>
            <td class="num"><strong>${entry.chargedAmount} ₾</strong></td>
            <td class="num">${entry.runningDebt} ₾</td>
            <td><span class="pill ${entry.added ? "pill-ok" : "pill-danger"}">${entry.statusText}</span></td>
          </tr>`)
            .join("");
        console.clear();
        const lines = printRoomServiceToConsole(result);
        if (consoleBox) {
            consoleBox.textContent = lines.join("\n");
        }
    };
    catalogEl
        .querySelectorAll("[data-srv-idx]")
        .forEach((chk) => {
        chk.addEventListener("change", () => {
            const idx = Number(chk.dataset.srvIdx);
            items[idx].selected = chk.checked;
            update();
        });
    });
    [guestInput, depositInput, freeLimitInput, vipCheck, promoCheck, blockedCheck].forEach((el) => {
        if (el) {
            el.addEventListener("input", update);
            el.addEventListener("change", update);
        }
    });
    update();
}
document.addEventListener("DOMContentLoaded", renderRoomServiceIndividualApp);
