import React from 'react';
import { Sale } from '../../../types';
import { useApp } from '../../../context/AppContext';
import { Printer, CheckCircle2, X } from 'lucide-react';
import { Button } from '../../common/Button';
import { printThermalReceipt } from '../../../utils/printReceipt';
import { generateBarcodeSvg } from '../../../utils/barcode';

interface PosInvoiceModalProps {
  sale: Sale | null;
  onClose: () => void;
  extra?: { cashReceived?: number; changeDue?: number };
}

export const PosInvoiceModal: React.FC<PosInvoiceModalProps> = ({ sale, onClose, extra }) => {
  const { settings, formatMoney, lang } = useApp();

  if (!sale) return null;

  const handlePrint = () => {
    printThermalReceipt(sale, settings, formatMoney, extra);
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-xs">
      <div className="relative bg-white rounded-2xl shadow-2xl max-w-md w-full overflow-hidden border border-slate-200">
        {/* Action Header */}
        <div className="flex items-center justify-between px-5 py-3.5 bg-slate-900 text-white print:hidden">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 text-emerald-400" />
            <span className="text-xs font-bold uppercase tracking-wider">
              {lang === 'bn' ? 'বিক্রয় ইনভয়েস স্লিপ' : 'POS Sales Invoice'}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={handlePrint}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-blue-600 hover:bg-blue-500 text-white transition-colors cursor-pointer"
            >
              <Printer className="h-3.5 w-3.5" />
              <span>{lang === 'bn' ? 'প্রিন্ট রসিদ' : 'Print Invoice'}</span>
            </button>
            <button
              onClick={onClose}
              className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Thermal Receipt Paper Layout */}
        <div className="p-6 text-slate-900 text-xs font-mono leading-relaxed bg-white">
          {/* Shop Header */}
          <div className="text-center pb-4 border-b border-dashed border-slate-300">
            <h2 className="text-base font-bold tracking-tight uppercase font-sans">
              {settings.shopName}
            </h2>
            <p className="text-[10px] text-slate-600 mt-0.5">{settings.tagline}</p>
            <p className="text-[10px] text-slate-500 mt-1">{settings.address}</p>
            <p className="text-[10px] text-slate-500">Tel: {settings.phone}</p>
          </div>

          {/* Invoice Meta */}
          <div className="py-3 border-b border-dashed border-slate-300 space-y-1 text-[11px]">
            <div className="flex justify-between">
              <span className="text-slate-500">Invoice No:</span>
              <span className="font-bold">{sale.invoiceNumber}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Date & Time:</span>
              <span>{new Date(sale.createdAt).toLocaleString()}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Cashier:</span>
              <span>{sale.cashierName}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Customer:</span>
              <span className="font-semibold">{sale.customerName}</span>
            </div>
            {sale.customerPhone && (
              <div className="flex justify-between">
                <span className="text-slate-500">Contact:</span>
                <span>{sale.customerPhone}</span>
              </div>
            )}
          </div>

          {/* Items Table */}
          <div className="py-3 border-b border-dashed border-slate-300">
            <div className="grid grid-cols-12 text-[10px] font-bold uppercase text-slate-500 pb-1.5 border-b border-slate-200">
              <span className="col-span-6">Item / SKU</span>
              <span className="col-span-2 text-center">Qty</span>
              <span className="col-span-2 text-right">Price</span>
              <span className="col-span-2 text-right">Total</span>
            </div>

            <div className="divide-y divide-slate-100 py-1">
              {sale.items.map((item, idx) => (
                <div key={idx} className="grid grid-cols-12 py-1.5 text-[11px] items-center">
                  <div className="col-span-6 pr-1">
                    <p className="font-semibold truncate">{item.productName}</p>
                    <p className="text-[9px] text-slate-400">{item.sku}</p>
                  </div>
                  <span className="col-span-2 text-center">{item.quantity}</span>
                  <span className="col-span-2 text-right">{item.unitSellingPrice}</span>
                  <span className="col-span-2 text-right font-semibold">{item.totalPrice}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Totals */}
          <div className="py-3 border-b border-dashed border-slate-300 space-y-1.5 text-[11px]">
            <div className="flex justify-between text-slate-600">
              <span>Subtotal:</span>
              <span>{formatMoney(sale.subtotal)}</span>
            </div>
            {sale.discountTotal > 0 && (
              <div className="flex justify-between text-emerald-700">
                <span>Discount Applied:</span>
                <span>-{formatMoney(sale.discountTotal)}</span>
              </div>
            )}
            <div className="flex justify-between text-slate-600">
              <span>VAT ({sale.vatRate}%):</span>
              <span>{formatMoney(sale.vatAmount)}</span>
            </div>
            <div className="flex justify-between text-sm font-bold text-slate-900 pt-1 border-t border-slate-200">
              <span>Grand Total:</span>
              <span>{formatMoney(sale.grandTotal)}</span>
            </div>
            <div className="flex justify-between text-slate-700">
              <span>Paid ({sale.paymentMethod}):</span>
              <span>{formatMoney(sale.paidAmount)}</span>
            </div>
            {extra?.cashReceived && extra.cashReceived > 0 ? (
              <>
                <div className="flex justify-between text-slate-600">
                  <span>Cash Received:</span>
                  <span>{formatMoney(extra.cashReceived)}</span>
                </div>
                <div className="flex justify-between text-emerald-700 font-bold">
                  <span>Change Returned:</span>
                  <span>{formatMoney(extra.changeDue || 0)}</span>
                </div>
              </>
            ) : null}
            {sale.dueAmount > 0 && (
              <div className="flex justify-between text-rose-600 font-bold">
                <span>Current Due / Credit:</span>
                <span>{formatMoney(sale.dueAmount)}</span>
              </div>
            )}
          </div>

          {/* Real Scannable Barcode */}
          <div className="pt-4 text-center">
            <div 
              className="flex justify-center items-center mx-auto overflow-hidden"
              dangerouslySetInnerHTML={{ 
                __html: generateBarcodeSvg(sale.invoiceNumber, { width: 1.5, height: 36, displayValue: true, fontSize: 10 }) 
              }}
            />
          </div>

          {/* Footer Note */}
          <div className="mt-4 pt-3 text-center border-t border-dashed border-slate-200 text-[10px] text-slate-500">
            <p>{settings.receiptFooterNote}</p>
            <p className="mt-1 text-[9px] text-slate-400 font-sans">Powered by AURA Retail ERP</p>
          </div>
        </div>

        {/* Bottom Actions */}
        <div className="p-4 bg-slate-50 border-t border-slate-200 flex justify-end gap-2 print:hidden">
          <Button variant="outline" size="sm" onClick={onClose}>
            {lang === 'bn' ? 'সম্পন্ন' : 'Done & Close'}
          </Button>
          <Button variant="primary" size="sm" icon={<Printer className="h-4 w-4" />} onClick={handlePrint}>
            {lang === 'bn' ? 'প্রিন্ট স্লিপ' : 'Print Receipt'}
          </Button>
        </div>
      </div>
    </div>
  );
};
