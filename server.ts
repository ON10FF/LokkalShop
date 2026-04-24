import express from "express";
import { createServer as createViteServer } from "vite";
import path from "path";
import { fileURLToPath } from "url";
import PDFDocument from "pdfkit";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // API Route: Generate Invoice PDF
  app.post("/api/invoices/generate", async (req, res) => {
    console.log(`[PDF] Generating invoice for order: ${req.body?.order?.invoiceNumber || 'unknown'}`);
    try {
      const { order, shop } = req.body;

      if (!order || !shop) {
        return res.status(400).json({ error: "Order and Shop data are required" });
      }

      const doc = new PDFDocument({ margin: 50 });

      res.setHeader("Content-Type", "application/pdf");
      res.setHeader("Content-Disposition", `attachment; filename=facture-${order.invoiceNumber || 'temp'}.pdf`);

      doc.pipe(res);

      // --- Header ---
      doc.fontSize(20).text(shop.name || "Boutique Lokkal", { align: "left" });
      doc.fontSize(10).text(shop.contact?.address || "Dakar, Sénégal");
      doc.text(`Tél: ${shop.contact?.phone || "N/A"}`);
      doc.text(`Email: ${shop.contact?.email || ""}`);
      
      doc.moveDown();
      doc.fontSize(12).font("Helvetica-Bold").text("INFORMATIONS LÉGALES", { underline: true });
      doc.font("Helvetica").text(`NINEA: ${shop.legal?.ninea || "Non renseigné"}`);
      doc.text(`RCCM: ${shop.legal?.rccm || "Non renseigné"}`);

      // --- Invoice Info ---
      doc.moveUp(5);
      doc.fontSize(16).text("FACTURE", { align: "right" });
      doc.fontSize(10).text(`Numéro: ${order.invoiceNumber || 'S/N'}`, { align: "right" });
      
      const dateStr = order.createdAt 
        ? new Date(order.createdAt).toLocaleDateString("fr-FR") 
        : new Date().toLocaleDateString("fr-FR");
      doc.text(`Date: ${dateStr}`, { align: "right" });

      doc.moveDown(4);

      // --- Customer ---
      doc.fontSize(12).font("Helvetica-Bold").text("Client:");
      doc.font("Helvetica").fontSize(10).text(order.customer?.name || "Client Comptoir");
      doc.text(order.customer?.phone || "");
      doc.text(order.customer?.address || "");

      doc.moveDown(2);

      // --- Table Header ---
      const tableTop = 330;
      doc.font("Helvetica-Bold");
      doc.text("Désignation", 50, tableTop);
      doc.text("P.U.", 300, tableTop, { width: 50, align: "right" });
      doc.text("Qté", 360, tableTop, { width: 40, align: "right" });
      doc.text("Total", 410, tableTop, { width: 100, align: "right" });

      doc.moveTo(50, tableTop + 15).lineTo(550, tableTop + 15).stroke();

      // --- Table Rows ---
      let currentY = tableTop + 25;
      doc.font("Helvetica");
      (order.items || []).forEach((item: any) => {
        doc.text((item.name || "Article") + (item.variant ? ` (${item.variant})` : ""), 50, currentY);
        doc.text((item.price || 0).toLocaleString() + " F", 300, currentY, { width: 50, align: "right" });
        doc.text((item.qty || 0).toString(), 360, currentY, { width: 40, align: "right" });
        doc.text(((item.price || 0) * (item.qty || 0)).toLocaleString() + " F", 410, currentY, { width: 100, align: "right" });
        currentY += 20;
      });

      doc.moveTo(50, currentY).lineTo(550, currentY).stroke();
      currentY += 10;

      // --- Total ---
      doc.font("Helvetica-Bold").fontSize(14);
      doc.text("TOTAL À PAYER:", 300, currentY);
      doc.text((order.totalAmount || 0).toLocaleString() + " FCFA", 410, currentY, { width: 100, align: "right" });

      // --- Footer ---
      doc.moveDown(4);
      doc.fontSize(8).font("Helvetica-Oblique").text(
        "Facture générée numériquement par LokkalShop Sénégal.",
        { align: "center" }
      );

      doc.end();
    } catch (error) {
      console.error("PDF Generation Error:", error);
      res.status(500).json({ error: "Failed to generate PDF" });
    }
  });

  // API Route: Generate Monthly Report PDF
  app.post("/api/reports/generate", async (req, res) => {
    console.log(`[PDF] Generating report for: ${req.body?.report?.month || 'unknown'} ${req.body?.report?.year || ''}`);
    try {
      const { report, shop, transactions } = req.body;

      if (!report || !shop) {
        return res.status(400).json({ error: "Report and Shop data are required" });
      }

      const doc = new PDFDocument({ margin: 50 });

      res.setHeader("Content-Type", "application/pdf");
      res.setHeader("Content-Disposition", `attachment; filename=bilan-${report.month}-${report.year}.pdf`);

      doc.pipe(res);

      // --- Header ---
      doc.fontSize(20).text(shop.name || "Boutique Lokkal", { align: "left" });
      doc.fontSize(10).text(shop.contact?.address || "");
      doc.text(`Tél: ${shop.contact?.phone || ""}`);
      
      doc.moveDown();
      doc.fontSize(16).text(`BILAN MENSUEL - ${report.month} ${report.year}`, { align: "center", underline: true });
      doc.moveDown();

      // --- KPIs ---
      doc.fontSize(12).font("Helvetica-Bold").text("RÉSUMÉ FINANCIER");
      doc.font("Helvetica").fontSize(10);
      doc.text(`Total Recettes: ${(report.totalIncome || 0).toLocaleString()} F`);
      doc.text(`Total Dépenses: ${(report.totalExpense || 0).toLocaleString()} F`);
      doc.text(`Résultat Net: ${(report.netResult || 0).toLocaleString()} F`);
      if (report.tvaToPay) {
        doc.text(`TVA à reverser (estimée): ${report.tvaToPay.toLocaleString()} F`);
      }

      doc.moveDown(2);

      // --- Transactions List ---
      if (transactions && transactions.length > 0) {
        doc.fontSize(12).font("Helvetica-Bold").text("DÉTAIL DES MOUVEMENTS");
        doc.moveDown();
        
        const tableTop = doc.y;
        doc.fontSize(8);
        doc.text("Date", 50, tableTop);
        doc.text("Type", 100, tableTop);
        doc.text("Libellé", 150, tableTop);
        doc.text("Mode", 350, tableTop);
        doc.text("Montant", 450, tableTop, { align: "right" });
        
        doc.moveTo(50, tableTop + 10).lineTo(550, tableTop + 10).stroke();
        
        let currentY = tableTop + 15;
        transactions.forEach((t: any) => {
          if (currentY > 700) {
            doc.addPage();
            currentY = 50;
          }
          const tDate = t.date?.seconds 
            ? new Date(t.date.seconds * 1000) 
            : (t.date ? new Date(t.date) : new Date());
          
          doc.text(tDate.toLocaleDateString("fr-FR"), 50, currentY);
          doc.text(t.type === "income" ? "Recette" : "Dépense", 100, currentY);
          doc.text(t.label || "-", 150, currentY, { width: 190 });
          doc.text(t.paymentMethod || "-", 350, currentY);
          doc.text((t.amount || 0).toLocaleString() + " F", 450, currentY, { align: "right" });
          currentY += 15;
        });
      }

      doc.end();
    } catch (error) {
      console.error("Report PDF Generation Error:", error);
      res.status(500).json({ error: "Failed to generate Report PDF" });
    }
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
