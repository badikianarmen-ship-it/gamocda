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

type LoyaltyStatusCode = "silver" | "gold" | "platinum";

interface PastInvoice {
  id: string;
  date: string;
  description: string;
  amount: number;
}

interface LoyaltyInput {
  guestName: string;
  nightsStayedHistory: number;
  invoices: PastInvoice[];
}

interface LoyaltyResult {
  guestName: string;
  nightsStayedHistory: number;
  statusCode: LoyaltyStatusCode;
  statusLabel: string;
  discountPercent: number;
  pointsPerTenGel: number;
  totalPastInvoices: number;
  invoicesCount: number;
  earnedPoints: number;
  nextTierHint: string;
}

function calculateLoyaltyStatus(input: LoyaltyInput): LoyaltyResult {
  const nights: number = Math.max(0, Math.floor(input.nightsStayedHistory));

  let statusCode: LoyaltyStatusCode;
  let statusLabel: string;
  let discountPercent: number;
  let pointsPerTenGel: number;
  let nextTierHint: string;

  // if / else if / else კონსტრუქცია ლოიალობის სტატუსის მისანიჭებლად
  if (nights >= 25) {
    statusCode = "platinum";
    statusLabel = "პლატინის სტატუსი";
    discountPercent = 15;
    pointsPerTenGel = 3;
    nextTierHint = "მიღწეულია მაქსიმალური პლატინის სტატუსი!";
  } else if (nights >= 10) {
    statusCode = "gold";
    statusLabel = "ოქროს სტატუსი";
    discountPercent = 10;
    pointsPerTenGel = 2;
    nextTierHint = `პლატინის სტატუსამდე დარჩა ${25 - nights} ღამე.`;
  } else {
    statusCode = "silver";
    statusLabel = "ვერცხლის სტატუსი";
    discountPercent = 5;
    pointsPerTenGel = 1;
    nextTierHint = `ოქროს სტატუსამდე დარჩა ${10 - nights} ღამე.`;
  }

  // forEach ციკლი წარსულში გადახდილი ყველა ინვოისის შესაკრებად
  let totalPastInvoices: number = 0;
  input.invoices.forEach((invoice: PastInvoice): void => {
    totalPastInvoices += Math.max(0, invoice.amount);
  });

  const earnedPoints: number = Math.floor(totalPastInvoices / 10) * pointsPerTenGel;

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

function buildLoyaltyLogLines(
  result: LoyaltyResult,
  invoices: PastInvoice[]
): string[] {
  const lines: string[] = [
    "=== სტუდენტი 2 (დაჩი ლოლიშვილი) — ლოიალობის პროგრამა და ქულები ===",
    `სტუმარი: ${result.guestName}`,
    `გატარებული ღამეების რაოდენობა: ${result.nightsStayedHistory}`,
    `მინიჭებული სტატუსი: ${result.statusLabel}`,
    `ფასდაკლება განთავსებაზე: ${result.discountPercent}%`,
    "--- წარსული ინვოისები (forEach ციკლი) ---",
  ];

  invoices.forEach((inv: PastInvoice, index: number): void => {
    lines.push(
      `${index + 1}. [${inv.id}] ${inv.date} — ${inv.description}: ${inv.amount} ₾`
    );
  });

  lines.push(
    `გადახდილი ინვოისების სრული ჯამი (${result.invoicesCount} ინვოისი): ${result.totalPastInvoices} ₾`
  );
  lines.push(
    `დაგროვებული ლოიალობის ქულები: ${result.earnedPoints} ქულა (${result.pointsPerTenGel} ქულა ყოველ 10 ₾-ზე)`
  );
  lines.push(result.nextTierHint);

  return lines;
}

function printLoyaltyToConsole(
  result: LoyaltyResult,
  invoices: PastInvoice[]
): string[] {
  const lines: string[] = buildLoyaltyLogLines(result, invoices);
  lines.forEach((line: string): void => {
    console.log(line);
  });
  return lines;
}

function getDefaultInvoices(): PastInvoice[] {
  return [
    { id: "ინვ-101", date: "14.01.2026", description: "ზამთრის დასვენება (3 ღამე)", amount: 420 },
    { id: "ინვ-118", date: "28.03.2026", description: "გაზაფხულის ვიზიტი (4 ღამე)", amount: 640 },
    { id: "ინვ-142", date: "19.06.2026", description: "საზაფხულო ჯავშანი (5 ღამე)", amount: 1180 },
    { id: "ინვ-165", date: "03.09.2026", description: "შემოდგომის ტური (2 ღამე)", amount: 360 },
  ];
}

function renderLoyaltyIndividualApp(): void {
  const guestInput = document.getElementById("ly-guest") as HTMLInputElement | null;
  const nightsInput = document.getElementById("ly-nights") as HTMLInputElement | null;
  const invDescInput = document.getElementById("ly-inv-desc") as HTMLInputElement | null;
  const invAmountInput = document.getElementById("ly-inv-amount") as HTMLInputElement | null;
  const invDateInput = document.getElementById("ly-inv-date") as HTMLInputElement | null;
  const addBtn = document.getElementById("ly-add-btn") as HTMLButtonElement | null;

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

  let invoices: PastInvoice[] = getDefaultInvoices();
  let nextInvoiceNum: number = 170;

  const update = (): void => {
    const result: LoyaltyResult = calculateLoyaltyStatus({
      guestName: guestInput ? guestInput.value : "გიორგი ბერიძე",
      nightsStayedHistory: Number(nightsInput.value) || 0,
      invoices: invoices,
    });

    if (kpiTier) {
      const pillClass: string =
        result.statusCode === "platinum"
          ? "pill pill-platinum"
          : result.statusCode === "gold"
            ? "pill pill-gold"
            : "pill pill-silver";
      kpiTier.innerHTML = `<span class="${pillClass}">${result.statusLabel}</span>`;
    }
    if (kpiDiscount) kpiDiscount.textContent = `${result.discountPercent}%`;
    if (kpiInvoices) kpiInvoices.textContent = `${result.totalPastInvoices} ₾`;
    if (kpiPoints) kpiPoints.textContent = `${result.earnedPoints} ქულა`;
    if (hintBox) hintBox.textContent = result.nextTierHint;

    tbody.innerHTML = invoices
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

    const removeButtons = tbody.querySelectorAll<HTMLButtonElement>("[data-remove-idx]");
    removeButtons.forEach((btn: HTMLButtonElement): void => {
      btn.addEventListener("click", (): void => {
        const idx: number = Number(btn.dataset.removeIdx);
        invoices = invoices.filter((_: PastInvoice, i: number) => i !== idx);
        update();
      });
    });

    console.clear();
    const lines: string[] = printLoyaltyToConsole(result, invoices);
    if (consoleBox) {
      consoleBox.textContent = lines.join("\n");
    }
  };

  if (addBtn) {
    addBtn.addEventListener("click", (): void => {
      const desc: string = invDescInput && invDescInput.value.trim()
        ? invDescInput.value.trim()
        : "დამატებითი სტუმრობა";
      const amount: number = invAmountInput ? Number(invAmountInput.value) : 0;
      const dateRaw: string = invDateInput ? invDateInput.value : "";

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

      if (invDescInput) invDescInput.value = "";
      if (invAmountInput) invAmountInput.value = "";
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
