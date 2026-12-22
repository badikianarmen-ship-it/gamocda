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

type ServiceCategoryCode = "minibar" | "spa";

interface ServiceMenuItem {
  id: string;
  name: string;
  category: ServiceCategoryCode;
  categoryLabel: string;
  price: number;
  selected: boolean;
}

interface RoomServiceInput {
  guestName: string;
  isVipGuest: boolean;
  hasPromoPackage: boolean;
  isAccountBlocked: boolean;
  freeLimitAmount: number;
  depositMaxLimit: number;
  items: ServiceMenuItem[];
}

interface ServiceCartEntry {
  name: string;
  categoryLabel: string;
  originalPrice: number;
  freeCoveredAmount: number;
  chargedAmount: number;
  runningDebt: number;
  statusText: string;
  added: boolean;
}

interface RoomServiceResult {
  guestName: string;
  hasFreeLimitAccess: boolean;
  eligibilityReason: string;
  depositMaxLimit: number;
  totalOriginalPrice: number;
  totalFreeDiscount: number;
  totalDebtToPay: number;
  remainingDeposit: number;
  addedCount: number;
  stoppedCount: number;
  stoppedByDeposit: boolean;
  cartEntries: ServiceCartEntry[];
}

function getDefaultServiceItems(): ServiceMenuItem[] {
  return [
    { id: "srv-1", name: "მინერალური წყალი და წვენები", category: "minibar", categoryLabel: "მინი-ბარი", price: 35, selected: true },
    { id: "srv-2", name: "პრემიუმ ყავა და შოკოლადი", category: "minibar", categoryLabel: "მინი-ბარი", price: 45, selected: true },
    { id: "srv-3", name: "ადგილობრივი ღვინის ნაკრები", category: "minibar", categoryLabel: "მინი-ბარი", price: 85, selected: true },
    { id: "srv-4", name: "სარელაქსაციო მასაჟი (60 წთ)", category: "spa", categoryLabel: "სპა ცენტრი", price: 140, selected: true },
    { id: "srv-5", name: "საუნა და თერმული აუზი", category: "spa", categoryLabel: "სპა ცენტრი", price: 90, selected: true },
    { id: "srv-6", name: "სახის მოვლის სპა პროცედურა", category: "spa", categoryLabel: "სპა ცენტრი", price: 110, selected: true },
  ];
}

