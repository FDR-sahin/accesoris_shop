import nodemailer from 'nodemailer';
import { ShopSettings } from '../models/ShopSettings';

function getTransporter() {
  const smtpEmail = process.env.SMTP_EMAIL || process.env.SMTP_USER;
  const smtpPassword = process.env.SMTP_PASSWORD || process.env.SMTP_PASS;

  if (!smtpEmail || !smtpPassword) {
    return null;
  }

  return {
    transporter: nodemailer.createTransport({
      service: 'gmail',
      auth: {
        user: smtpEmail.trim(),
        pass: smtpPassword.replace(/\s+/g, ''), // clean any whitespace from app password
      },
    }),
    smtpEmail: smtpEmail.trim(),
  };
}

// 1. Send Customer Due Reminder Email (Anti-Spam Compliant)
export async function sendDueReminderEmail(params: {
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  dueAmount: number;
}) {
  const { customerName, customerEmail, customerPhone, dueAmount } = params;

  const mailSetup = getTransporter();
  if (!mailSetup) {
    return {
      success: false,
      configured: false,
      message: 'ইমেইল সার্ভিস কনফিগার করা নেই। backend/.env ফাইলে SMTP_EMAIL এবং SMTP_PASSWORD দিন।',
    };
  }

  const { transporter, smtpEmail } = mailSetup;

  const settings = await ShopSettings.findOne().lean();
  const shopName = settings?.shopName || 'Aura Luxe Accessories';
  const shopPhone = settings?.phone || '01700-000000';
  const shopAddress = settings?.address || 'Dhaka, Bangladesh';

  // Clean sender display name to prevent spam filters
  const senderDisplayName = shopName;

  const plainText = [
    `আসসালামু আলাইকুম ${customerName},`,
    '',
    `${shopName}-এর সাথে কেনাকাটা করার জন্য ধন্যবাদ।`,
    `আমাদের নিয়মিত হিসাব খাতা অনুযায়ী আপনার পূর্বের কেনাকাটার হিসাব বিবরণী:`,
    '',
    `মোট প্রদেয় বকেয়া পরিমাণ: ৳${dueAmount.toLocaleString('en-BD')}`,
    '',
    `পরিশোধের মাধ্যম:`,
    `- সরাসরি দোকানে এসে ক্যাশে পরিশোধ`,
    `- অথবা বিকাশ / নগদ নম্বর: ${shopPhone}`,
    '',
    `যদি ইতিমধ্যে পরিশোধ করে থাকেন, তবে দয়া করে এই বার্তাটি অগ্রাহ্য করুন।`,
    '',
    `ধন্যবাদান্তে,`,
    `${shopName}`,
    `ঠিকানা: ${shopAddress}`,
    `যোগাযোগ: ${shopPhone}`
  ].join('\n');

  const html = `<!DOCTYPE html>
<html lang="bn">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>হিসাব বিবরণী - ${shopName}</title>
</head>
<body style="margin: 0; padding: 20px; background-color: #f8fafc; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; color: #334155;">
  <table width="100%" border="0" cellspacing="0" cellpadding="0">
    <tr>
      <td align="center">
        <table width="100%" style="max-width: 520px; background: #ffffff; border-radius: 12px; overflow: hidden; border: 1px solid #e2e8f0; box-shadow: 0 4px 12px rgba(0,0,0,0.05);" cellspacing="0" cellpadding="0">
          
          <!-- Header -->
          <tr>
            <td style="background-color: #0f172a; padding: 22px 20px; text-align: center; color: #ffffff;">
              <h1 style="margin: 0; font-size: 19px; font-weight: bold; letter-spacing: 0.5px;">${shopName}</h1>
              <p style="margin: 4px 0 0 0; font-size: 11px; color: #94a3b8;">${shopAddress} • হেল্পলাইন: ${shopPhone}</p>
            </td>
          </tr>

          <!-- Body -->
          <tr>
            <td style="padding: 26px 22px;">
              <h2 style="margin: 0 0 10px 0; font-size: 15px; color: #0f172a;">আসসালামু আলাইকুম ${customerName},</h2>
              <p style="margin: 0 0 16px 0; font-size: 13px; line-height: 1.6; color: #475569;">
                আমাদের শপ থেকে পণ্য ক্রয়ের জন্য আপনাকে ধন্যবাদ। আপনার সদয় অবগতির জন্য হিসাব বিবরণীটি নিচে উল্লেখ করা হলো:
              </p>

              <!-- Amount Box -->
              <table width="100%" style="background-color: #fff1f2; border: 1px solid #fecdd3; border-radius: 10px; margin: 16px 0;" cellspacing="0" cellpadding="14">
                <tr>
                  <td align="center">
                    <span style="font-size: 11px; font-weight: bold; text-transform: uppercase; color: #9f1239; display: block; margin-bottom: 4px;">বর্তমান বকেয়া ব্যালেন্স</span>
                    <span style="font-size: 26px; font-weight: 800; color: #e11d48; font-family: monospace;">৳${dueAmount.toLocaleString('en-BD')}</span>
                  </td>
                </tr>
              </table>

              <p style="margin: 14px 0 6px 0; font-size: 13px; line-height: 1.6; color: #475569;">
                আপনার সুবিধাজনক সময়ে দোকানে এসে ক্যাশে অথবা আমাদের বিকাশ / নগদ নম্বরে (<strong>${shopPhone}</strong>) পরিশোধ করতে পারবেন।
              </p>
              <p style="margin: 0; font-size: 11px; color: #94a3b8; font-style: italic;">
                * ইতিমধ্যে পরিশোধ করে থাকলে এই বার্তাটি এড়িয়ে চলুন।
              </p>
            </td>
          </tr>

          <!-- Footer -->
          <tr>
            <td style="background-color: #f8fafc; padding: 14px 20px; text-align: center; border-top: 1px solid #e2e8f0; font-size: 11px; color: #64748b;">
              <strong>${shopName}</strong><br>
              হেল্পলাইন: ${shopPhone} • সরাসরি উত্তর দিতে এই ইমেইলে রিপ্লাই করুন
            </td>
          </tr>

        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;

  try {
    const info = await transporter.sendMail({
      from: `"${senderDisplayName}" <${smtpEmail}>`,
      to: customerEmail,
      replyTo: smtpEmail,
      subject: `হিসাব চালান ও মেমো - ${shopName}`,
      text: plainText,
      html: html,
    });

    return {
      success: true,
      configured: true,
      messageId: info.messageId,
      message: `${customerName} এর ইমেইলে (${customerEmail}) সফলভাবে হিসাব নোটিশ পাঠানো হয়েছে!`,
    };
  } catch (err: any) {
    console.error('[Email Service] Error sending email:', err);
    return {
      success: false,
      configured: true,
      message: `ইমেইল পাঠানো যায়নি: ${err.message}`,
    };
  }
}

// 2. Send Official Purchase Order (PO) to Supplier (Spam-Free, Clean Requisition)
export async function sendPurchaseOrderToSupplier(params: {
  supplierName: string;
  supplierEmail: string;
  poNumber: string;
  items: { productName: string; quantity: number; unitPrice?: number }[];
  totalEstimatedAmount?: number;
  deliveryNotes?: string;
  responseUrl?: string;
}) {
  const { supplierName, supplierEmail, poNumber, items, totalEstimatedAmount, deliveryNotes, responseUrl } = params;

  const mailSetup = getTransporter();
  if (!mailSetup) {
    return {
      success: false,
      configured: false,
      message: 'ইমেইল সার্ভিস কনফিগার করা নেই। backend/.env ফাইলে SMTP_EMAIL এবং SMTP_PASSWORD দিন।',
    };
  }

  const { transporter, smtpEmail } = mailSetup;

  const settings = await ShopSettings.findOne().lean();
  const shopName = settings?.shopName || 'Aura Luxe Accessories';
  const shopPhone = settings?.phone || '01700-000000';
  const shopAddress = settings?.address || 'Dhaka, Bangladesh';

  const senderDisplayName = shopName;

  const confirmStockUrl = responseUrl ? `${responseUrl}?action=CONFIRMED` : null;
  const outOfStockUrl = responseUrl ? `${responseUrl}?action=CANCELLED` : null;

  const itemsListText = items.map((it, idx) => `  ${idx + 1}. ${it.productName} - ${it.quantity} পিস`).join('\n');
  const itemsListHtml = items.map((it, idx) => `
    <tr>
      <td style="padding: 10px 12px; border-bottom: 1px solid #e2e8f0; font-size: 13px; color: #0f172a;">${idx + 1}. <strong>${it.productName}</strong></td>
      <td style="padding: 10px 12px; border-bottom: 1px solid #e2e8f0; text-align: center; font-size: 13px; font-weight: bold; color: #2563eb;">${it.quantity} পিস</td>
    </tr>
  `).join('');

  const plainText = [
    `বরাবর,`,
    `${supplierName}`,
    '',
    `বিষয়: মালামাল ক্রয়ের নতুন চালান (Purchase Order: ${poNumber})`,
    '',
    `আসসালামু আলাইকুম,`,
    `আমরা ${shopName}-এর পক্ষ থেকে নিচের মালামালগুলো সরবরাহের রিকুইজিশন পাঠাচ্ছি:`,
    '',
    `পণ্যের তালিকা ও পরিমাণ:`,
    itemsListText,
    '',
    totalEstimatedAmount ? `মোট আনুমানিক মূল্য: ৳${totalEstimatedAmount.toLocaleString('en-BD')}` : '',
    deliveryNotes ? `বিশেষ নোট: ${deliveryNotes}` : '',
    '',
    confirmStockUrl ? `মালামাল রেডি আছে কিনা ১-ক্লিকে নিশ্চিত করতে নিচের লিংকে ক্লিক করুন:` : '',
    confirmStockUrl ? `✓ হ্যাঁ, স্টক রেডি আছে: ${confirmStockUrl}` : '',
    outOfStockUrl ? `✗ দুঃখিত, বর্তমানে স্টক নেই: ${outOfStockUrl}` : '',
    '',
    `অথবা সরাসরি এই ইমেইলে 'Reply' করুন বা আমাদের ফোন/WhatsApp নম্বরে (${shopPhone}) জানিয়ে দিন।`,
    '',
    `ডেলিভারির ঠিকানা: ${shopAddress}`,
    `যোগাযোগ: ${shopPhone}`,
    '',
    `ধন্যবাদান্তে,`,
    `${shopName}`
  ].filter(line => line !== null).join('\n');

  const html = `<!DOCTYPE html>
<html lang="bn">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>ক্রয়াদেশ (PO) - ${poNumber}</title>
</head>
<body style="margin: 0; padding: 20px; background-color: #f8fafc; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; color: #334155;">
  <table width="100%" border="0" cellspacing="0" cellpadding="0">
    <tr>
      <td align="center">
        <table width="100%" style="max-width: 580px; background: #ffffff; border-radius: 12px; overflow: hidden; border: 1px solid #e2e8f0; box-shadow: 0 4px 14px rgba(0,0,0,0.06);" cellspacing="0" cellpadding="0">
          
          <!-- Header -->
          <tr>
            <td style="background-color: #0f172a; padding: 22px; color: #ffffff;">
              <table width="100%" cellspacing="0" cellpadding="0">
                <tr>
                  <td>
                    <h1 style="margin: 0; font-size: 19px; font-weight: bold;">${shopName}</h1>
                    <p style="margin: 4px 0 0 0; font-size: 11px; color: #94a3b8;">${shopAddress} • হেল্পলাইন: ${shopPhone}</p>
                  </td>
                  <td align="right">
                    <span style="display: inline-block; padding: 4px 10px; background: #2563eb; color: #ffffff; font-weight: bold; font-size: 11px; border-radius: 6px; font-family: monospace;">
                      ${poNumber}
                    </span>
                    <p style="margin: 4px 0 0 0; font-size: 11px; color: #94a3b8;">তারিখ: ${new Date().toLocaleDateString('en-GB')}</p>
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- Body -->
          <tr>
            <td style="padding: 26px 22px;">
              <p style="margin: 0 0 4px 0; font-size: 11px; color: #64748b; font-weight: bold; text-transform: uppercase;">সরবরাহকারী / মহাজন:</p>
              <h2 style="margin: 0 0 14px 0; font-size: 16px; color: #0f172a;">${supplierName}</h2>
              <p style="margin: 0 0 18px 0; font-size: 13px; line-height: 1.6; color: #475569;">
                আসসালামু আলাইকুম। আমাদের শপের জন্য নিচের মালামালগুলো সরবরাহের রিকুইজিশন প্রদান করা হলো:
              </p>

              <!-- Items Table -->
              <table width="100%" style="border-collapse: collapse; margin-bottom: 20px; border: 1px solid #e2e8f0; border-radius: 8px;" cellspacing="0" cellpadding="0">
                <thead>
                  <tr style="background-color: #f1f5f9; text-align: left;">
                    <th style="padding: 10px 12px; font-size: 11px; font-weight: bold; color: #475569; text-transform: uppercase;">পণ্যের নাম</th>
                    <th style="padding: 10px 12px; font-size: 11px; font-weight: bold; color: #475569; text-transform: uppercase; text-align: center;">পরিমাণ</th>
                  </tr>
                </thead>
                <tbody>
                  ${itemsListHtml}
                </tbody>
              </table>

              <!-- 1-Click Interactive Buttons for Supplier -->
              ${confirmStockUrl ? `
              <table width="100%" style="background-color: #f8fafc; border: 1px solid #e2e8f0; border-radius: 12px; margin-bottom: 20px; text-align: center;" cellspacing="0" cellpadding="18">
                <tr>
                  <td>
                    <strong style="font-size: 14px; color: #0f172a; display: block; margin-bottom: 12px;">
                      আপনার কাছে কি এই মালামাল রেডি আছে? নিচে চাপ দিয়ে জানান:
                    </strong>
                    
                    <table border="0" cellspacing="0" cellpadding="0" align="center" style="margin: 0 auto;">
                      <tr>
                        <td align="center" style="padding: 6px;">
                          <a href="${confirmStockUrl}" target="_blank" style="display: inline-block; padding: 12px 22px; background-color: #16a34a; color: #ffffff; text-decoration: none; font-weight: bold; font-size: 13px; border-radius: 8px; box-shadow: 0 2px 4px rgba(0,0,0,0.1);">
                            ✓ হ্যাঁ, স্টক রেডি আছে
                          </a>
                        </td>
                        <td align="center" style="padding: 6px;">
                          <a href="${outOfStockUrl}" target="_blank" style="display: inline-block; padding: 12px 20px; background-color: #e11d48; color: #ffffff; text-decoration: none; font-weight: bold; font-size: 13px; border-radius: 8px; box-shadow: 0 2px 4px rgba(0,0,0,0.1);">
                            ✗ দুঃখিত, স্টক নেই
                          </a>
                        </td>
                      </tr>
                    </table>

                    <p style="margin: 10px 0 0 0; font-size: 11px; color: #64748b;">
                      * এই বাটনে চাপ দিলে আপনার সম্মতি সরাসরি দোকানের সিস্টেমে আপডেট হবে (দোকানে মালামাল পৌঁছানোর পূর্বে কোনো স্টক যুক্ত হবে না)।
                    </p>
                  </td>
                </tr>
              </table>
              ` : ''}

              <!-- Direct Contact Box -->
              <div style="background-color: #f1f5f9; border-radius: 8px; padding: 14px 16px; margin-bottom: 20px; font-size: 12px; color: #334155;">
                <p style="margin: 0 0 4px 0;"><strong>সরাসরি উত্তর দিতে:</strong> এই ইমেইলে 'Reply' করতে পারেন অথবা আমাদের ফোন/WhatsApp-এ জানাতে পারেন।</p>
                <p style="margin: 0;"><strong>ডেলিভারি ঠিকানা:</strong> ${shopAddress} • <strong>যোগাযোগ:</strong> ${shopPhone}</p>
              </div>
            </td>
          </tr>

          <!-- Footer -->
          <tr>
            <td style="background-color: #f8fafc; padding: 14px 20px; text-align: center; border-top: 1px solid #e2e8f0; font-size: 11px; color: #64748b;">
              এই ইমেইলটি <strong>${shopName}</strong>-এর অফিসিয়াল ক্রয়াদেশ সিস্টেম থেকে প্রেরিত।
            </td>
          </tr>

        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;

  try {
    const info = await transporter.sendMail({
      from: `"${senderDisplayName}" <${smtpEmail}>`,
      to: supplierEmail,
      replyTo: smtpEmail,
      subject: `ক্রয়াদেশ রিকুইজিশন (${poNumber}) - ${shopName}`,
      text: plainText,
      html: html,
    });

    return {
      success: true,
      configured: true,
      messageId: info.messageId,
      message: `${supplierName} এর ইমেইলে (${supplierEmail}) সফলভাবে ক্রয়াদেশ (PO) পাঠানো হয়েছে!`,
    };
  } catch (err: any) {
    console.error('[Email Service] Error sending purchase order email:', err);
    return {
      success: false,
      configured: true,
      message: `মহাজনকে ইমেইল পাঠানো যায়নি: ${err.message}`,
    };
  }
}
