import fs from 'fs';

const en = JSON.parse(fs.readFileSync('./src/i18n/en.json', 'utf8'));
const hinglish = JSON.parse(fs.readFileSync('./src/i18n/hinglish.json', 'utf8'));
const hi = JSON.parse(fs.readFileSync('./src/i18n/hi.json', 'utf8'));
const mr = JSON.parse(fs.readFileSync('./src/i18n/mr.json', 'utf8'));

const map = { en, hinglish, hi, mr };

const newKeys = {
  dashboard: {
    btn_delete: {
      en: "Delete",
      hinglish: "Delete",
      hi: "हटाएं",
      mr: "हटवा"
    },
    confirm_delete_quote: {
      en: "Are you sure you want to delete this quotation?",
      hinglish: "Kya aap sach me ye quotation delete karna chahte hain?",
      hi: "क्या आप वाकई इस कोटेशन को हटाना चाहते हैं?",
      mr: "तुम्हाला नक्की हे कोटेशन हटवायचे आहे का?"
    },
    confirm_delete_root_quote: {
      en: "Are you sure you want to delete this quotation and all its previous versions?",
      hinglish: "Kya aap sach me ye quotation aur iske pichhle versions delete karna chahte hain?",
      hi: "क्या आप वाकई इस कोटेशन और इसके सभी पिछले संस्करणों को हटाना चाहते हैं?",
      mr: "तुम्हाला नक्की हे कोटेशन आणि त्याच्या मागील सर्व आवृत्त्या हटवायच्या आहेत का?"
    },
    delete_success: {
      en: "Quotation deleted successfully",
      hinglish: "Quotation delete ho gaya",
      hi: "कोटेशन सफलतापूर्वक हटाया गया",
      mr: "कोटेशन यशस्वीरित्या हटवले"
    },
    previous_versions: {
      en: "Previous versions ({count})",
      hinglish: "Pichhle versions ({count})",
      hi: "पिछले संस्करण ({count})",
      mr: "मागील आवृत्त्या ({count})"
    },
    version_badge: {
      en: "v{ver}",
      hinglish: "v{ver}",
      hi: "संस्करण {ver}",
      mr: "आवृत्ती {ver}"
    }
  },
  builder: {
    btn_update_quote: {
      en: "Update Quotation",
      hinglish: "Quotation Update Karein",
      hi: "कोटेशन अपडेट करें",
      mr: "कोटेशन अपडेट करा"
    },
    update_quote_desc: {
      en: "A copy of this version will be saved in history, and you can edit this quotation.",
      hinglish: "Is version ki copy history me save ho jayegi aur aap is quotation ko edit kar sakenge.",
      hi: "इस संस्करण की प्रतिलिपि इतिहास में सुरक्षित हो जाएगी और आप इसी कोटेशन में बदलाव कर सकेंगे।",
      mr: "या आवृत्तीची प्रत इतिहासामध्ये सुरक्षित ठेवली जाईल आणि तुम्ही या कोटेशनमध्ये बदल करू शकाल."
    },
    version_stored_toast: {
      en: "Previous version stored in history",
      hinglish: "Pichhla version history me save ho gaya",
      hi: "पिछला संस्करण इतिहास में सुरक्षित कर लिया गया है",
      mr: "मागील आवृत्ती इतिहासामध्ये सुरक्षित केली"
    },
    btn_delete_quote: {
      en: "Delete",
      hinglish: "Delete",
      hi: "हटाएं",
      mr: "हटवा"
    },
    confirm_delete_quote: {
      en: "Are you sure you want to delete this quotation? This cannot be undone.",
      hinglish: "Kya aap sach me ye quotation delete karna chahte hain? Ye wapas nahi aayega.",
      hi: "क्या आप वाकई इस कोटेशन को हटाना चाहते हैं? यह वापस नहीं लाया जा सकेगा।",
      mr: "तुम्हाला नक्की हे कोटेशन हटवायचे आहे का? ही क्रिया पूर्ववत करता येणार नाही."
    }
  }
};

for (const [section, keys] of Object.entries(newKeys)) {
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

console.log('Successfully updated i18n keys for deletion and versioning across all 4 locales!');
