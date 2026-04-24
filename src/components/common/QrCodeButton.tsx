import React, { useState, useEffect } from "react";
import { Download } from "lucide-react";
import QRCode from "qrcode";

export const QrCodeButton = ({ slug }: { slug: string }) => {
  const [qr, setQr] = useState("");
  useEffect(() => {
    QRCode.toDataURL(`${window.location.origin}/b/${slug}`, { width: 400, margin: 2 }).then(setQr);
  }, [slug]);

  return (
    <a 
      href={qr} 
      download="qr-code-boutique.png"
      className="inline-flex items-center gap-2 bg-surface text-foreground px-4 py-2 rounded-xl text-sm font-bold shadow-md hover:bg-background transition-all"
    >
      <Download className="w-4 h-4" /> Télécharger
    </a>
  );
};
