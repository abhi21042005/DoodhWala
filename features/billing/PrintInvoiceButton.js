'use client';

export default function PrintInvoiceButton() {
  return <button className="dw-button dw-button-primary print:hidden" type="button" onClick={() => window.print()}>Print / save as PDF</button>;
}
