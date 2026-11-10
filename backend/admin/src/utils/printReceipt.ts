import { Sale, ShopSettings } from '../types';
import { generateBarcodeSvg } from './barcode';

export function printThermalReceipt(
  sale: Sale, 
  settings: ShopSettings, 
  formatMoney: (val: number) => string,
  extra?: { cashReceived?: number; changeDue?: number }
) {
  const printWindow = window.open('', '_blank', 'width=420,height=650');
  
  const itemsHtml = sale.items.map(item => `
    <tr>
      <td style="padding: 4px 0; border-bottom: 1px dotted #ccc;">
        <div style="font-weight: 600;">${item.productName}</div>
        <div style="font-size: 10px; color: #666;">SKU: ${item.sku}</div>
      </td>
      <td style="padding: 4px 0; text-align: center; border-bottom: 1px dotted #ccc;">${item.quantity}</td>
      <td style="padding: 4px 0; text-align: right; border-bottom: 1px dotted #ccc;">${formatMoney(item.unitSellingPrice)}</td>
      <td style="padding: 4px 0; text-align: right; font-weight: bold; border-bottom: 1px dotted #ccc;">${formatMoney(item.totalPrice)}</td>
    </tr>
  `).join('');

  const barcodeSvg = generateBarcodeSvg(sale.invoiceNumber, { width: 1.5, height: 36, displayValue: true, fontSize: 10 });

  const html = `
    <!DOCTYPE html>
    <html>
      <head>
        <meta charset="utf-8" />
        <title>Receipt - ${sale.invoiceNumber}</title>
        <style>
          @page { margin: 0; size: 80mm auto; }
          body {
            font-family: 'Courier New', Courier, monospace, -apple-system, sans-serif;
            font-size: 12px;
            color: #111;
            background: #fff;
            margin: 0;
            padding: 16px 12px;
            width: 80mm;
            box-sizing: border-box;
          }
          * { box-sizing: border-box; }
          .center { text-align: center; }
          .right { text-align: right; }
          .bold { font-weight: bold; }
          .divider { border-bottom: 1px dashed #444; margin: 10px 0; }
          .flex-between { display: flex; justify-content: space-between; margin-bottom: 3px; font-size: 11px; }
          table { width: 100%; border-collapse: collapse; font-size: 11px; }
          th { text-transform: uppercase; font-size: 10px; color: #555; padding-bottom: 4px; border-bottom: 1px solid #222; }
          .barcode-box svg { max-width: 100%; height: auto; }
        </style>
      </head>
      <body>
        <div class="center">
          <h2 style="margin: 0; font-size: 16px; font-family: sans-serif; text-transform: uppercase;">${settings.shopName}</h2>
          <div style="font-size: 10px; color: #555; margin-top: 3px;">${settings.tagline}</div>
          <div style="font-size: 10px; color: #555;">${settings.address}</div>
          <div style="font-size: 10px; color: #555;">Tel: ${settings.phone}</div>
        </div>

        <div class="divider"></div>

        <div class="flex-between"><span>Invoice:</span><span class="bold">${sale.invoiceNumber}</span></div>
        <div class="flex-between"><span>Date:</span><span>${new Date(sale.createdAt).toLocaleString()}</span></div>
        <div class="flex-between"><span>Cashier:</span><span>${sale.cashierName}</span></div>
        <div class="flex-between"><span>Customer:</span><span class="bold">${sale.customerName}</span></div>
        ${sale.customerPhone ? `<div class="flex-between"><span>Contact:</span><span>${sale.customerPhone}</span></div>` : ''}

        <div class="divider"></div>

        <table>
          <thead>
            <tr>
              <th style="text-align: left;">Item</th>
              <th style="text-align: center;">Qty</th>
              <th style="text-align: right;">Price</th>
              <th style="text-align: right;">Total</th>
            </tr>
          </thead>
          <tbody>
            ${itemsHtml}
          </tbody>
        </table>

        <div class="divider"></div>

        <div class="flex-between"><span>Subtotal:</span><span>${formatMoney(sale.subtotal)}</span></div>
        ${sale.discountTotal > 0 ? `<div class="flex-between" style="color: #047857;"><span>Discount:</span><span>-${formatMoney(sale.discountTotal)}</span></div>` : ''}
        <div class="flex-between"><span>VAT (${sale.vatRate}%):</span><span>${formatMoney(sale.vatAmount)}</span></div>
        <div class="divider"></div>
        <div class="flex-between bold" style="font-size: 14px;"><span>GRAND TOTAL:</span><span>${formatMoney(sale.grandTotal)}</span></div>
        <div class="flex-between"><span>Paid (${sale.paymentMethod}):</span><span>${formatMoney(sale.paidAmount)}</span></div>
        ${extra?.cashReceived && extra.cashReceived > 0 ? `
          <div class="flex-between"><span>Cash Tendered:</span><span>${formatMoney(extra.cashReceived)}</span></div>
          <div class="flex-between bold" style="color: #047857;"><span>Change Returned:</span><span>${formatMoney(extra.changeDue || 0)}</span></div>
        ` : ''}
        ${sale.dueAmount > 0 ? `<div class="flex-between bold" style="color: #dc2626;"><span>Due:</span><span>${formatMoney(sale.dueAmount)}</span></div>` : ''}

        <div class="divider"></div>

        <div class="center" style="margin-top: 10px;">
          <div class="barcode-box" style="display: flex; justify-content: center; margin: 4px 0;">
            ${barcodeSvg}
          </div>
          <p style="font-size: 10px; color: #555; margin-top: 6px;">${settings.receiptFooterNote || 'Thank you for shopping with us!'}</p>
        </div>

        <script>
          window.onload = function() {
            window.focus();
            window.print();
          };
        </script>
      </body>
    </html>
  `;

  if (!printWindow) {
    window.print();
    return;
  }

  printWindow.document.write(html);
  printWindow.document.close();
}

