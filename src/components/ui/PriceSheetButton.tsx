"use client";

import { useState } from "react";
import { Button, buttonClass } from "./Button";
import { PdfViewer } from "./PdfViewer";

const LOOK = "inline-flex shrink-0 items-center gap-2 whitespace-nowrap text-[15px] !border-[#8a8f94] transition-colors hover:!border-brand hover:bg-gradient-to-r hover:from-brand hover:to-brand2 hover:text-brand-ink";

/** A page with a folded corner and "PDF" lines. */
const PageIcon = () => (
  <svg aria-hidden viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z" /><path d="M14 3v6h6" /><path d="M8 14h8M8 17h5" />
  </svg>
);

/**
 * The price list as a PDF (owner 2026-12-09). Staff: "View PDF" opens the PDF viewer (Print, Download). Customers
 * (`download`): "Download PDF" saves the file straight away. `url` must already have a "?" ("&download=1" is added).
 */
export function PriceSheetButton({ url, disabled = false, download = false }: { url: string; disabled?: boolean; download?: boolean }) {
  const [open, setOpen] = useState(false);
  if (download) return <a href={`${url}&download=1`} download className={buttonClass("default", false, `${LOOK} no-underline`)}><PageIcon /><span>Download PDF</span></a>;
  return (
    <>
      <Button aria-label="View PDF" title="View, print or download the PDF" className={LOOK} disabled={disabled} onClick={() => setOpen(true)}>
        <PageIcon /><span>View PDF</span>
      </Button>
      {open && <PdfViewer url={url} title="Price list" onClose={() => setOpen(false)} />}
    </>
  );
}
