import { jsPDF } from 'jspdf';

export function downloadInvoicePDF(bill) {
  const doc = new jsPDF();
  doc.setFillColor(7, 20, 43);
  doc.rect(0, 0, 210, 32, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(18);
  doc.text('MEDORA AI — HEALTHCARE INVOICE', 14, 18);
  doc.setFontSize(9);
  doc.text(bill.isSimulated ? 'PROTOTYPE / SIMULATED BILLING DOCUMENT' : 'OFFICIAL TAX INVOICE', 14, 26);

  doc.setTextColor(15, 23, 42);
  doc.setFontSize(11);
  doc.text(`Invoice Number: ${bill.invoiceNumber}`, 14, 46);
  doc.text(`Patient: ${bill.patientName} (${bill.patientId})`, 14, 54);
  doc.text(`Date: ${bill.date}`, 14, 62);
  doc.text(`Payment Status: ${bill.paymentStatus}`, 14, 70);
  doc.text(`Insurance: ${bill.insuranceProvider || 'Self-Pay'} | Claim: ${bill.claimStatus}`, 14, 78);

  let y = 94;
  doc.setFontSize(12);
  doc.text('Charge Breakdown (INR)', 14, y);
  y += 10;
  doc.setFontSize(10);
  const items = [
    ['Consultation Charges', bill.breakdown?.consultation || 0],
    ['Laboratory Diagnostics', bill.breakdown?.laboratory || 0],
    ['Pharmacy & Medications', bill.breakdown?.pharmacy || 0],
    ['Room / Ward Charges', bill.breakdown?.roomCharges || 0],
    ['Surgery & Procedures', bill.breakdown?.surgery || 0],
  ];
  items.forEach(([label, amt]) => {
    doc.text(label, 14, y);
    doc.text(`INR ${amt}`, 165, y);
    y += 8;
  });
  doc.line(14, y + 2, 195, y + 2);
  doc.setFontSize(13);
  doc.text(`Total Amount: INR ${bill.totalAmount}`, 14, y + 12);

  doc.save(`${bill.invoiceNumber}.pdf`);
}

export function downloadLabReportPDF(test) {
  const doc = new jsPDF();
  doc.setFillColor(7, 20, 43);
  doc.rect(0, 0, 210, 30, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(16);
  doc.text('MEDORA AI — DIAGNOSTIC LAB REPORT', 14, 17);
  doc.setFontSize(9);
  doc.text(test.isSyntheticDemo ? 'SYNTHETIC DEMO LAB REPORT — NOT FOR CLINICAL USE' : 'CLINICAL DIAGNOSTIC REPORT', 14, 24);

  doc.setTextColor(15, 23, 42);
  doc.setFontSize(11);
  doc.text(`Patient: ${test.patientName} (${test.patientId})`, 14, 42);
  doc.text(`Test: ${test.testName} [${test.testCategory}]`, 14, 50);
  doc.text(`Ordered By: ${test.orderedByDoctor} | Date: ${test.bookingDate}`, 14, 58);
  doc.text(`Sample Status: ${test.sampleStatus} | Doctor Review: ${test.doctorReviewStatus}`, 14, 66);

  let y = 82;
  doc.setFontSize(10);
  doc.text('Parameter', 14, y);
  doc.text('Result', 82, y);
  doc.text('Reference Range', 122, y);
  doc.text('Flag', 176, y);
  doc.line(14, y + 2, 196, y + 2);
  y += 10;

  (test.results || []).forEach((r) => {
    doc.text(String(r.parameter).slice(0, 30), 14, y);
    doc.text(`${r.value} ${r.unit || ''}`, 82, y);
    doc.text(String(r.referenceRange || '-').slice(0, 26), 122, y);
    doc.text(String(r.status || 'Normal'), 176, y);
    y += 8;
  });

  doc.setFontSize(9);
  doc.text(`Notes: ${test.technicianNotes || 'Always review lab reports with a qualified physician.'}`, 14, y + 12);
  doc.save(`${test._id}-lab-report.pdf`);
}

export function downloadDischargePDF(record) {
  const doc = new jsPDF();
  doc.setFillColor(7, 20, 43);
  doc.rect(0, 0, 210, 30, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(16);
  doc.text('MEDORA AI — CLINICAL SUMMARY & DISCHARGE', 14, 18);

  doc.setTextColor(15, 23, 42);
  doc.setFontSize(11);
  doc.text(`Patient: ${record.patientName} (${record.patientId})`, 14, 44);
  doc.text(`Department: ${record.department} | Doctor: ${record.doctorName}`, 14, 52);
  doc.text(`Visit Type: ${record.visitType} | Hospital: ${record.hospitalName}`, 14, 60);
  doc.text(`Diagnosis: ${record.diagnosis || 'Under Evaluation'}`, 14, 72);
  doc.text(`Treatment Plan:`, 14, 84);
  const splitPlan = doc.splitTextToSize(record.treatmentPlan || 'Follow physician advice.', 180);
  doc.text(splitPlan, 14, 92);

  let y = 115;
  doc.text('Prescribed Medications:', 14, y);
  y += 8;
  (record.prescriptions || []).forEach((rx) => {
    doc.setFontSize(10);
    doc.text(`- ${rx.medicineName} (${rx.dosage}) for ${rx.durationDays} days — ${rx.instructions}`, 14, y);
    y += 8;
  });

  doc.save(`${record._id}-summary.pdf`);
}