export function printCourierPackingSlip(
  order: Sale,
  settings: ShopSettings,
  formatMoney: (val: number) => string
) {
  const printWindow = window.open('', '_blank', 'width=550,height=750');

  const itemsHtml = order.items.map(item => `
    <tr>
      <td style="padding: 6px 8px; border-bottom: 1px solid #eee;">
        <strong>${item.productName}</strong>
        <div style="font-size: 10px; color: #666;">SKU: ${item.sku}</div>
      </td>
      <td style="padding: 6px 8px; text-align: center; border-bottom: 1px solid #eee;">${item.quantity}</td>
      <td style="padding: 6px 8px; text-align: right; border-bottom: 1px solid #eee;">${formatMoney(item.unitSellingPrice)}</td>
      <td style="padding: 6px 8px; text-align: right; font-weight: bold; border-bottom: 1px solid #eee;">${formatMoney(item.totalPrice)}</td>
    </tr>
  `).join('');

  const html = `
    <!DOCTYPE html>
    <html>
      <head>
        <meta charset="utf-8" />
        <title>Packing Slip - ${order.invoiceNumber}</title>
        <style>
          @page { margin: 10mm; }
          body {
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;
            font-size: 12px;
            color: #1e293b;
            background: #fff;
            margin: 0;
            padding: 20px;
          }
          * { box-sizing: border-box; }
          .header { display: flex; justify-content: space-between; align-items: flex-start; padding-bottom: 16px; border-bottom: 2px solid #0f172a; margin-bottom: 16px; }
          .box { background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 8px; padding: 12px; margin-bottom: 16px; }
          table { width: 100%; border-collapse: collapse; margin-bottom: 16px; }
          th { background: #f1f5f9; padding: 8px; text-align: left; font-size: 11px; text-transform: uppercase; color: #475569; }
          .total-box { display: flex; justify-content: space-between; align-items: center; font-size: 15px; font-weight: 800; padding: 12px; background: #0f172a; color: #fff; border-radius: 8px; }
        </style>
      </head>
      <body>
        <div class="header">
          <div>
            <h1 style="margin: 0; font-size: 18px; color: #0f172a;">${settings.shopName}</h1>
            <p style="margin: 4px 0 0; font-size: 11px; color: #64748b;">${settings.address}</p>
            <p style="margin: 2px 0 0; font-size: 11px; color: #64748b;">Phone: ${settings.phone}</p>
          </div>
          <div style="text-align: right;">
            <div style="font-size: 16px; font-weight: 800; font-family: monospace;">${order.invoiceNumber}</div>
            <div style="font-size: 11px; color: #64748b; margin-top: 2px;">Date: ${new Date(order.createdAt).toLocaleDateString()}</div>
            <div style="margin-top: 4px; display: inline-block; padding: 2px 8px; border-radius: 4px; background: #e0e7ff; color: #3730a3; font-weight: bold; font-size: 10px;">
              COURIER PARCEL
            </div>
          </div>
        </div>

        <div class="box">
          <div style="font-size: 11px; font-weight: bold; color: #64748b; text-transform: uppercase; margin-bottom: 4px;">Deliver To (Recipient):</div>
          <div style="font-size: 14px; font-weight: bold; color: #0f172a;">${order.customerName}</div>
          <div style="font-size: 12px; font-family: monospace; font-weight: bold; color: #1e293b; margin: 2px 0;">📞 ${order.customerPhone}</div>
          <div style="font-size: 12px; color: #334155; line-height: 1.4;">📍 ${order.customerAddress || 'Address not provided'}</div>
          ${order.notes ? `<div style="margin-top: 6px; font-size: 11px; color: #b45309;">Note: ${order.notes}</div>` : ''}
        </div>

        <table>
          <thead>
            <tr>
              <th>Item Description</th>
              <th style="text-align: center;">Qty</th>
              <th style="text-align: right;">Unit Price</th>
              <th style="text-align: right;">Total</th>
            </tr>
          </thead>
          <tbody>
            ${itemsHtml}
          </tbody>
        </table>

        <div class="total-box">
          <span>TOTAL COD COLLECTIBLE:</span>
          <span>${formatMoney(order.grandTotal)}</span>
        </div>

        <div style="margin-top: 24px; text-align: center; font-size: 10px; color: #94a3b8; border-top: 1px dashed #cbd5e1; padding-top: 12px;">
          Handover to Courier • Fragile Accessories • Thank you for shopping with ${settings.shopName}
        </div>

        <script>
          window.onload = function() {
            window.focus();
            window.print();
          };
        </script>
      </body>
    </html>
  `;

  if (!printWindow) {
    window.print();
    return;
  }

  printWindow.document.write(html);
  printWindow.document.close();
}

