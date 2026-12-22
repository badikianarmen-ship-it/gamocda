"use strict";
// =========================================================================
// სტუდენტი 2: დაჩი ლოლიშვილი
// მოდული: ლოიალობის პროგრამა და ქულები (ინტეგრირებული ვერსია)
// =========================================================================
function getDefaultInvoices() {
    return [
        { id: "ინვ-101", date: "14.01.2026", description: "ზამთრის დასვენება (3 ღამე)", amount: 420 },
        { id: "ინვ-118", date: "28.03.2026", description: "გაზაფხულის ვიზიტი (4 ღამე)", amount: 640 },
        { id: "ინვ-142", date: "19.06.2026", description: "საზაფხულო ჯავშანი (5 ღამე)", amount: 1180 },
        { id: "ინვ-165", date: "03.09.2026", description: "შემოდგომის ტური (2 ღამე)", amount: 360 },
    ];
}
function calculateLoyaltyStatus(input) {
    const nights = Math.max(0, Math.floor(input.nightsStayedHistory));
    let statusCode;
    let statusLabel;
    let discountPercent;
    let pointsPerTenGel;
    let nextTierHint;
    // if / else if / else სტატუსის მისანიჭებლად (Silver / Gold / Platinum)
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
        "=== [2] დაჩი ლოლიშვილი — ლოიალობის პროგრამა და ქულები ===",
        `გატარებული ღამეები: ${result.nightsStayedHistory} | სტატუსი: ${result.statusLabel} (ფასდაკლება ${result.discountPercent}%)`,
    ];
    invoices.forEach((inv, index) => {
        lines.push(`  ${index + 1}. [${inv.id}] ${inv.date} — ${inv.description}: ${inv.amount} ₾`);
    });
    lines.push(`გადახდილი ინვოისების ჯამი (${result.invoicesCount} ც.): ${result.totalPastInvoices} ₾ | ქულები: ${result.earnedPoints}`);
    lines.push(result.nextTierHint);
    return lines;
}
