"use strict";
// =========================================================================
// გაერთიანებული პროექტი: სასტუმროს რეზერვაციის მართვის პანელი (სცენარი 4)
// გუნდი: არმენ ბადიკიანი (1), დაჩი ლოლიშვილი (2), ადა ბუდაი (3)
// =========================================================================
function initIntegratedDashboard() {
    const tabButtons = document.querySelectorAll("[data-tab-target]");
    const tabPanels = document.querySelectorAll("[data-tab-panel]");
    tabButtons.forEach((btn) => {
        btn.addEventListener("click", () => {
            const target = btn.dataset.tabTarget;
            tabButtons.forEach((b) => b.classList.remove("active"));
            tabPanels.forEach((p) => p.classList.remove("active"));
            btn.classList.add("active");
            const activePanel = document.querySelector(`[data-tab-panel="${target}"]`);
            if (activePanel)
                activePanel.classList.add("active");
        });
    });
    // საერთო სტუმრის ველი
    const sharedGuestInput = document.getElementById("shared-guest");
    // მოდული 1 — არმენ ბადიკიანი
    const seasonSelect = document.getElementById("rp-season");
    const checkInInput = document.getElementById("rp-checkin");
    const nightsInput = document.getElementById("rp-nights");
    const guestsInput = document.getElementById("rp-guests");
    const extraBedInput = document.getElementById("rp-extrabed");
    const rpTableBody = document.getElementById("rp-schedule-body");
    // მოდული 2 — დაჩი ლოლიშვილი
    const lyNightsInput = document.getElementById("ly-nights");
    const lyInvDescInput = document.getElementById("ly-inv-desc");
    const lyInvAmountInput = document.getElementById("ly-inv-amount");
    const lyInvDateInput = document.getElementById("ly-inv-date");
    const lyAddBtn = document.getElementById("ly-add-btn");
    const lyHintBox = document.getElementById("ly-hint");
    const lyTableBody = document.getElementById("ly-invoices-body");
    // მოდული 3 — ადა ბუდაი
    const rsDepositInput = document.getElementById("rs-deposit");
    const rsFreeLimitInput = document.getElementById("rs-freelimit");
    const rsVipCheck = document.getElementById("rs-vip");
    const rsPromoCheck = document.getElementById("rs-promo");
    const rsBlockedCheck = document.getElementById("rs-blocked");
    const rsCatalogEl = document.getElementById("rs-catalog");
    const rsNoticeBox = document.getElementById("rs-notice");
    const rsTableBody = document.getElementById("rs-cart-body");
    // შემაჯამებელი ელემენტები
    const kpiStay = document.getElementById("kpi-stay");
    const kpiLoyalty = document.getElementById("kpi-loyalty");
    const kpiService = document.getElementById("kpi-service");
    const kpiGrandTotal = document.getElementById("kpi-grand-total");
    const summaryLines = document.getElementById("summary-lines");
    const consoleBox = document.getElementById("integrated-console");
    const rpSummaryMini = document.getElementById("rp-summary-mini");
    const lySummaryMini = document.getElementById("ly-summary-mini");
    const rsSummaryMini = document.getElementById("rs-summary-mini");
    let invoices = getDefaultInvoices();
    let nextInvoiceNum = 170;
    const serviceItems = getDefaultServiceItems();
    if (rsCatalogEl) {
        rsCatalogEl.innerHTML = serviceItems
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
    }
    const updateAll = () => {
        const guestName = sharedGuestInput ? sharedGuestInput.value.trim() || "გიორგი ბერიძე" : "გიორგი ბერიძე";
        // 1. ოთახის ტარიფი
        const rpResult = calculateRoomPricing({
            guestName: guestName,
            season: seasonSelect?.value || "high",
            checkInDate: checkInInput?.value || "2026-07-10",
            nights: Number(nightsInput?.value) || 1,
            guestsCount: Number(guestsInput?.value) || 2,
            extraBedPricePerNight: Number(extraBedInput?.value) || 0,
            includedGuests: 2,
        });
        if (rpTableBody) {
            rpTableBody.innerHTML = rpResult.schedule
                .map((row) => `<tr>
              <td>დღე ${row.dayNumber}</td>
              <td>${row.dateFormatted}</td>
              <td class="num">${row.baseRate} ₾</td>
              <td class="num">${row.extraBedCost} ₾</td>
              <td class="num"><strong>${row.dailyTotal} ₾</strong></td>
            </tr>`)
                .join("");
        }
        if (rpSummaryMini) {
            rpSummaryMini.textContent = `${rpResult.seasonLabel} · ${rpResult.nights} ღამე · ${rpResult.dailyTotal} ₾/ღამე · სულ ${rpResult.totalStayCost} ₾`;
        }
        // 2. ლოიალობა და ინვოისები
        const lyResult = calculateLoyaltyStatus({
            guestName: guestName,
            nightsStayedHistory: Number(lyNightsInput?.value) || 0,
            invoices: invoices,
        });
        const pillClass = lyResult.statusCode === "platinum"
            ? "pill pill-platinum"
            : lyResult.statusCode === "gold"
                ? "pill pill-gold"
                : "pill pill-silver";
        if (lyHintBox) {
            lyHintBox.innerHTML = `<span class="${pillClass}">${lyResult.statusLabel}</span> — ფასდაკლება: <strong>${lyResult.discountPercent}%</strong> · ქულები: <strong>${lyResult.earnedPoints}</strong> · ${lyResult.nextTierHint}`;
        }
        if (lyTableBody) {
            lyTableBody.innerHTML = invoices
                .map((inv, idx) => `<tr>
              <td>${inv.id}</td>
              <td>${inv.date}</td>
              <td>${inv.description}</td>
              <td class="num"><strong>${inv.amount} ₾</strong></td>
              <td class="num"><button type="button" class="btn-danger-sm" data-remove-idx="${idx}">წაშლა</button></td>
            </tr>`)
                .join("");
            lyTableBody
                .querySelectorAll("[data-remove-idx]")
                .forEach((btn) => {
                btn.addEventListener("click", () => {
                    const idx = Number(btn.dataset.removeIdx);
                    invoices = invoices.filter((_, i) => i !== idx);
                    updateAll();
                });
            });
        }
        if (lySummaryMini) {
            lySummaryMini.textContent = `${lyResult.statusLabel} (${lyResult.discountPercent}%) · ინვოისების ჯამი: ${lyResult.totalPastInvoices} ₾ · ${lyResult.earnedPoints} ქულა`;
        }
        // 3. ოთახის სერვისი და დეპოზიტი
        const rsResult = calculateRoomServiceCart({
            guestName: guestName,
            isVipGuest: rsVipCheck ? rsVipCheck.checked : false,
            hasPromoPackage: rsPromoCheck ? rsPromoCheck.checked : false,
            isAccountBlocked: rsBlockedCheck ? rsBlockedCheck.checked : false,
            freeLimitAmount: Number(rsFreeLimitInput?.value) || 0,
            depositMaxLimit: Number(rsDepositInput?.value) || 0,
            items: serviceItems,
        });
        if (rsNoticeBox) {
            rsNoticeBox.className = rsResult.stoppedByDeposit ? "notice warn" : "notice ok";
            rsNoticeBox.textContent = rsResult.stoppedByDeposit
                ? `${rsResult.eligibilityReason} შეჩერდა ${rsResult.stoppedCount} სერვისი — დეპოზიტის მაქსიმალური ლიმიტი (${rsResult.depositMaxLimit} ₾) ამოიწურა.`
                : `${rsResult.eligibilityReason} ყველა არჩეული სერვისი მოთავსდა დეპოზიტის ლიმიტში.`;
        }
        if (rsTableBody) {
            rsTableBody.innerHTML = rsResult.cartEntries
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
        }
        if (rsSummaryMini) {
            rsSummaryMini.textContent = `დამატებული: ${rsResult.addedCount} · დაზოგილი: ${rsResult.totalFreeDiscount} ₾ · დავალიანება: ${rsResult.totalDebtToPay} ₾`;
        }
        // გაერთიანებული საბოლოო ანგარიში
        const loyaltyDiscountAmount = Math.round((rpResult.totalStayCost * lyResult.discountPercent) / 100);
        const stayAfterDiscount = rpResult.totalStayCost - loyaltyDiscountAmount;
        const grandTotal = stayAfterDiscount + rsResult.totalDebtToPay;
        if (kpiStay)
            kpiStay.textContent = `${rpResult.totalStayCost} ₾`;
        if (kpiLoyalty)
            kpiLoyalty.innerHTML = `<span class="${pillClass}">${lyResult.statusLabel}</span>`;
        if (kpiService)
            kpiService.textContent = `${rsResult.totalDebtToPay} ₾`;
        if (kpiGrandTotal)
            kpiGrandTotal.textContent = `${grandTotal} ₾`;
        if (summaryLines) {
            summaryLines.innerHTML = `
        <div class="summary-line">
          <span>სტუმარი</span>
          <strong>${guestName}</strong>
        </div>
        <div class="summary-line">
          <span>ოთახის განთავსება (${rpResult.seasonLabel}, ${rpResult.nights} ღამე, ${rpResult.guestsCount} სტუმარი)</span>
          <strong>${rpResult.totalStayCost} ₾</strong>
        </div>
        <div class="summary-line">
          <span>ლოიალობის ფასდაკლება (${lyResult.statusLabel} — ${lyResult.discountPercent}%)</span>
          <strong>−${loyaltyDiscountAmount} ₾</strong>
        </div>
        <div class="summary-line">
          <span>ოთახის სერვისები (მინი-ბარი და სპა, დეპოზიტი ${rsResult.depositMaxLimit} ₾)</span>
          <strong>+${rsResult.totalDebtToPay} ₾</strong>
        </div>
        <div class="summary-line total">
          <span>საბოლოო გადასახდელი თანხა</span>
          <span>${grandTotal} ₾</span>
        </div>
      `;
        }
        // გაერთიანებული კონსოლის ბეჭდვა
        const allLines = [
            "=============================================================",
            "  სასტუმროს რეზერვაციის მართვის პანელი — გაერთიანებული რეპორტი",
            "=============================================================",
            ...buildRoomPricingLogLines(rpResult),
            "",
            ...buildLoyaltyLogLines(lyResult, invoices),
            "",
            ...buildRoomServiceLogLines(rsResult),
            "",
            "=== გაერთიანებული ფინალური ანგარიში ===",
            `განთავსება: ${rpResult.totalStayCost} ₾ | ფასდაკლება (${lyResult.discountPercent}%): -${loyaltyDiscountAmount} ₾ | სერვისები: +${rsResult.totalDebtToPay} ₾`,
            `საბოლოო გადასახდელი თანხა: ${grandTotal} ₾`,
        ];
        console.clear();
        allLines.forEach((line) => {
            console.log(line);
        });
        if (consoleBox) {
            consoleBox.textContent = allLines.join("\n");
        }
    };
    if (rsCatalogEl) {
        rsCatalogEl
            .querySelectorAll("[data-srv-idx]")
            .forEach((chk) => {
            chk.addEventListener("change", () => {
                const idx = Number(chk.dataset.srvIdx);
                serviceItems[idx].selected = chk.checked;
                updateAll();
            });
        });
    }
    if (lyAddBtn) {
        lyAddBtn.addEventListener("click", () => {
            const desc = lyInvDescInput && lyInvDescInput.value.trim()
                ? lyInvDescInput.value.trim()
                : "დამატებითი სტუმრობა";
            const amount = lyInvAmountInput ? Number(lyInvAmountInput.value) : 0;
            const dateRaw = lyInvDateInput ? lyInvDateInput.value : "";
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
            if (lyInvDescInput)
                lyInvDescInput.value = "";
            if (lyInvAmountInput)
                lyInvAmountInput.value = "";
            updateAll();
        });
    }
    const refreshBtn = document.getElementById("refresh-console-btn");
    if (refreshBtn) {
        refreshBtn.addEventListener("click", updateAll);
    }
    [
        sharedGuestInput,
        seasonSelect,
        checkInInput,
        nightsInput,
        guestsInput,
        extraBedInput,
        lyNightsInput,
        rsDepositInput,
        rsFreeLimitInput,
        rsVipCheck,
        rsPromoCheck,
        rsBlockedCheck,
    ].forEach((el) => {
        if (el) {
            el.addEventListener("input", updateAll);
            el.addEventListener("change", updateAll);
        }
    });
    updateAll();
}
document.addEventListener("DOMContentLoaded", initIntegratedDashboard);
