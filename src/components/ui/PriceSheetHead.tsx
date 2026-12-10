import { rushLabel, type Rush } from "@/lib/domain/prices";

/**
 * The price sheet's title bar (owner 2026-12-09): the J&S logo on the left (no name text), "SS SPORTS PRICE
 * LIST" in the centre on one line; grey lines like the table, no bottom line (the table starts right under it). On
 * phones too the logo stays on the left, the title smaller. No date.
 */
export function PriceSheetHead({ customer }: { customer: string }) {
  return (
    <div className="grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-x-3 border border-b-0 border-[#8a8f94] py-1.5 pr-2.5 pl-4 text-black phone:grid-cols-[2rem_minmax(0,1fr)_2rem] phone:gap-x-2 phone:pl-2.5">
      <div className="flex min-w-0 items-center">
        {/* eslint-disable-next-line @next/next/no-img-element -- the company SVG logo, shown as is */}
        <img src="/jns_logo.svg" alt="J&S Sportswear" className="block h-11 w-auto flex-none phone:h-8" />
      </div>
      <b className="text-center font-display text-[24px] leading-tight tracking-[.04em] uppercase break-words phone:text-[13px]">{customer} Price List</b>
      <span aria-hidden />
    </div>
  );
}

/** Under the price list (owner 2026-12-09): the customer's rush charge, per piece, when they have one. */
export function RushLine({ rush }: { rush: Rush | null }) {
  if (!rush) return null;
  return (
    <p className="m-0 border border-t-0 border-[#8a8f94] px-3 py-2.5 text-[15px] text-black phone:px-1.5 phone:text-[12px]">
      <b>Rush charge:</b> {rushLabel(rush)}
    </p>
  );
}
