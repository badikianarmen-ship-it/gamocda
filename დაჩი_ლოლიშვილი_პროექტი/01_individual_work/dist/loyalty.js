"use strict";
// =========================================================================
// სტუდენტი 2: დაჩი ლოლიშვილი
// მოდული: ლოიალობის პროგრამა და ქულები (სცენარი 4 — სასტუმროს რეზერვაცია)
// მოთხოვნები:
//   - if/else კონსტრუქცია სტატუსის მისანიჭებლად (Silver / Gold / Platinum)
//     გატარებული ღამეების მიხედვით
//   - forEach ციკლი წარსულში გადახდილი ყველა ინვოისის შესაკრებად და
//     შედეგის console.log()-ით გამოსატანად
//   - ტიპიზებული ცვლადები, ინტერფეისები და ფუნქციები (TypeScript strict)
// =========================================================================
function calculateLoyaltyStatus(input) {
    const nights = Math.max(0, Math.floor(input.nightsStayedHistory));
    let statusCode;
    let statusLabel;
    let discountPercent;
    let pointsPerTenGel;
    let nextTierHint;
    // if / else if / else კონსტრუქცია ლოიალობის სტატუსის მისანიჭებლად
    if (nights >= 25) {
        statusCode = "platinum";
        statusLabel = "პლატინის სტატუსი";
        discountPercent = 15;
        pointsPerTenGel = 3;
        nextTierHint = "მიღწეულია მაქსიმალური პლატინის სტატუსი!";
    }
    else if (nights >= 10) {
        statusCode = "gold";
        statusLabel = "ოქროს სტატუსი";
        discountPercent = 10;
        pointsPerTenGel = 2;
        nextTierHint = `პლატინის სტატუსამდე დარჩა ${25 - nights} ღამე.`;
    }
    else {
        statusCode = "silver";
        statusLabel = "ვერცხლის სტატუსი";
        discountPercent = 5;
        pointsPerTenGel = 1;
        nextTierHint = `ოქროს სტატუსამდე დარჩა ${10 - nights} ღამე.`;
    }
    // forEach ციკლი წარსულში გადახდილი ყველა ინვოისის შესაკრებად
    let totalPastInvoices = 0;
    input.invoices.forEach((invoice) => {
        totalPastInvoices += Math.max(0, invoice.amount);
    });
    const earnedPoints = Math.floor(totalPastInvoices / 10) * pointsPerTenGel;
    return {
        guestName: input.guestName.trim() || "სტუმარი",
        nightsStayedHistory: nights,
        statusCode: statusCode,
        statusLabel: statusLabel,
        discountPercent: discountPercent,
        pointsPerTenGel: pointsPerTenGel,
        totalPastInvoices: totalPastInvoices,
        invoicesCount: input.invoices.length,
        earnedPoints: earnedPoints,
        nextTierHint: nextTierHint,
    };
}
function buildLoyaltyLogLines(result, invoices) {
    const lines = [
        "=== სტუდენტი 2 (დაჩი ლოლიშვილი) — ლოიალობის პროგრამა და ქულები ===",
        `სტუმარი: ${result.guestName}`,
        `გატარებული ღამეების რაოდენობა: ${result.nightsStayedHistory}`,
        `მინიჭებული სტატუსი: ${result.statusLabel}`,
        `ფასდაკლება განთავსებაზე: ${result.discountPercent}%`,
        "--- წარსული ინვოისები (forEach ციკლი) ---",
    ];
    invoices.forEach((inv, index) => {
        lines.push(`${index + 1}. [${inv.id}] ${inv.date} — ${inv.description}: ${inv.amount} ₾`);
    });
    lines.push(`გადახდილი ინვოისების სრული ჯამი (${result.invoicesCount} ინვოისი): ${result.totalPastInvoices} ₾`);
    lines.push(`დაგროვებული ლოიალობის ქულები: ${result.earnedPoints} ქულა (${result.pointsPerTenGel} ქულა ყოველ 10 ₾-ზე)`);
    lines.push(result.nextTierHint);
    return lines;
}
function printLoyaltyToConsole(result, invoices) {
    const lines = buildLoyaltyLogLines(result, invoices);
    lines.forEach((line) => {
        console.log(line);
    });
    return lines;
}
function getDefaultInvoices() {
    return [
        { id: "ინვ-101", date: "14.01.2026", description: "ზამთრის დასვენება (3 ღამე)", amount: 420 },
        { id: "ინვ-118", date: "28.03.2026", description: "გაზაფხულის ვიზიტი (4 ღამე)", amount: 640 },
        { id: "ინვ-142", date: "19.06.2026", description: "საზაფხულო ჯავშანი (5 ღამე)", amount: 1180 },
        { id: "ინვ-165", date: "03.09.2026", description: "შემოდგომის ტური (2 ღამე)", amount: 360 },
    ];
}
function renderLoyaltyIndividualApp() {
    const guestInput = document.getElementById("ly-guest");
    const nightsInput = document.getElementById("ly-nights");
    const invDescInput = document.getElementById("ly-inv-desc");
    const invAmountInput = document.getElementById("ly-inv-amount");
    const invDateInput = document.getElementById("ly-inv-date");
    const addBtn = document.getElementById("ly-add-btn");
    const kpiTier = document.getElementById("ly-kpi-tier");
    const kpiDiscount = document.getElementById("ly-kpi-discount");
    const kpiInvoices = document.getElementById("ly-kpi-invoices");
    const kpiPoints = document.getElementById("ly-kpi-points");
    const hintBox = document.getElementById("ly-hint");
    const tbody = document.getElementById("ly-invoices-body");
    const consoleBox = document.getElementById("ly-console");
    if (!nightsInput || !tbody) {
        return;
    }
    let invoices = getDefaultInvoices();
    let nextInvoiceNum = 170;
    const update = () => {
        const result = calculateLoyaltyStatus({
            guestName: guestInput ? guestInput.value : "გიორგი ბერიძე",
            nightsStayedHistory: Number(nightsInput.value) || 0,
            invoices: invoices,
        });
        if (kpiTier) {
            const pillClass = result.statusCode === "platinum"
                ? "pill pill-platinum"
                : result.statusCode === "gold"
                    ? "pill pill-gold"
                    : "pill pill-silver";
            kpiTier.innerHTML = `<span class="${pillClass}">${result.statusLabel}</span>`;
        }
        if (kpiDiscount)
            kpiDiscount.textContent = `${result.discountPercent}%`;
        if (kpiInvoices)
            kpiInvoices.textContent = `${result.totalPastInvoices} ₾`;
        if (kpiPoints)
            kpiPoints.textContent = `${result.earnedPoints} ქულა`;
        if (hintBox)
            hintBox.textContent = result.nextTierHint;
        tbody.innerHTML = invoices
            .map((inv, idx) => `<tr>
            <td>${inv.id}</td>
            <td>${inv.date}</td>
            <td>${inv.description}</td>
            <td class="num"><strong>${inv.amount} ₾</strong></td>
            <td class="num"><button type="button" class="btn-danger-sm" data-remove-idx="${idx}">წაშლა</button></td>
          </tr>`)
            .join("");
        const removeButtons = tbody.querySelectorAll("[data-remove-idx]");
        removeButtons.forEach((btn) => {
            btn.addEventListener("click", () => {
                const idx = Number(btn.dataset.removeIdx);
                invoices = invoices.filter((_, i) => i !== idx);
                update();
            });
        });
        console.clear();
        const lines = printLoyaltyToConsole(result, invoices);
        if (consoleBox) {
            consoleBox.textContent = lines.join("\n");
        }
    };
    if (addBtn) {
        addBtn.addEventListener("click", () => {
            const desc = invDescInput && invDescInput.value.trim()
                ? invDescInput.value.trim()
                : "დამატებითი სტუმრობა";
            const amount = invAmountInput ? Number(invAmountInput.value) : 0;
            const dateRaw = invDateInput ? invDateInput.value : "";
            if (!amount || amount <= 0) {
                return;
            }
            let formattedDate = "22.12.2026";
            if (dateRaw && dateRaw.includes("-")) {
                const parts = dateRaw.split("-");
                if (parts.length === 3) {
                    formattedDate = `${parts[2]}.${parts[1]}.${parts[0]}`;
                }
            }
            invoices.push({
                id: `ინვ-${nextInvoiceNum++}`,
                date: formattedDate,
                description: desc,
                amount: Math.round(amount),
            });
            if (invDescInput)
                invDescInput.value = "";
            if (invAmountInput)
                invAmountInput.value = "";
            update();
        });
    }
    [guestInput, nightsInput].forEach((el) => {
        if (el) {
            el.addEventListener("input", update);
        }
    });
    update();
}
document.addEventListener("DOMContentLoaded", renderLoyaltyIndividualApp);
