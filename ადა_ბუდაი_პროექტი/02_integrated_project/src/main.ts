// =========================================================================
// გაერთიანებული პროექტი: სასტუმროს რეზერვაციის მართვის პანელი (სცენარი 4)
// გუნდი: არმენ ბადიკიანი (1), დაჩი ლოლიშვილი (2), ადა ბუდაი (3)
// =========================================================================

function initIntegratedDashboard(): void {
  const tabButtons = document.querySelectorAll<HTMLButtonElement>("[data-tab-target]");
  const tabPanels = document.querySelectorAll<HTMLElement>("[data-tab-panel]");

  tabButtons.forEach((btn: HTMLButtonElement): void => {
    btn.addEventListener("click", (): void => {
      const target: string | undefined = btn.dataset.tabTarget;
      tabButtons.forEach((b) => b.classList.remove("active"));
      tabPanels.forEach((p) => p.classList.remove("active"));
      btn.classList.add("active");
      const activePanel = document.querySelector<HTMLElement>(`[data-tab-panel="${target}"]`);
      if (activePanel) activePanel.classList.add("active");
    });
  });

  // საერთო სტუმრის ველი
  const sharedGuestInput = document.getElementById("shared-guest") as HTMLInputElement | null;

  // მოდული 1 — არმენ ბადიკიანი
  const seasonSelect = document.getElementById("rp-season") as HTMLSelectElement | null;
  const checkInInput = document.getElementById("rp-checkin") as HTMLInputElement | null;
  const nightsInput = document.getElementById("rp-nights") as HTMLInputElement | null;
  const guestsInput = document.getElementById("rp-guests") as HTMLInputElement | null;
  const extraBedInput = document.getElementById("rp-extrabed") as HTMLInputElement | null;
  const rpTableBody = document.getElementById("rp-schedule-body");

  // მოდული 2 — დაჩი ლოლიშვილი
  const lyNightsInput = document.getElementById("ly-nights") as HTMLInputElement | null;
  const lyInvDescInput = document.getElementById("ly-inv-desc") as HTMLInputElement | null;
  const lyInvAmountInput = document.getElementById("ly-inv-amount") as HTMLInputElement | null;
  const lyInvDateInput = document.getElementById("ly-inv-date") as HTMLInputElement | null;
  const lyAddBtn = document.getElementById("ly-add-btn") as HTMLButtonElement | null;
  const lyHintBox = document.getElementById("ly-hint");
  const lyTableBody = document.getElementById("ly-invoices-body");

  // მოდული 3 — ადა ბუდაი
  const rsDepositInput = document.getElementById("rs-deposit") as HTMLInputElement | null;
  const rsFreeLimitInput = document.getElementById("rs-freelimit") as HTMLInputElement | null;
  const rsVipCheck = document.getElementById("rs-vip") as HTMLInputElement | null;
  const rsPromoCheck = document.getElementById("rs-promo") as HTMLInputElement | null;
  const rsBlockedCheck = document.getElementById("rs-blocked") as HTMLInputElement | null;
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

  let invoices: PastInvoice[] = getDefaultInvoices();
  let nextInvoiceNum: number = 170;
  const serviceItems: ServiceMenuItem[] = getDefaultServiceItems();

  if (rsCatalogEl) {
    rsCatalogEl.innerHTML = serviceItems
      .map(
        (item: ServiceMenuItem, idx: number) =>
          `<div class="service-item">
            <label>
              <input type="checkbox" data-srv-idx="${idx}" ${item.selected ? "checked" : ""} />
              <span>
                ${item.name}
                <div class="service-meta">${item.categoryLabel}</div>
              </span>
            </label>
            <span class="service-price">${item.price} ₾</span>
          </div>`
      )
      .join("");
  }

  const updateAll = (): void => {
    const guestName: string = sharedGuestInput ? sharedGuestInput.value.trim() || "გიორგი ბერიძე" : "გიორგი ბერიძე";

    // 1. ოთახის ტარიფი
    const rpResult: RoomPricingResult = calculateRoomPricing({
      guestName: guestName,
      season: (seasonSelect?.value as SeasonCode) || "high",
      checkInDate: checkInInput?.value || "2026-07-10",
      nights: Number(nightsInput?.value) || 1,
      guestsCount: Number(guestsInput?.value) || 2,
      extraBedPricePerNight: Number(extraBedInput?.value) || 0,
      includedGuests: 2,
    });

    if (rpTableBody) {
      rpTableBody.innerHTML = rpResult.schedule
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
    if (rpSummaryMini) {
      rpSummaryMini.textContent = `${rpResult.seasonLabel} · ${rpResult.nights} ღამე · ${rpResult.dailyTotal} ₾/ღამე · სულ ${rpResult.totalStayCost} ₾`;
    }

    // 2. ლოიალობა და ინვოისები
    const lyResult: LoyaltyResult = calculateLoyaltyStatus({
      guestName: guestName,
      nightsStayedHistory: Number(lyNightsInput?.value) || 0,
      invoices: invoices,
    });

    const pillClass: string =
      lyResult.statusCode === "platinum"
        ? "pill pill-platinum"
        : lyResult.statusCode === "gold"
          ? "pill pill-gold"
          : "pill pill-silver";

    if (lyHintBox) {
      lyHintBox.innerHTML = `<span class="${pillClass}">${lyResult.statusLabel}</span> — ფასდაკლება: <strong>${lyResult.discountPercent}%</strong> · ქულები: <strong>${lyResult.earnedPoints}</strong> · ${lyResult.nextTierHint}`;
    }

    if (lyTableBody) {
      lyTableBody.innerHTML = invoices
        .map(
          (inv: PastInvoice, idx: number) =>
            `<tr>
              <td>${inv.id}</td>
              <td>${inv.date}</td>
              <td>${inv.description}</td>
              <td class="num"><strong>${inv.amount} ₾</strong></td>
              <td class="num"><button type="button" class="btn-danger-sm" data-remove-idx="${idx}">წაშლა</button></td>
            </tr>`
        )
        .join("");

      lyTableBody
        .querySelectorAll<HTMLButtonElement>("[data-remove-idx]")
        .forEach((btn: HTMLButtonElement): void => {
          btn.addEventListener("click", (): void => {
            const idx: number = Number(btn.dataset.removeIdx);
            invoices = invoices.filter((_: PastInvoice, i: number) => i !== idx);
            updateAll();
          });
        });
    }
    if (lySummaryMini) {
      lySummaryMini.textContent = `${lyResult.statusLabel} (${lyResult.discountPercent}%) · ინვოისების ჯამი: ${lyResult.totalPastInvoices} ₾ · ${lyResult.earnedPoints} ქულა`;
    }

    // 3. ოთახის სერვისი და დეპოზიტი
    const rsResult: RoomServiceResult = calculateRoomServiceCart({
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
        .map(
          (entry: ServiceCartEntry) =>
            `<tr>
              <td>${entry.name}</td>
              <td>${entry.categoryLabel}</td>
              <td class="num">${entry.originalPrice} ₾</td>
              <td class="num">${entry.freeCoveredAmount} ₾</td>
              <td class="num"><strong>${entry.chargedAmount} ₾</strong></td>
              <td class="num">${entry.runningDebt} ₾</td>
              <td><span class="pill ${entry.added ? "pill-ok" : "pill-danger"}">${entry.statusText}</span></td>
            </tr>`
        )
        .join("");
    }
    if (rsSummaryMini) {
      rsSummaryMini.textContent = `დამატებული: ${rsResult.addedCount} · დაზოგილი: ${rsResult.totalFreeDiscount} ₾ · დავალიანება: ${rsResult.totalDebtToPay} ₾`;
    }

    // გაერთიანებული საბოლოო ანგარიში
    const loyaltyDiscountAmount: number = Math.round(
      (rpResult.totalStayCost * lyResult.discountPercent) / 100
    );
    const stayAfterDiscount: number = rpResult.totalStayCost - loyaltyDiscountAmount;
    const grandTotal: number = stayAfterDiscount + rsResult.totalDebtToPay;

    if (kpiStay) kpiStay.textContent = `${rpResult.totalStayCost} ₾`;
    if (kpiLoyalty) kpiLoyalty.innerHTML = `<span class="${pillClass}">${lyResult.statusLabel}</span>`;
    if (kpiService) kpiService.textContent = `${rsResult.totalDebtToPay} ₾`;
    if (kpiGrandTotal) kpiGrandTotal.textContent = `${grandTotal} ₾`;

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
    const allLines: string[] = [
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
    allLines.forEach((line: string): void => {
      console.log(line);
    });
    if (consoleBox) {
      consoleBox.textContent = allLines.join("\n");
    }
  };

  if (rsCatalogEl) {
    rsCatalogEl
      .querySelectorAll<HTMLInputElement>("[data-srv-idx]")
      .forEach((chk: HTMLInputElement): void => {
        chk.addEventListener("change", (): void => {
          const idx: number = Number(chk.dataset.srvIdx);
          serviceItems[idx].selected = chk.checked;
          updateAll();
        });
      });
  }

  if (lyAddBtn) {
    lyAddBtn.addEventListener("click", (): void => {
      const desc: string = lyInvDescInput && lyInvDescInput.value.trim()
        ? lyInvDescInput.value.trim()
        : "დამატებითი სტუმრობა";
      const amount: number = lyInvAmountInput ? Number(lyInvAmountInput.value) : 0;
      const dateRaw: string = lyInvDateInput ? lyInvDateInput.value : "";

      if (!amount || amount <= 0) {
        return;
      }

      let formattedDate: string = "22.12.2026";
      if (dateRaw && dateRaw.includes("-")) {
        const parts: string[] = dateRaw.split("-");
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

      if (lyInvDescInput) lyInvDescInput.value = "";
      if (lyInvAmountInput) lyInvAmountInput.value = "";
      updateAll();
    });
  }

  const refreshBtn = document.getElementById("refresh-console-btn") as HTMLButtonElement | null;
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
