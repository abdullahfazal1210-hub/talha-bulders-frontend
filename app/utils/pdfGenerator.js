import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

export const generatePDF = (profileData, selectedPlot, installmentData) => {
    const doc = new jsPDF();

    // ... (rest of the code remains until autoTable call)

    // Replace doc.autoTable with autoTable(doc, ...)

    // --- Header ---
    doc.setFontSize(18);
    doc.setFont("helvetica", "bold");
    doc.text("TALHA BUILDERS & DEVELOPERS", 105, 15, { align: "center" });

    doc.setFontSize(12);
    doc.setFont("helvetica", "normal");
    doc.text("CUSTOMER STATEMENT", 105, 23, { align: "center" });

    // Draw a box for the logo/header area if needed, or just a line
    doc.setLineWidth(0.5);
    doc.line(14, 28, 196, 28);

    // --- Customer & Property Details Section ---
    const startY = 35;
    const col1X = 14;
    const col2X = 80;
    const col3X = 140;

    doc.setFontSize(10);
    doc.setFont("helvetica", "bold");
    doc.text("Customer Detail", col1X, startY);
    doc.text("Property Information:", col2X, startY);
    doc.text("Payment Detail", col3X, startY);

    doc.setFont("helvetica", "normal");
    const lineHeight = 6;
    let currentY = startY + lineHeight;

    // Helper to draw label: value
    const drawField = (x, label, value, y) => {
        doc.setFont("helvetica", "bold");
        doc.text(label, x, y);
        doc.setFont("helvetica", "normal");
        // Adjust x for value based on label length roughly, or fixed offset
        doc.text(String(value || "-"), x + 35, y);
    };

    // We need to be careful with column widths. 
    // Let's use a simpler approach for alignment: specific X coordinates for Labels and Values.

    // Customer Columns
    const cLabelX = 14;
    const cValueX = 45;

    // Property Columns
    const pLabelX = 75;
    const pValueX = 105;

    // Payment Columns
    const payLabelX = 135;
    const payValueX = 196; // Right aligned margin

    // Row 1
    doc.setFont("helvetica", "bold"); doc.text("Member Name :", cLabelX, currentY);
    doc.setFont("helvetica", "normal"); doc.text(String(profileData?.full_name || "-"), cValueX, currentY);

    doc.setFont("helvetica", "bold"); doc.text("Project Name", pLabelX, currentY);
    doc.setFont("helvetica", "normal"); doc.text(String(selectedPlot?.project || "-"), pValueX, currentY);

    doc.setFont("helvetica", "bold"); doc.text("Sales Amount:", payLabelX, currentY);
    const salesAmount = installmentData?.summary?.total_amount || installmentData?.summary?.total_sales_amount || installmentData?.summary?.sales_amount || selectedPlot?.total_sales_amount || selectedPlot?.sales_amount || selectedPlot?.total_amount || 0;
    doc.setFont("helvetica", "normal"); doc.text(`Rs ${salesAmount.toLocaleString()}`, payValueX, currentY, { align: "right" }); // Align right for numbers?

    currentY += lineHeight;

    // Row 2
    doc.setFont("helvetica", "bold"); doc.text("F/O or H/N:", cLabelX, currentY);
    // Use data from installmentData if available (as requested by user), else fallback to profile
    const fatherName = installmentData?.father_name || selectedPlot?.father_name || profileData?.father_name || "-";
    doc.setFont("helvetica", "normal"); doc.text(String(fatherName), cValueX, currentY);

    doc.setFont("helvetica", "bold"); doc.text("Property Detail:", pLabelX, currentY);
    doc.setFont("helvetica", "normal"); doc.text("Plot", pValueX, currentY); // Assuming generic 'Plot' or derived from data

    doc.setFont("helvetica", "bold"); doc.text("Received Amount:", payLabelX, currentY);
    const paidAmount = installmentData?.summary?.total_paid || installmentData?.summary?.paid_amount || installmentData?.summary?.total_paid_amount || selectedPlot?.total_paid_amount || selectedPlot?.paid_amount || selectedPlot?.total_paid || 0;
    doc.setFont("helvetica", "normal"); doc.text(`Rs ${paidAmount.toLocaleString()}`, payValueX, currentY, { align: "right" });

    currentY += lineHeight;

    // Row 3
    doc.setFont("helvetica", "bold"); doc.text("CNIC No :", cLabelX, currentY);
    const cnicNo = installmentData?.cnic || selectedPlot?.cnic || profileData?.cnic || "-";
    doc.setFont("helvetica", "normal"); doc.text(String(cnicNo), cValueX, currentY);

    doc.setFont("helvetica", "bold"); doc.text("Plot Number:", pLabelX, currentY);
    doc.setFont("helvetica", "normal"); doc.text(String(selectedPlot?.plot_no || "-"), pValueX, currentY);

    doc.setFont("helvetica", "bold"); doc.text("Received %age:", payLabelX, currentY);
    // Calculate percentage
    const total = salesAmount;
    const paid = paidAmount;
    const perc = total > 0 ? ((paid / total) * 100).toFixed(2) : "0.00";
    doc.setFont("helvetica", "normal"); doc.text(`${perc} %`, payValueX, currentY, { align: "right" });

    currentY += lineHeight;

    // Row 4
    doc.setFont("helvetica", "bold"); doc.text("Mobile No.", cLabelX, currentY);
    const mobileNo = installmentData?.mobile_no || selectedPlot?.mobile_no || selectedPlot?.mobile || profileData?.mobile || "-";
    doc.setFont("helvetica", "normal"); doc.text(String(mobileNo), cValueX, currentY);

    doc.setFont("helvetica", "bold"); doc.text("Plot Area:", pLabelX, currentY);
    const plotArea = selectedPlot?.plot_area || selectedPlot?.plot_size || "-";
    doc.setFont("helvetica", "normal"); doc.text(String(plotArea), pValueX, currentY);

    doc.setFont("helvetica", "bold"); doc.text("Outstanding", payLabelX, currentY);
    const balanceAmount = installmentData?.summary?.total_receivable || installmentData?.summary?.total_balance || installmentData?.summary?.balance_amount || installmentData?.summary?.total_balance_amount || selectedPlot?.total_balance_amount || selectedPlot?.balance_amount || selectedPlot?.total_receivable || selectedPlot?.total_balance || 0;
    doc.setFont("helvetica", "normal"); doc.text(`Rs ${balanceAmount.toLocaleString()}`, payValueX, currentY, { align: "right" });

    currentY += lineHeight;

    // Row 5
    doc.setFont("helvetica", "bold"); doc.text("Registration No:", cLabelX, currentY);
    doc.setFont("helvetica", "normal"); doc.text(String(selectedPlot?.doc_number || "-"), cValueX, currentY);

    doc.setFont("helvetica", "bold"); doc.text("Plot UOM :", pLabelX, currentY);
    doc.setFont("helvetica", "normal"); doc.text("Square Foot", pValueX, currentY); // Hardcoded or dynamic if available

    doc.setFont("helvetica", "bold"); doc.text("Overdue Amount:", payLabelX, currentY);
    const dueAmount = installmentData?.summary?.total_due || installmentData?.summary?.due_amount || installmentData?.summary?.total_due_amount || installmentData?.summary?.overdue_amount || selectedPlot?.total_due_amount || selectedPlot?.due_amount || selectedPlot?.total_due || selectedPlot?.overdue_amount || 0;
    doc.setFont("helvetica", "normal"); doc.text(`Rs ${dueAmount.toLocaleString()}`, payValueX, currentY, { align: "right" });

    currentY += lineHeight + 5;

    // --- Gray Divider / Section Header ---
    doc.setFillColor(220, 220, 220); // Light Gray
    doc.rect(14, currentY, 182, 7, 'F');
    doc.setFont("helvetica", "bold");
    doc.setFontSize(10);
    doc.text("Payment Receiving Detail", 105, currentY + 5, { align: "center" });

    currentY += 10;

    // --- Payment Receiving Detail Table ---
    const paidColumns = ["Paid Date", "Book No.", "Receipt No.", "Payment Mode", "Paid Amount", "Cheque No & Date"];
    const paidRows = installmentData?.paid_installments?.map(item => [
        item.payment_date ? item.payment_date.split('-').reverse().join('-') : '-',
        item.book_number || "361", // Fallback or real data
        item.payment_id || "",
        item.mode_of_payment || "-",
        `Rs ${(item.amount || item.paid_amount || item.total_paid || 0).toLocaleString()}`,
        item.cheque_no && item.cheque_no !== "0" && item.cheque_no !== 0 ? `${item.cheque_no} (${item.cheque_date || 'N/A'})` : "-"
    ]) || [];

    autoTable(doc, {
        startY: currentY,
        head: [paidColumns],
        body: paidRows,
        theme: 'grid',
        styles: { fontSize: 8, cellPadding: 2 },
        headStyles: { fillColor: [255, 255, 255], textColor: [0, 0, 0], lineWidth: 0.1, lineColor: [200, 200, 200] },
        columnStyles: {
            4: { fontStyle: 'bold' } // Paid Amount bold
        },
        margin: { left: 14, right: 14 }
    });

    currentY = doc.lastAutoTable.finalY + 10;

    // --- Gray Divider / Section Header ---
    doc.setFillColor(220, 220, 220);
    doc.rect(14, currentY, 182, 7, 'F');
    doc.setFont("helvetica", "bold");
    doc.setFontSize(10);
    doc.text("Remaining Installment Detail", 105, currentY + 5, { align: "center" });

    currentY += 10;

    // --- Remaining Installments Table ---
    const unpaidColumns = ["Installment Description:", "Due Date:", "Installment Amt:", "Received Amt:", "Outstanding Amt:", "Remarks:"];
    const unpaidRows = installmentData?.unpaid_installments?.map(item => [
        item.installment_name,
        item.installment_date ? item.installment_date.split('-').reverse().join('-') : '-',
        `Rs ${(item.receivable_amount || item.due_amount || item.amount || item.balance_amount || 0).toLocaleString()}`,
        "Rs 0.00", // Received for unpaid is 0
        `Rs ${(item.receivable_amount || item.due_amount || item.amount || item.balance_amount || 0).toLocaleString()}`,
        "" // Remarks
    ]) || [];

    autoTable(doc, {
        startY: currentY,
        head: [unpaidColumns],
        body: unpaidRows,
        theme: 'grid',
        styles: { fontSize: 8, cellPadding: 2 },
        headStyles: { fillColor: [255, 255, 255], textColor: [0, 0, 0], lineWidth: 0.1, lineColor: [200, 200, 200] },
        columnStyles: {
            5: { minCellWidth: 20 }
        },
        margin: { left: 14, right: 14 }
    });

    // Footer Check
    const pageHeight = doc.internal.pageSize.height;
    doc.setFontSize(8);
    doc.setTextColor(150);
    doc.text(`Printed On ${new Date().toLocaleString()}`, 196, pageHeight - 10, { align: "right" });

    doc.save(`Statement_${selectedPlot?.plot_no || "Plot"}.pdf`);
};
