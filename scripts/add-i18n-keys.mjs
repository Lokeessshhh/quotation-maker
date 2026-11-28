import fs from 'fs';

const en = JSON.parse(fs.readFileSync('./src/i18n/en.json', 'utf8'));
const hinglish = JSON.parse(fs.readFileSync('./src/i18n/hinglish.json', 'utf8'));
const hi = JSON.parse(fs.readFileSync('./src/i18n/hi.json', 'utf8'));
const mr = JSON.parse(fs.readFileSync('./src/i18n/mr.json', 'utf8'));

const additions = {
  profile: {
    secondary_phone_placeholder: {
      en: "Optional phone",
      hinglish: "Optional phone",
      hi: "वैकल्पिक फ़ोन",
      mr: "पर्यायी फोन"
    },
    email_placeholder: {
      en: "email@example.com",
      hinglish: "email@example.com",
      hi: "email@example.com",
      mr: "email@example.com"
    },
    no_logo: {
      en: "No logo",
      hinglish: "Koi logo nahi",
      hi: "कोई लोगो नहीं",
      mr: "कोणताही लोगो नाही"
    },
    qr_code_label: {
      en: "QR Code",
      hinglish: "QR Code",
      hi: "क्यूआर कोड",
      mr: "क्यूआर कोड"
    },
    new_term_default: {
      en: "New Term",
      hinglish: "Nayi Shart",
      hi: "नया नियम व शर्त",
      mr: "नवीन अट आणि शर्थ"
    },
    upi_placeholder: {
      en: "e.g. 98200XXXXX@okaxis",
      hinglish: "Jaise: 98200XXXXX@okaxis",
      hi: "उदा. 98200XXXXX@okaxis",
      mr: "उदा. 98200XXXXX@okaxis"
    },
    a4_doc_preview: {
      en: "A4 Document Preview",
      hinglish: "A4 Document Preview",
      hi: "A4 दस्तावेज़ पूर्वावलोकन",
      mr: "A4 दस्तऐवज पूर्वावलोकन"
    }
  },
  builder: {
    dimension_placeholder: {
      en: "e.g. 8'6\"",
      hinglish: "Jaise: 8'6\"",
      hi: "उदा. 8'6\"",
      mr: "उदा. 8'6\""
    },
    custom_gst_placeholder: {
      en: "Custom %",
      hinglish: "Custom %",
      hi: "कस्टम %",
      mr: "कस्टम %"
    },
    validation_issues_found: {
      en: "Found {count} items that might need attention before generating the quotation PDF:",
      hinglish: "PDF generate karne se pehle {count} baaton par dhyan dena zaroori hai:",
      hi: "कोटेशन पीडीएफ बनाने से पहले {count} बातों पर ध्यान देना आवश्यक है:",
      mr: "कोटेशन पीडीएफ तयार करण्यापूर्वी {count} बाबींकडे लक्ष देणे आवश्यक आहे:"
    }
  },
  preview: {
    zoom_in: {
      en: "Zoom in",
      hinglish: "Zoom in",
      hi: "ज़ूम इन",
      mr: "झूम इन"
    },
    zoom_out: {
      en: "Zoom out",
      hinglish: "Zoom out",
      hi: "ज़ूम आउट",
      mr: "झूम आउट"
    },
    reset_zoom: {
      en: "Reset zoom",
      hinglish: "Reset zoom",
      hi: "ज़ूम रीसेट",
      mr: "झूम रीसेट"
    },
    rendering_preview: {
      en: "Rendering preview pages...",
      hinglish: "Preview pages render ho rahe hain...",
      hi: "पूर्वावलोकन पृष्ठ तैयार हो रहे हैं...",
      mr: "पूर्वावलोकन पृष्ठे तयार होत आहेत..."
    },
    failed_to_display: {
      en: "Failed to display PDF",
      hinglish: "PDF display nahi ho paya",
      hi: "पीडीएफ प्रदर्शित करने में विफल",
      mr: "पीडीएफ दाखवण्यात अयशस्वी"
    }
  },
  common: {
    toggle_details: {
      en: "Toggle details",
      hinglish: "Details dekhein/chhipayein",
      hi: "विवरण टॉगल करें",
      mr: "तपशील टॉगल करा"
    },
    change_language: {
      en: "Change language",
      hinglish: "Language badlein",
      hi: "भाषा बदलें",
      mr: "भाषा बदला"
    },
    select_language_subtitle: {
      en: "Select your preferred language",
      hinglish: "Apni pasandida bhasha chunein",
      hi: "अपनी पसंदीदा भाषा चुनें",
      mr: "आपली पसंतीची भाषा निवडा"
    }
  }
};

const map = { en, hinglish, hi, mr };

for (const [section, keys] of Object.entries(additions)) {
  for (const [key, langVals] of Object.entries(keys)) {
    for (const [l, val] of Object.entries(langVals)) {
      if (!map[l][section]) map[l][section] = {};
      map[l][section][key] = val;
    }
  }
}

for (const l of ['en', 'hinglish', 'hi', 'mr']) {
  fs.writeFileSync(`./src/i18n/${l}.json`, JSON.stringify(map[l], null, 2) + '\n', 'utf8');
}

console.log('Successfully added all new keys with 100% parity across all 4 locales!');
