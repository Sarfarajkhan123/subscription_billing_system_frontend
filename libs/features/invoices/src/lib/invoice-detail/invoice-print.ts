import { InvoiceResponse } from '@subscript-frontend/core';

const money = (n: number): string =>
  new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(n);

const esc = (s: string): string =>
  s.replace(/[&<>"]/g, (c) =>
    ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c] ?? c,
  );

/**
 * Builds a self-contained printable HTML document for an invoice (all styles
 * inline) used for the client-side "Download PDF" via the browser print dialog.
 */
export function buildInvoicePrintHtml(inv: InvoiceResponse): string {
  return `<!doctype html>
<html>
<head>
<meta charset="utf-8" />
<title>Invoice ${esc(inv.invoiceNumber)}</title>
<style>
  * { box-sizing: border-box; }
  body { font-family: Arial, Helvetica, sans-serif; color: #1a1a1a; margin: 40px; }
  .head { display: flex; justify-content: space-between; align-items: flex-start; border-bottom: 2px solid #1976d2; padding-bottom: 16px; }
  .brand { font-size: 22px; font-weight: 800; color: #1976d2; }
  .num { text-align: right; }
  .num h1 { font-size: 20px; margin: 0 0 4px; }
  .status { display: inline-block; padding: 2px 10px; border-radius: 999px; background: #eef1f5; font-size: 12px; text-transform: capitalize; }
  .meta { display: flex; gap: 40px; margin: 24px 0; }
  .meta div span { display: block; color: #666; font-size: 11px; text-transform: uppercase; letter-spacing: .04em; }
  .meta div strong { font-size: 14px; }
  table { width: 100%; border-collapse: collapse; margin-top: 16px; }
  td, th { padding: 10px 8px; text-align: right; }
  th { border-bottom: 1px solid #ddd; color: #666; font-size: 12px; text-transform: uppercase; }
  td:first-child, th:first-child { text-align: left; }
  .total td { border-top: 2px solid #1976d2; font-weight: 800; font-size: 16px; }
  .foot { margin-top: 40px; color: #999; font-size: 12px; text-align: center; }
</style>
</head>
<body>
  <div class="head">
    <div>
      <div class="brand">Subscript</div>
      <div style="color:#666;font-size:12px;">Subscription Billing System</div>
    </div>
    <div class="num">
      <h1>Invoice ${esc(inv.invoiceNumber)}</h1>
      <span class="status">${esc(inv.status)}</span>
    </div>
  </div>

  <div class="meta">
    <div><span>Issued</span><strong>${esc(inv.issuedAt)}</strong></div>
    <div><span>Due date</span><strong>${esc(inv.dueDate)}</strong></div>
    <div><span>Billing period</span><strong>${esc(inv.periodStart)} — ${esc(inv.periodEnd)}</strong></div>
  </div>

  <table>
    <thead><tr><th>Description</th><th>Amount</th></tr></thead>
    <tbody>
      <tr><td>Base amount</td><td>${money(inv.baseAmount)}</td></tr>
      <tr><td>Discount</td><td>-${money(inv.discountAmount)}</td></tr>
      <tr><td>Tax</td><td>${money(inv.taxAmount)}</td></tr>
      <tr class="total"><td>Total</td><td>${money(inv.totalAmount)}</td></tr>
    </tbody>
  </table>

  <div class="foot">Thank you for your business.</div>
</body>
</html>`;
}