function calculateRoomServiceCart(input: RoomServiceInput): RoomServiceResult {
  const safeDepositMax: number = Math.max(0, input.depositMaxLimit);
  const safeFreeLimitInput: number = Math.max(0, input.freeLimitAmount);

  // ლოგიკური ოპერატორები (&&, ||, !):
  // სტუმარს ეკუთვნის უფასო ლიმიტი თუ არ არის დაბლოკილი (!) და
  // არის VIP სტუმარი ან (||) აქვს პრომო პაკეტი, ხოლო ლიმიტის თანხა > 0 (&&).
  const isEligibleForPerk: boolean =
    !input.isAccountBlocked && (input.isVipGuest || input.hasPromoPackage);
  const hasFreeLimitAccess: boolean =
    isEligibleForPerk && safeFreeLimitInput > 0;

  let eligibilityReason: string;
  if (input.isAccountBlocked) {
    eligibilityReason = "ანგარიში შეზღუდულია — უფასო ლიმიტი არ მოქმედებს.";
  } else if (hasFreeLimitAccess) {
    eligibilityReason = `უფასო ლიმიტი აქტიურია (${safeFreeLimitInput} ₾).`;
  } else {
    eligibilityReason = "სტუმარს არ აქვს გააქტიურებული უფასო ლიმიტი მინი-ბარსა და სპაზე.";
  }

  const chosenItems: ServiceMenuItem[] = input.items.filter(
    (item: ServiceMenuItem) => item.selected
  );

  let remainingFreeLimit: number = hasFreeLimitAccess ? safeFreeLimitInput : 0;
  let runningDebt: number = 0;
  let totalOriginalPrice: number = 0;
  let totalFreeDiscount: number = 0;
  let addedCount: number = 0;
  let stoppedCount: number = 0;
  let stoppedByDeposit: boolean = false;
  const cartEntries: ServiceCartEntry[] = [];

  // while ციკლი სერვისების კალათაში დასამატებლად დეპოზიტის მაქსიმუმამდე
  let index: number = 0;
  while (index < chosenItems.length && runningDebt <= safeDepositMax) {
    const item: ServiceMenuItem = chosenItems[index];

    // ლოგიკური შემოწმება: ეკუთვნის თუ არა სერვისი მინი-ბარს ან სპას
    const isCoveredCategory: boolean =
      item.category === "minibar" || item.category === "spa";
    const canApplyFree: boolean =
      hasFreeLimitAccess && isCoveredCategory && remainingFreeLimit > 0;

    const freeCoveredAmount: number = canApplyFree
      ? Math.min(item.price, remainingFreeLimit)
      : 0;
    const chargedAmount: number = item.price - freeCoveredAmount;

    if (runningDebt + chargedAmount <= safeDepositMax) {
      runningDebt += chargedAmount;
      remainingFreeLimit -= freeCoveredAmount;
      totalOriginalPrice += item.price;
      totalFreeDiscount += freeCoveredAmount;
      addedCount += 1;

      const statusText: string =
        freeCoveredAmount === item.price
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
    } else {
      // დეპოზიტის ლიმიტის გადაჭარბების თავიდან აცილება — ვჩერდებით!
      stoppedByDeposit = true;
      break;
    }
  }

  // დარჩენილი სერვისები, რომლებიც აღარ მოთავსდა დეპოზიტის ლიმიტში
  while (index < chosenItems.length) {
    const skipped: ServiceMenuItem = chosenItems[index];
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

function buildRoomServiceLogLines(result: RoomServiceResult): string[] {
  const lines: string[] = [
    "=== სტუდენტი 3 (ადა ბუდაი) — ოთახის სერვისი და დამატებითი ხარჯები ===",
    `სტუმარი: ${result.guestName}`,
    `უფასო ლიმიტის სტატუსი: ${result.hasFreeLimitAccess ? "კი" : "არა"} — ${result.eligibilityReason}`,
    `დეპოზიტის მაქსიმალური ლიმიტი: ${result.depositMaxLimit} ₾`,
    "--- კალათის შევსება (while ციკლი) ---",
  ];

  let idx: number = 0;
  while (idx < result.cartEntries.length) {
    const entry: ServiceCartEntry = result.cartEntries[idx];
    lines.push(
      `${idx + 1}. [${entry.categoryLabel}] ${entry.name} — ფასი: ${entry.originalPrice} ₾ | ლიმიტით დაიფარა: ${entry.freeCoveredAmount} ₾ | გადასახდელი: ${entry.chargedAmount} ₾ | მიმდინარე დავალიანება: ${entry.runningDebt} ₾ — ${entry.statusText}`
    );
    idx += 1;
  }

  lines.push(
    `დამატებული სერვისები: ${result.addedCount} | შეჩერებული ლიმიტის გამო: ${result.stoppedCount}`
  );
  lines.push(
    `სულ დაზოგილი უფასო ლიმიტით: ${result.totalFreeDiscount} ₾`
  );
  lines.push(
    `ჯამური დამატებითი დავალიანება: ${result.totalDebtToPay} ₾ (დარჩენილი დეპოზიტი: ${result.remainingDeposit} ₾)`
  );

  return lines;
}

function printRoomServiceToConsole(result: RoomServiceResult): string[] {
  const lines: string[] = buildRoomServiceLogLines(result);
  for (let i: number = 0; i < lines.length; i++) {
    console.log(lines[i]);
  }
  return lines;
}

function renderRoomServiceIndividualApp(): void {
  const guestInput = document.getElementById("rs-guest") as HTMLInputElement | null;
  const depositInput = document.getElementById("rs-deposit") as HTMLInputElement | null;
  const freeLimitInput = document.getElementById("rs-freelimit") as HTMLInputElement | null;
  const vipCheck = document.getElementById("rs-vip") as HTMLInputElement | null;
  const promoCheck = document.getElementById("rs-promo") as HTMLInputElement | null;
  const blockedCheck = document.getElementById("rs-blocked") as HTMLInputElement | null;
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

  const items: ServiceMenuItem[] = getDefaultServiceItems();

  catalogEl.innerHTML = items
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

  const update = (): void => {
    const result: RoomServiceResult = calculateRoomServiceCart({
      guestName: guestInput ? guestInput.value : "გიორგი ბერიძე",
      isVipGuest: vipCheck ? vipCheck.checked : false,
      hasPromoPackage: promoCheck ? promoCheck.checked : false,
      isAccountBlocked: blockedCheck ? blockedCheck.checked : false,
      freeLimitAmount: Number(freeLimitInput.value) || 0,
      depositMaxLimit: Number(depositInput.value) || 0,
      items: items,
    });

    if (kpiDebt) kpiDebt.textContent = `${result.totalDebtToPay} ₾`;
    if (kpiSaved) kpiSaved.textContent = `${result.totalFreeDiscount} ₾`;
    if (kpiRemain) kpiRemain.textContent = `${result.remainingDeposit} ₾`;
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

    console.clear();
    const lines: string[] = printRoomServiceToConsole(result);
    if (consoleBox) {
      consoleBox.textContent = lines.join("\n");
    }
  };

  catalogEl
    .querySelectorAll<HTMLInputElement>("[data-srv-idx]")
    .forEach((chk: HTMLInputElement): void => {
      chk.addEventListener("change", (): void => {
        const idx: number = Number(chk.dataset.srvIdx);
        items[idx].selected = chk.checked;
        update();
      });
    });

  [guestInput, depositInput, freeLimitInput, vipCheck, promoCheck, blockedCheck].forEach(
    (el) => {
      if (el) {
        el.addEventListener("input", update);
        el.addEventListener("change", update);
      }
    }
  );

  update();
}

document.addEventListener("DOMContentLoaded", renderRoomServiceIndividualApp);
