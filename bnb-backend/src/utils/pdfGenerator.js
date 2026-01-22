const PDFDocument = require('pdfkit');

/**
 * Generate a professional invoice PDF
 */
exports.generateInvoice = (booking, payment, stream) => {
  const doc = new PDFDocument({ margin: 50 });

  // 1. Header & Branding
  doc.fillColor('#EB5E28').fontSize(24).text('AIRBnb', 50, 50, { font: 'Helvetica-Bold' });
  doc.fillColor('#444444').fontSize(10).text('Premium Coastal Retreats', 50, 80);

  doc.fontSize(20).text('INVOICE', 400, 50, { align: 'right' });
  doc.fontSize(10).text(`No: INV-${payment.id}`, 400, 80, { align: 'right' });
  doc.text(`Date: ${new Date().toLocaleDateString()}`, 400, 95, { align: 'right' });

  doc.moveDown(4);

  // 2. Client & Property Info
  doc.fontSize(12).fillColor('#000000').text('Billed To:', 50, 160, { font: 'Helvetica-Bold' });
  doc.fontSize(10).text(booking.user_name || 'Valued Guest', 50, 175);
  doc.text(booking.user_phone || '', 50, 190);

  doc.fontSize(12).text('Stay Details:', 300, 160, { font: 'Helvetica-Bold' });
  doc.fontSize(10).text(booking.room_name, 300, 175);
  doc.text(`Check-in: ${booking.check_in}`, 300, 190);
  doc.text(`Check-out: ${booking.check_out}`, 300, 205);

  doc.moveDown(4);

  // 3. Table Header
  const tableTop = 280;
  doc.rect(50, tableTop, 500, 20).fill('#F9FAFB');
  doc.fillColor('#444444').fontSize(10).text('Description', 60, tableTop + 5);
  doc.text('Amount', 450, tableTop + 5, { align: 'right' });

  // 4. Line Items
  const row1 = tableTop + 30;
  doc.fillColor('#000000').text(`Accommodation (${booking.room_name})`, 60, row1);
  doc.text(`$${payment.amount}.00`, 450, row1, { align: 'right' });

  // 5. Total
  doc.rect(350, row1 + 40, 200, 1).fill('#EEEEEE');
  doc.fontSize(14).text('Total Paid', 350, row1 + 60, { font: 'Helvetica-Bold' });
  doc.fillColor('#EB5E28').text(`$${payment.amount}.00`, 450, row1 + 60, { align: 'right' });

  // 6. Footer
  doc.fontSize(10).fillColor('#AAAAAA').text(
    'Thank you for choosing AIRBnb. We hope you enjoy your stay!',
    50, 700, { align: 'center', width: 500 }
  );

  doc.pipe(stream);
  doc.end();
};
