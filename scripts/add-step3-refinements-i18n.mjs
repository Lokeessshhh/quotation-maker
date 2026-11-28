import fs from 'fs';

const en = JSON.parse(fs.readFileSync('src/i18n/en.json', 'utf8'));
const hinglish = JSON.parse(fs.readFileSync('src/i18n/hinglish.json', 'utf8'));
const hi = JSON.parse(fs.readFileSync('src/i18n/hi.json', 'utf8'));
const mr = JSON.parse(fs.readFileSync('src/i18n/mr.json', 'utf8'));

const enAdditions = {
  enter_rate: "Enter rate",
  typical_rate_hint: "Typical: ₹1,200 - ₹1,500",
  template_modal_title: "Apply Template",
  template_modal_desc: "How would you like to apply this template?",
  template_action_append: "Add to this quote (Recommended)",
  template_action_replace: "Replace existing items",
  validation_title: "Please Check These Items",
  validation_missing_client: "Client name is empty",
  validation_missing_rate: "Rate is not entered",
  validation_missing_desc: "Description is empty",
  validation_fix_btn: "Fix",
  validation_continue_anyway: "Continue anyway",
  offline_pill: "Offline",
  tap_to_edit: "Tap to edit",
  custom_gst: "Custom"
};

const hinglishAdditions = {
  enter_rate: "Rate dalein",
  typical_rate_hint: "Typical: ₹1,200 - ₹1,500",
  template_modal_title: "Template Lagayein",
  template_modal_desc: "Is template ko quote mein kaise jodna chahte hain?",
  template_action_append: "Is quote mein jodein (Recommended)",
  template_action_replace: "Pehle wale items badlein",
  validation_title: "Kripya Ye Check Karein",
  validation_missing_client: "Client ka naam khali hai",
  validation_missing_rate: "Rate nahi dala gaya",
  validation_missing_desc: "Description khali hai",
  validation_fix_btn: "Theek Karein",
  validation_continue_anyway: "Aise hi aage badhein",
  offline_pill: "Offline",
  tap_to_edit: "Edit karne ke liye tap karein",
  custom_gst: "Custom"
};

const hiAdditions = {
  enter_rate: "दर दर्ज करें",
  typical_rate_hint: "अनुमानित: ₹1,200 - ₹1,500",
  template_modal_title: "टेम्पलेट जोड़ें",
  template_modal_desc: "आप इस टेम्पलेट को कोटेशन में कैसे जोड़ना चाहते हैं?",
  template_action_append: "इस कोटेशन में जोड़ें (सुझाया गया)",
  template_action_replace: "मौजूदा आइटम बदलें",
  validation_title: "कृपया इन बातों पर ध्यान दें",
  validation_missing_client: "ग्राहक का नाम खाली है",
  validation_missing_rate: "दर दर्ज नहीं है",
  validation_missing_desc: "विवरण खाली है",
  validation_fix_btn: "सुधारें",
  validation_continue_anyway: "फिर भी आगे बढ़ें",
  offline_pill: "ऑफलाइन",
  tap_to_edit: "बदलने के लिए टैप करें",
  custom_gst: "कस्टम"
};

const mrAdditions = {
  enter_rate: "दर टाका",
  typical_rate_hint: "अंदाजे: ₹1,200 - ₹1,500",
  template_modal_title: "टेम्पलेट जोडा",
  template_modal_desc: "तुम्ही हे टेम्पलेट कोटेशनमध्ये कसे जोडू इच्छिता?",
  template_action_append: "या कोटेशनमध्ये जोडा (शिफारस केलेले)",
  template_action_replace: "सध्याचे आयटम बदला",
  validation_title: "कृपया या बाबी तपासा",
  validation_missing_client: "ग्राहकाचे नाव रिकामे आहे",
  validation_missing_rate: "दर भरलेला नाही",
  validation_missing_desc: "तपशील रिकामे आहे",
  validation_fix_btn: "दुरुस्त करा",
  validation_continue_anyway: "तरीही पुढे जा",
  offline_pill: "ऑफलाइन",
  tap_to_edit: "बदलण्यासाठी टॅप करा",
  custom_gst: "कस्टम"
};

Object.assign(en.builder, enAdditions);
Object.assign(hinglish.builder, hinglishAdditions);
Object.assign(hi.builder, hiAdditions);
Object.assign(mr.builder, mrAdditions);

fs.writeFileSync('src/i18n/en.json', JSON.stringify(en, null, 2) + '\n');
fs.writeFileSync('src/i18n/hinglish.json', JSON.stringify(hinglish, null, 2) + '\n');
fs.writeFileSync('src/i18n/hi.json', JSON.stringify(hi, null, 2) + '\n');
fs.writeFileSync('src/i18n/mr.json', JSON.stringify(mr, null, 2) + '\n');

console.log('Successfully updated i18n JSON files.');
