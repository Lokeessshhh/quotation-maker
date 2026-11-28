import fs from 'fs';

const additions = {
  en: {
    preview: {
      doc_label: 'Quotation Document',
      page_x_of_y: 'Page {page} of {total}',
      missing_profile_title: 'Add your business details first',
      missing_profile_desc: 'Business name and phone number are required before generating quotations.',
      btn_complete_profile: 'Complete Business Profile',
    },
    dashboard: {
      no_items_yet: 'No items yet'
    }
  },
  hinglish: {
    preview: {
      doc_label: 'Quotation Document',
      page_x_of_y: 'Page {page} of {total}',
      missing_profile_title: 'Add your business details first',
      missing_profile_desc: 'Quotation banane ke liye business name aur phone number zaroori hai.',
      btn_complete_profile: 'Complete Business Profile',
    },
    dashboard: {
      no_items_yet: 'No items yet'
    }
  },
  hi: {
    preview: {
      doc_label: 'कोटेशन दस्तावेज़',
      page_x_of_y: 'पेज {page} / {total}',
      missing_profile_title: 'पहले अपने व्यवसाय का विवरण जोड़ें',
      missing_profile_desc: 'कोटेशन बनाने से पहले व्यवसाय का नाम और फोन नंबर आवश्यक है।',
      btn_complete_profile: 'व्यवसाय प्रोफ़ाइल पूरी करें',
    },
    dashboard: {
      no_items_yet: 'अभी कोई वस्तु नहीं है'
    }
  },
  mr: {
    preview: {
      doc_label: 'कोटेशन दस्तऐवज',
      page_x_of_y: 'पान {page} / {total}',
      missing_profile_title: 'प्रथम तुमच्या व्यवसायाची माहिती जोडा',
      missing_profile_desc: 'कोटेशन तयार करण्यापूर्वी व्यवसायाचे नाव आणि फोन नंबर आवश्यक आहे.',
      btn_complete_profile: 'व्यवसाय प्रोफाइल पूर्ण करा',
    },
    dashboard: {
      no_items_yet: 'अद्याप कोणतीही वस्तू नाही'
    }
  }
};

['en', 'hinglish', 'hi', 'mr'].forEach(lang => {
  const file = `src/i18n/${lang}.json`;
  const data = JSON.parse(fs.readFileSync(file, 'utf8'));
  Object.assign(data.preview, additions[lang].preview);
  Object.assign(data.dashboard, additions[lang].dashboard);
  fs.writeFileSync(file, JSON.stringify(data, null, 2) + '\n');
  console.log('Updated', file);
});
