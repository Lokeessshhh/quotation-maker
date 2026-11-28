import fs from 'fs';
import path from 'path';

const enPath = path.resolve('src/i18n/en.json');
const hinglishPath = path.resolve('src/i18n/hinglish.json');
const hiPath = path.resolve('src/i18n/hi.json');
const mrPath = path.resolve('src/i18n/mr.json');

const en = JSON.parse(fs.readFileSync(enPath, 'utf8'));
const hinglish = JSON.parse(fs.readFileSync(hinglishPath, 'utf8'));
const hi = JSON.parse(fs.readFileSync(hiPath, 'utf8'));
const mr = JSON.parse(fs.readFileSync(mrPath, 'utf8'));

// 1. builder updates
en.builder.room_prefix = "Room";
en.builder.no_items_yet = "No items yet";

hinglish.builder.room_prefix = "Room";
hinglish.builder.no_items_yet = "No items yet";

hi.builder.room_prefix = "कमरा";
hi.builder.no_items_yet = "अभी कोई आइटम नहीं";

mr.builder.room_prefix = "खोली";
mr.builder.no_items_yet = "अजून आयटम नाहीत";

// 2. preview section
en.preview = {
  title: "Quotation Preview",
  preparing_pdf: "Preparing PDF...",
  share_whatsapp: "Share on WhatsApp",
  download_pdf: "Download PDF",
  edit_quote: "Edit Quote",
  pdf_language: "PDF Language",
  share_fallback_notice: "PDF downloaded! Opening WhatsApp...",
  whatsapp_msg: "Hello {client}, here is your quotation {quoteNumber} for ₹{amount} from {business}.",
  zoom_hint: "Pinch or scroll to zoom",
  page_indicator: "Page {current} of {total}"
};

hinglish.preview = {
  title: "Quotation Preview",
  preparing_pdf: "PDF taiyar ho raha hai...",
  share_whatsapp: "WhatsApp par Share karein",
  download_pdf: "PDF Download karein",
  edit_quote: "Quote Edit karein",
  pdf_language: "PDF Language",
  share_fallback_notice: "PDF download ho gaya! WhatsApp khol rahe hain...",
  whatsapp_msg: "Namaste {client}, yeh raha aapka quotation {quoteNumber} ₹{amount} ka {business} se.",
  zoom_hint: "Zoom karne ke liye pinch karein",
  page_indicator: "Page {current} of {total}"
};

hi.preview = {
  title: "कोटेशन पूर्वावलोकन",
  preparing_pdf: "पीडीएफ तैयार हो रहा है...",
  share_whatsapp: "व्हाट्सएप पर शेयर करें",
  download_pdf: "पीडीएफ डाउनलोड करें",
  edit_quote: "कोट एडिट करें",
  pdf_language: "पीडीएफ भाषा",
  share_fallback_notice: "पीडीएफ डाउनलोड हो गया! व्हाट्सएप खोल रहे हैं...",
  whatsapp_msg: "नमस्ते {client}, {business} की ओर से आपका कोटेशन {quoteNumber} राशि ₹{amount} संलग्न है।",
  zoom_hint: "ज़ूम करने के लिए पिंच करें",
  page_indicator: "पृष्ठ {current} / {total}"
};

mr.preview = {
  title: "कोटेशन पूर्वावलोकन",
  preparing_pdf: "पीडीएफ तयार होत आहे...",
  share_whatsapp: "व्हॉट्सॲपवर शेअर करा",
  download_pdf: "पीडीएफ डाउनलोड करा",
  edit_quote: "कोट संपादित करा",
  pdf_language: "पीडीएफ भाषा",
  share_fallback_notice: "पीडीएफ डाउनलोड झाले! व्हॉट्सॲप उघडत आहे...",
  whatsapp_msg: "नमस्कार {client}, {business} कडून आपले कोटेशन {quoteNumber} रक्कम ₹{amount} सोबत जोडले आहे.",
  zoom_hint: "झूम करण्यासाठी पिंच करा",
  page_indicator: "पृष्ठ {current} / {total}"
};

fs.writeFileSync(enPath, JSON.stringify(en, null, 2) + '\n', 'utf8');
fs.writeFileSync(hinglishPath, JSON.stringify(hinglish, null, 2) + '\n', 'utf8');
fs.writeFileSync(hiPath, JSON.stringify(hi, null, 2) + '\n', 'utf8');
fs.writeFileSync(mrPath, JSON.stringify(mr, null, 2) + '\n', 'utf8');

console.log('Successfully updated i18n keys for Step 4 across all 4 files.');
