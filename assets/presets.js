// Upload presets. Every number comes from the official notice named in `sources` (all 19 notices re-read and every number re-checked 10 Dec 2026; first checked 12 Nov 2026; DSSSB added 30 Nov 2026;
// UPSC links moved to upsc.gov.in/uploads/ and NDA/CDS 2027 notices added 2 Dec 2026; Kerala PSC and India Post GDS added 8 Dec 2026; JEE Main, NEET, CUET and CTET added 11 Dec 2026). tools/check_links.sh checks every source link.
// Add a preset only after reading its official PDF; never from a blog.
(function () {
  var IBPS_SBI = [
    { t: 'IBPS CRP PO/MT-XVI, Detailed Notification (2026), printed pp. 36-38', url: 'https://www.ibps.in/wp-content/uploads/Detailed-Notification_CRP-PO-XVI_Final_V1_30.06.2026.pdf' },
    { t: 'IBPS CRP CSA-XVI (Clerk), Notification (2026), printed pp. 52-54', url: 'https://www.ibps.in/wp-content/uploads/Notification_CRP_CSA_XVI-Final.pdf' },
    { t: 'SBI PO, Advt. CRPD/PO/2026-27/09, Annexure II', url: 'https://sbi.co.in/documents/77530/57941334/18062026_1_Detailed_Adv.2026.pdf' },
    { t: 'SBI Junior Associate (Clerk) 2026, Advt. CRPD/CR/2026-27/17, upload instructions', url: 'https://sbi.bank.in/webfiles/uploads/files_2627/08/JA_2026_Detailed_Advt_Eng.pdf' }
  ];
  var SSC_BASE = 'https://ssc.gov.in/api/attachment/uploads/masterData/NoticeBoards/';
  var SSC = [
    { t: 'SSC CGL 2026, notice F. No. HQ-C11018/1/2026-C-1 (21.05.2026), para 9.6', url: SSC_BASE + 'Notice_of_adv_cgl_2026.pdf' },
    { t: 'SSC CHSL 2026, notice F. No. HQ-C1102/5/2026-C-1 (07.09.2026), para 9.6', url: SSC_BASE + 'Notice_of_adv_chsle_2026.pdf' },
    { t: 'SSC GD Constable 2026, notice F. No. HQ-C-3007/10/2025-C-3 (01.12.2025), para 8.7', url: SSC_BASE + 'Notice_of_CTGD_2026.pdf' },
    { t: 'SSC MTS 2025, notice F. No. E/15/2025-C-2 (26.06.2025), para 10', url: SSC_BASE + 'Notice_of_adv_mts_2025.pdf' }
  ];
  var UP = 'https://www.upsc.gov.in/uploads/';
  var UPSC_DEF = [
    { t: 'UPSC NDA & NA (I) 2027, Notice No. 03/2027 (02.12.2026), p. 2, Notes 2-4: no KB limit, see the portal', url: UP + '2026/09/Notif-NDANA-I-27-Engl-02122027.pdf' },
    { t: 'UPSC CDS (I) 2027, Notice No. 04/2027 (02.12.2026), p. 2, Notes 2-4: no KB limit, see the portal', url: UP + '2026/09/Notif-CDSE-I-27-Engl-02122027.pdf' }
  ];
  var UPSC = [
    { t: 'UPSC IES/ISS 2026, Notice No. 07/2026 (11.02.2026), p. 26', url: UP + '2026/05/Indian-Economic-Service-Indian-Statistical-Service-Examination-2026-Notice-E.pdf' },
    { t: 'UPSC CAPF (AC) 2026, Notice No. 08/2026 (20.02.2026), p. 15', url: UP + '2026/07/ExamNotifi_CAPF_AC_Exam_2026_Eng_20022026.pdf' },
    { t: 'UPSC ESE 2027, Notice No. 02/2027-ENGG (16.09.2026), instruction 4: photo and signature 20-300 KB each', url: UP + '2026/09/Notif-ESEP-2027-Engl-160926.pdf' }
  ].concat(UPSC_DEF);
  var UPSC_SIGN = UPSC.concat([{ t: 'UPSC CSE 2026, Notice No. 05/2026-CSE (04.02.2026), p. 2', url: UP + '2026/05/Civil-Services-Preliminary-Examination-2026-Notice-E.pdf' }]);
  var UPSC_DATE = { hi: '10 दिसंबर 2026', en: '10 Dec 2026' };
  var G_IBPS = { hi: 'IBPS PO/क्लर्क 2026 · SBI PO 2026-27 · SBI क्लर्क 2026', en: 'IBPS PO/Clerk 2026 · SBI PO 2026-27 · SBI Clerk 2026' };
  var G_SSC = { hi: 'SSC CGL/CHSL 2026 · GD 2026 · MTS 2025', en: 'SSC CGL/CHSL 2026 · GD 2026 · MTS 2025' };
  var G_UPSC = { hi: 'UPSC (2026, ESE 2027 और NDA/CDS 2027 की अधिसूचनाएँ)', en: 'UPSC (2026, ESE 2027 and NDA/CDS 2027 notices)' };
  var G_DSSSB = { hi: 'DSSSB (OARS पंजीकरण) · विज्ञापन 06/2026', en: 'DSSSB (OARS registration) · Advt. 06/2026' };
  var DSSSB = [{ t: 'DSSSB Advt. No. 06/2026, No. F.1(449)/P&P/DSSSB/2026/Advt./5183 (06.11.2026), Annexure II, items 3 and 13, p. 26', url: 'https://dsssb.delhi.gov.in/sites/default/files/DSSSB/circulars-orders/final_advt_06_2026_j_e_electrical_mts.pdf' }];
  var DSSSB_NOTE = {
    hi: 'OARS पर नया पंजीकरण करते समय पहचान पत्र की स्कैन की हुई JPG। कार्ड की सारी जानकारी और फोटो साफ़ दिखें; धुंधली फ़ाइल न डालें। आधार नंबर देने पर पहचान पत्र अपलोड नहीं करना पड़ता (बिंदु 3)। DSSSB के फोटो और हस्ताक्षर के साइज़ इस विज्ञापन में नहीं लिखे; वे OARS पोर्टल पर ही देखें।',
    en: 'The scanned JPG of your photo ID for a new registration on OARS. All details and the photo on the card must be clear; do not upload a blurred file. If you give your Aadhaar number, no ID scan is needed (item 3). DSSSB\'s photo and signature sizes are not in this advertisement; check them on the OARS portal itself.'
  };
  var DSSSB_DATE = { hi: '10 दिसंबर 2026', en: '10 Dec 2026' };
  // Kerala PSC: both documents read on 8 Dec 2026. The pixel and KB limit is written out in the departmental-test notification;
  // the category notification repeats the name/date and six-month rules and points to the General Conditions for the rest.
  var G_KPSC = { hi: 'Kerala PSC (वन टाइम रजिस्ट्रेशन प्रोफ़ाइल)', en: 'Kerala PSC (One Time Registration profile)' };
  var KPSC = [
    { t: 'Kerala PSC Notification No. DE 3-1/2/2026-KPSC (24.09.2026), photograph paragraph: 200 px high, 150 px wide, not over 30 KB, JPG; name and date at the bottom', url: 'https://www.keralapsc.gov.in/sites/default/files/2026-09/dept-divisional-accountant-sep-2026.pdf' },
    { t: 'Kerala PSC Category No. 880/2025 (Gazette 31.12.2025): photo taken within 6 months for a new profile; name and date printed legibly at the bottom portion', url: 'https://keralapsc.gov.in/sites/default/files/2026-01/noti-880-25.pdf' }
  ];
  var KPSC_DATE = { hi: '10 दिसंबर 2026', en: '10 Dec 2026' };
  // India Post GDS: both documents read on 8 Dec 2026. The Annexure calls the pixel sizes "recommended"; the user manual gives a
  // tighter signature maximum (50 KB, the Annexure says 100 KB), so the signature option stays at 20-50 KB, which fits both.
  var G_GDS = { hi: 'India Post GDS (ऑनलाइन एंगेजमेंट) · Schedule-II, जुलाई 2026', en: 'India Post GDS (Online Engagement) · Schedule-II, July 2026' };
  var GDS = [
    { t: 'India Post, GDS Online Engagement Notification, Schedule-II, July 2026, Annexure-II, item 5 (uploading of photograph and signature)', url: 'https://indiapost.gov.in/gdsonlineengagement/pdf/Annexure-II.pdf' },
    { t: 'India Post, User Manual for the Online GDS Engagement Portal (APT 2.0), step 19, p. 19', url: 'https://www.indiapost.gov.in/gdsonlineengagement/pdf/user-manual.pdf' }
  ];
  var GDS_DATE = { hi: '10 दिसंबर 2026', en: '10 Dec 2026' };
  // NTA (JEE Main, NEET, CUET) and CTET: the four information bulletins were read on 11 Dec 2026. The three NTA bulletins give KB
  // limits only (no pixel size). CTET gives centimetres; 200 DPI is our own choice for turning them into pixels and is said so.
  var CDN = 'https://cdnbbsr.s3waas.gov.in/';
  var NTA_DATE = { hi: '11 दिसंबर 2026', en: '11 Dec 2026' };
  var G_JEE = { hi: 'JEE (Main) 2027 · NTA सूचना बुलेटिन', en: 'JEE (Main) 2027 · NTA Information Bulletin' };
  var G_NEET = { hi: 'NEET (UG) · 2026 की सूचना बुलेटिन', en: 'NEET (UG) · 2026 Information Bulletin' };
  var G_CUET = { hi: 'CUET (UG) · 2026 की सूचना बुलेटिन', en: 'CUET (UG) · 2026 Information Bulletin' };
  var G_CTET = { hi: 'CTET · सितंबर 2026 की सूचना बुलेटिन', en: 'CTET · September 2026 Information Bulletin' };
  var JEE = [{ t: 'NTA, Information Bulletin: JEE (Main) 2027, "Upload Scanned Images", items 1-2, printed p. 8; Session 2 form dates on printed p. 5', url: CDN + 's3f8e59f4b2fe7c5705bf878bbd494ccdf/uploads/2026/10/202610241890224107.pdf' }];
  var NEET = [{ t: 'NTA, Information Bulletin NEET (UG)-2026, item d (i)-(iii) on printed p. 16 and the photograph notes on printed p. 17', url: CDN + 's37bc1ec1d9c3426357e69acd5bf320061/uploads/2026/02/202602231394640855.pdf' }];
  var CUET = [{ t: 'NTA, CUET (UG) 2026 Information Bulletin, "Upload Scanned Images", items 1-2, printed p. 9', url: CDN + 's3d1a21da7bca4abff8b0b61b87597de73/uploads/2026/01/202601031633478370.pdf' }];
  var CTET = [{ t: 'CBSE, CTET September 2026 Information Bulletin, "STEP 3: Upload Scanned Images", printed p. 21 (also item (c) near the front)', url: CDN + 's3443dec3062d0286986e21dc0631734c9/uploads/2026/05/202605111250310617.pdf' }];
  var NEET_FINGERS = {
    hi: 'NEET में दोनों हाथों की उँगलियों और अँगूठों के निशान भी अपलोड होते हैं। 2026 की बुलेटिन इसकी दो अलग सीमाएँ देती है: पृष्ठ 16 पर 10 से 200 KB और पृष्ठ 17 पर 50 से 300 KB। इसलिए यहाँ उसका तैयार विकल्प नहीं है; फॉर्म जो सीमा दिखाए, उसे "अपना साइज़ और KB डालें" में भरें।',
    en: 'NEET also asks for the finger and thumb impressions of both hands. The 2026 bulletin gives two different limits for that file: 10 to 200 KB on page 16 and 50 to 300 KB on page 17. So there is no ready option for it here; put the limit your form shows into "Enter your own size and KB".'
  };
  var G_OWN = { hi: 'अपना साइज़', en: 'Your own size' };
  var SSC_PHOTO = {
    hi: 'SSC में फोटो अपलोड नहीं होती: फॉर्म भरते समय वेबकैम या mySSC ऐप से लाइव फोटो ली जाती है (CGL 2026, पैरा 9.4-9.5)। अच्छी रोशनी, सादा बैकग्राउंड; पैरा 9.5(v): टोपी, मास्क या चश्मा नहीं।',
    en: 'SSC does not take an uploaded photo: a live photo is captured by webcam or the mySSC app while you fill the form (CGL 2026, paras 9.4-9.5). Good light, plain background; para 9.5(v): no cap, mask or glasses.'
  };
  window.AS_PRESETS = [
    { id: 'ibps-photo', group: G_IBPS, label: { hi: 'फोटो: 200×230 px, 20-50 KB', en: 'Photo: 200×230 px, 20-50 KB' },
      w: 200, h: 230, minKB: 20, maxKB: 50, clean: false, sources: IBPS_SBI,
      notes: { hi: 'रंगीन फोटो, हल्का या सफ़ेद बैकग्राउंड, टोपी या काला चश्मा नहीं। IBPS और SBI फॉर्म में लाइव फोटो भी लेते हैं।', en: 'Colour photo, light or white background, no cap or dark glasses. IBPS and SBI also capture a live photo in the form.' } },
    { id: 'ibps-sign', group: G_IBPS, label: { hi: 'हस्ताक्षर: 140×60 px, 10-20 KB', en: 'Signature: 140×60 px, 10-20 KB' },
      w: 140, h: 60, minKB: 10, maxKB: 20, clean: true, sources: IBPS_SBI,
      notes: { hi: 'सफ़ेद कागज़ पर काली स्याही से। कैपिटल (बड़े) अक्षरों में हस्ताक्षर स्वीकार नहीं।', en: 'Black ink on white paper. A signature in CAPITAL letters is not accepted.' } },
    { id: 'ibps-thumb', group: G_IBPS, label: { hi: 'बाएँ अंगूठे का निशान: 240×240 px, 20-50 KB', en: 'Left thumb impression: 240×240 px, 20-50 KB' },
      w: 240, h: 240, dpi: 200, minKB: 20, maxKB: 50, clean: true, sources: IBPS_SBI,
      notes: { hi: 'सफ़ेद कागज़ पर काली या नीली स्याही। 200 DPI (3×3 cm)।', en: 'Black or blue ink on white paper. 200 DPI (3×3 cm).' } },
    { id: 'ibps-decl', group: G_IBPS, label: { hi: 'हस्तलिखित घोषणा: 800×400 px, 50-100 KB', en: 'Handwritten declaration: 800×400 px, 50-100 KB' },
      w: 800, h: 400, dpi: 200, minKB: 50, maxKB: 100, clean: true, sources: IBPS_SBI, decl: true,
      notes: { hi: 'सफ़ेद कागज़ पर काली स्याही, केवल अंग्रेज़ी में, कैपिटल अक्षरों में नहीं। 200 DPI (10×5 cm)।', en: 'Black ink on white paper, English only, not in capital letters. 200 DPI (10×5 cm).' } },
    { id: 'ssc-sign', group: G_SSC, approx: true, label: { hi: 'हस्ताक्षर: लगभग 6.0×2.0 cm, 10-20 KB', en: 'Signature: about 6.0×2.0 cm, 10-20 KB' },
      w: 709, h: 236, dpi: 300, minKB: 10, maxKB: 20, clean: true, sources: SSC,
      notes: { hi: 'JPEG, 10-20 KB। 6.0×2.0 cm को 300 DPI पर 709×236 px बनाया गया है (300 DPI केवल GD 2026 नोटिस में लिखा है; यहाँ इसे cm से पिक्सेल निकालने के लिए लिया है)। ध्यान दें: CGL/CHSL नोटिस के एक हिस्से में 4.0×2.0 cm भी लिखा है, उसके लिए अगला विकल्प चुनें।', en: 'JPEG, 10-20 KB. 6.0×2.0 cm is 709×236 px at 300 DPI (only the GD 2026 notice states 300 DPI; here it is used to turn cm into pixels). Note: one section of the CGL/CHSL notice says 4.0×2.0 cm instead; use the next option for that.' },
      extra: SSC_PHOTO },
    { id: 'ssc-sign-4', group: G_SSC, approx: true, label: { hi: 'हस्ताक्षर: 4.0×2.0 cm वाला रूप, 10-20 KB', en: 'Signature: the 4.0×2.0 cm version, 10-20 KB' },
      w: 472, h: 236, dpi: 300, minKB: 10, maxKB: 20, clean: true, sources: SSC,
      notes: { hi: 'CGL/CHSL 2026 नोटिस के अपलोड-निर्देशों में 4.0×2.0 cm लिखा है (पैरा 9.6 में 6.0×2.0 cm)। जो आपका फॉर्म माँगे, वही चुनें। 472×236 px = 4.0×2.0 cm, 300 DPI पर।', en: 'The upload steps in the CGL/CHSL 2026 notices say 4.0×2.0 cm (para 9.6 says 6.0×2.0 cm). Use whichever your form asks for. 472×236 px = 4.0×2.0 cm at 300 DPI.' },
      extra: SSC_PHOTO },
    { id: 'upsc-photo', group: G_UPSC, label: { hi: 'फोटो: .jpg, 20-200 KB', en: 'Photo: .jpg, 20-200 KB' },
      minKB: 20, maxKB: 200, clean: false, sources: UPSC, checked: UPSC_DATE,
      notes: { hi: 'KB सीमा IES/ISS और CAPF 2026 नोटिस से ली गई है; पिक्सेल साइज़ हमने यहाँ नहीं जाँचा। UPSC ESE 2027 नोटिस (16.09.2026) में फोटो और हस्ताक्षर दोनों 20-300 KB हैं; यहाँ बनी 20-200 KB फ़ाइल उसमें भी आती है। NDA और CDS 2027 (नोटिस 2 दिसंबर 2026, आवेदन 22 दिसंबर 2026 शाम 6 बजे तक): नोटिस में KB सीमा नहीं लिखी, वह upsconline.nic.in के अपलोड पेज पर देखें। फॉर्म भरते समय फोटो अपलोड करने के साथ कैमरे से लाइव फोटो भी लेनी होती है; दोनों साफ़ हों।', en: 'The KB range comes from the IES/ISS and CAPF 2026 notices; the pixel size was not checked here. The UPSC ESE 2027 notice (16.09.2026) allows 20-300 KB for photo and signature; a file made here at 20-200 KB also fits. NDA and CDS 2027 (notices of 2 Dec 2026, apply by 22 Dec 2026, 6 PM): the notices give no KB limit; check the upload page on upsconline.nic.in. Besides uploading a photo, you also take a live photo with the camera while filling the form; both must be clear.' } },
    { id: 'upsc-sign', group: G_UPSC, label: { hi: 'हस्ताक्षर: .jpg, 20-100 KB', en: 'Signature: .jpg, 20-100 KB' },
      minKB: 20, maxKB: 100, clean: true, sources: UPSC_SIGN, checked: UPSC_DATE,
      notes: { hi: 'CSE 2026 और NDA/CDS 2027 नोटिस: सादे सफ़ेद कागज़ पर काली स्याही से तीन बार, एक के नीचे एक हस्ताक्षर करें और वही स्कैन अपलोड करें। ESE 2027 नोटिस में 20-300 KB है; यहाँ बनी 20-100 KB फ़ाइल उसमें भी आती है। NDA/CDS 2027 नोटिस में KB सीमा नहीं लिखी; upsconline.nic.in का अपलोड पेज देखें।', en: 'CSE 2026 and NDA/CDS 2027 notices: sign three times, one below the other, in black ink on plain white paper, and upload that scan. The ESE 2027 notice allows 20-300 KB; a file made here at 20-100 KB also fits. The NDA/CDS 2027 notices give no KB limit; check the upload page on upsconline.nic.in.' } },
    { id: 'dsssb-id-pan', group: G_DSSSB, label: { hi: 'पहचान पत्र (PAN/ड्राइविंग लाइसेंस): 15-60 KB, कम से कम 300×200 px', en: 'ID proof (PAN/Driving Licence): 15-60 KB, at least 300×200 px' },
      minW: 300, minH: 200, minKB: 15, maxKB: 60, clean: false, sources: DSSSB, checked: DSSSB_DATE, notes: DSSSB_NOTE },
    { id: 'dsssb-id-voter', group: G_DSSSB, label: { hi: 'पहचान पत्र (वोटर कार्ड): 15-60 KB, कम से कम 200×300 px', en: 'ID proof (Voter card): 15-60 KB, at least 200×300 px' },
      minW: 200, minH: 300, minKB: 15, maxKB: 60, clean: false, sources: DSSSB, checked: DSSSB_DATE, notes: DSSSB_NOTE },
    { id: 'dsssb-id-passport', group: G_DSSSB, label: { hi: 'पहचान पत्र (पासपोर्ट): 15-60 KB, कम से कम 450×350 px', en: 'ID proof (Passport): 15-60 KB, at least 450×350 px' },
      minW: 450, minH: 350, minKB: 15, maxKB: 60, clean: false, sources: DSSSB, checked: DSSSB_DATE, notes: DSSSB_NOTE },
    { id: 'gds-photo', group: G_GDS, label: { hi: 'फोटो: 320×400 px (सुझाया साइज़), 30-100 KB', en: 'Photo: 320×400 px (recommended size), 30-100 KB' },
      w: 320, h: 400, dpi: 96, dpiMin: 72, dpiMax: 150, minKB: 30, maxKB: 100, clean: false, sources: GDS, checked: GDS_DATE,
      notes: { hi: 'Annexure-II के शब्द: JPG/JPEG, 30 से 100 KB, सुझाया साइज़ 320×400 पिक्सेल (चौड़ाई:ऊँचाई 4:5), DPI 72 से 150। बैकग्राउंड सादा सफ़ेद या हल्का; चेहरा फोटो का 70-80% हो, छाया या लाल आँख न हो; स्कैन की हुई फोटो या सेल्फ़ी न डालें। धुंधली फोटो पर आवेदन रद्द हो सकता है। यहाँ बनी फ़ाइल में 96 DPI लिखा जाता है। यह Schedule-II, जुलाई 2026 का नियम है; नए शेड्यूल की अधिसूचना आने पर उससे मिला लें।', en: 'In Annexure-II\'s words: JPG/JPEG, 30 to 100 KB, recommended 320×400 pixels (width:height 4:5), DPI 72 to 150. Plain white or light background; the face fills 70-80% of the photo with no shadows or red-eye; do not upload a scanned photo or a selfie. A blurred photo can get the application rejected. A file made here has 96 DPI written in it. This is the Schedule-II, July 2026 rule; match it against the notification of the next schedule when it comes out.' } },
    { id: 'gds-sign', group: G_GDS, label: { hi: 'हस्ताक्षर: 300×120 px (सुझाया साइज़), 20-50 KB', en: 'Signature: 300×120 px (recommended size), 20-50 KB' },
      w: 300, h: 120, dpi: 96, dpiMin: 72, dpiMax: 150, minKB: 20, maxKB: 50, clean: true, sources: GDS, checked: GDS_DATE,
      notes: { hi: 'Annexure-II: सफ़ेद कागज़ पर काले या नीले पेन से किया हस्ताक्षर, JPG/JPEG, 20 से 100 KB, सुझाया साइज़ 300×120 पिक्सेल (5:2), DPI 72 से 150; हस्ताक्षर फ्रेम का 70-80% हो, टाइप किया हुआ नाम नहीं। पोर्टल की यूज़र मैनुअल में हस्ताक्षर की अधिकतम सीमा 50 KB लिखी है, इसलिए यहाँ फ़ाइल 20-50 KB की बनती है, जो दोनों में आती है। धुंधले या बहुत छोटे हस्ताक्षर पर आवेदन रद्द हो सकता है।', en: 'Annexure-II: your signature on white paper with a black or blue pen, JPG/JPEG, 20 to 100 KB, recommended 300×120 pixels (5:2), DPI 72 to 150; the signature fills 70-80% of the frame, and a typed name is not accepted. The portal\'s user manual gives 50 KB as the signature maximum, so the file made here is 20-50 KB, which fits both. A blurred or very small signature can get the application rejected.' } },
    { id: 'kpsc-photo', group: G_KPSC, caption: true, label: { hi: 'फोटो (नीचे नाम और तारीख़): 150×200 px, 30 KB तक', en: 'Photo (name and date at the bottom): 150×200 px, up to 30 KB' },
      w: 150, h: 200, minKB: 0, maxKB: 30, clean: false, sources: KPSC, checked: KPSC_DATE,
      notes: { hi: 'नोटिफ़िकेशन के शब्द: फोटो 200 पिक्सेल ऊँची, 150 पिक्सेल चौड़ी, 30 KB से ज़्यादा नहीं, JPG; उम्मीदवार का नाम और फोटो खींचने की तारीख़ नीचे छपी हो। नई प्रोफ़ाइल के लिए फोटो 6 महीने के अंदर की हो; बिना टोपी या चश्मे के (धार्मिक कारण छोड़कर), चेहरा और कंधे साफ़, बैकग्राउंड सफ़ेद या हल्का। नीचे "नाम और तारीख़" वाला विकल्प चालू है: नाम और तारीख़ भरें, वे फ़ाइल के निचले हिस्से में सफ़ेद पट्टी पर छपेंगे।', en: 'In the notification\'s words: the photo is 200 pixels high and 150 pixels wide, not over 30 KB, in JPG, with the candidate\'s name and the date the photo was taken printed at the bottom. For a new profile the photo must be taken within the last 6 months; no cap or goggles (except for religious custom), face and shoulders clear, white or light background. The "name and date" option below is switched on: type the name and the date, and they are printed on a white band in the bottom part of the file.' } },
    { id: 'jee-photo', group: G_JEE, label: { hi: 'फोटो: JPG, 10-200 KB', en: 'Photo: JPG, 10-200 KB' },
      minKB: 10, maxKB: 200, clean: false, sources: JEE, checked: NTA_DATE,
      notes: { hi: 'बुलेटिन के शब्द: हाल की पासपोर्ट साइज़ रंगीन फोटो, 80% चेहरा (कान दिखें, मास्क नहीं), सफ़ेद बैकग्राउंड; JPG/JPEG, साफ़ दिखे, 10 से 200 KB। बुलेटिन पिक्सेल साइज़ नहीं देती। फॉर्म भरते समय कैमरे से लाइव फोटो भी ली जाती है। Session 2 (अप्रैल 2027) के फॉर्म 5 जनवरी से 3 फ़रवरी 2027 तक भरे जाएँगे।', en: 'In the bulletin\'s words: a recent passport-size colour photo with 80% face (ears visible, no mask) against a white background; JPG/JPEG, clearly legible, 10 to 200 KB. The bulletin gives no pixel size. A live photo is also taken with the camera while you fill the form. Forms for Session 2 (April 2027) run from 5 January to 3 February 2027.' } },
    { id: 'jee-sign', group: G_JEE, label: { hi: 'हस्ताक्षर: JPG, 10-100 KB', en: 'Signature: JPG, 10-100 KB' },
      minKB: 10, maxKB: 100, clean: true, sources: JEE, checked: NTA_DATE,
      notes: { hi: 'बुलेटिन: हस्ताक्षर की फ़ाइल JPG/JPEG में, साफ़ पढ़ी जाए, 10 से 100 KB। बुलेटिन पिक्सेल साइज़ नहीं देती।', en: 'Bulletin: the signature file in JPG/JPEG, clearly legible, 10 to 100 KB. The bulletin gives no pixel size.' } },
    { id: 'neet-photo', group: G_NEET, label: { hi: 'फोटो (पासपोर्ट साइज़): JPG, 10-200 KB', en: 'Photo (passport size): JPG, 10-200 KB' },
      minKB: 10, maxKB: 200, clean: false, sources: NEET, checked: NTA_DATE,
      notes: { hi: '2026 की बुलेटिन के शब्द: हाल की पासपोर्ट साइज़ फोटो, रंगीन या ब्लैक एंड व्हाइट, 80% चेहरा (कान दिखें, मास्क नहीं), सफ़ेद बैकग्राउंड; JPG/JPEG, 10 से 200 KB। चश्मा तभी जब रोज़ पहनते हों; पोलरॉइड और कंप्यूटर से बनी फोटो मान्य नहीं। बुलेटिन पिक्सेल साइज़ नहीं देती। यह NEET (UG) 2026 का नियम है; 2027 की बुलेटिन आने पर उससे मिला लें।', en: 'In the 2026 bulletin\'s words: a recent passport-size photo, colour or black and white, with 80% face (ears visible, no mask) against a white background; JPG/JPEG, 10 to 200 KB. Spectacles only if you wear them regularly; Polaroid and computer-generated photos are not accepted. The bulletin gives no pixel size. This is the NEET (UG) 2026 rule; match it against the 2027 bulletin when it comes out.' },
      extra: NEET_FINGERS },
    { id: 'neet-sign', group: G_NEET, label: { hi: 'हस्ताक्षर: JPG, 10-100 KB', en: 'Signature: JPG, 10-100 KB' },
      minKB: 10, maxKB: 100, clean: true, sources: NEET, checked: NTA_DATE,
      notes: { hi: '2026 की बुलेटिन: हस्ताक्षर की फ़ाइल JPG/JPEG में, 10 से 100 KB। बुलेटिन पिक्सेल साइज़ नहीं देती। 2027 की बुलेटिन आने पर उससे मिला लें।', en: '2026 bulletin: the signature file in JPG/JPEG, 10 to 100 KB. The bulletin gives no pixel size. Match it against the 2027 bulletin when it comes out.' },
      extra: NEET_FINGERS },
    { id: 'cuet-photo', group: G_CUET, label: { hi: 'फोटो: JPG, 10-200 KB', en: 'Photo: JPG, 10-200 KB' },
      minKB: 10, maxKB: 200, clean: false, sources: CUET, checked: NTA_DATE,
      notes: { hi: '2026 की बुलेटिन के शब्द: हाल की पासपोर्ट साइज़ रंगीन फोटो, 80% चेहरा (कान दिखें, मास्क नहीं), सफ़ेद बैकग्राउंड; JPG/JPEG, साफ़ दिखे, 10 से 200 KB। फॉर्म भरते समय लाइव फोटो भी ली जाती है। बुलेटिन पिक्सेल साइज़ नहीं देती। यह CUET (UG) 2026 का नियम है; 2027 की बुलेटिन आने पर उससे मिला लें।', en: 'In the 2026 bulletin\'s words: a recent passport-size colour photo with 80% face (ears visible, no mask) against a white background; JPG/JPEG, clearly legible, 10 to 200 KB. A live photo is also taken while you fill the form. The bulletin gives no pixel size. This is the CUET (UG) 2026 rule; match it against the 2027 bulletin when it comes out.' } },
    { id: 'cuet-sign', group: G_CUET, label: { hi: 'हस्ताक्षर: JPG, 10-50 KB', en: 'Signature: JPG, 10-50 KB' },
      minKB: 10, maxKB: 50, clean: true, sources: CUET, checked: NTA_DATE,
      notes: { hi: '2026 की बुलेटिन: हस्ताक्षर की फ़ाइल JPG/JPEG में, साफ़ पढ़ी जाए, 10 से 50 KB। ध्यान दें: JEE (Main) और NEET में ऊपरी सीमा 100 KB है, CUET में 50 KB। बुलेटिन पिक्सेल साइज़ नहीं देती।', en: '2026 bulletin: the signature file in JPG/JPEG, clearly legible, 10 to 50 KB. Note: JEE (Main) and NEET allow up to 100 KB, CUET only 50 KB. The bulletin gives no pixel size.' } },
    { id: 'ctet-photo', group: G_CTET, approx: true, label: { hi: 'फोटो: 3.5×4.5 cm, 10-100 KB', en: 'Photo: 3.5×4.5 cm, 10-100 KB' },
      w: 276, h: 354, dpi: 200, minKB: 10, maxKB: 100, clean: false, sources: CTET, checked: NTA_DATE,
      notes: { hi: 'बुलेटिन के शब्द: स्कैन की हुई फोटो JPG/JPEG में, 10 से 100 KB, साइज़ 3.5 cm (चौड़ाई) × 4.5 cm (ऊँचाई)। बुलेटिन पिक्सेल या DPI नहीं देती; यहाँ 3.5×4.5 cm को 200 DPI पर 276×354 px बनाया गया है और फ़ाइल में 200 DPI लिखा जाता है (200 DPI हमारा चुनाव है)। यह CTET सितंबर 2026 का नियम है; अगले संस्करण की बुलेटिन आने पर उससे मिला लें।', en: 'In the bulletin\'s words: the scanned photo in JPG/JPEG, 10 to 100 KB, dimension 3.5 cm (width) × 4.5 cm (height). The bulletin gives no pixels or DPI; here 3.5×4.5 cm is made as 276×354 px at 200 DPI, and 200 DPI is written in the file (200 DPI is our choice). This is the CTET September 2026 rule; match it against the next edition\'s bulletin when it comes out.' } },
    { id: 'ctet-sign', group: G_CTET, approx: true, label: { hi: 'हस्ताक्षर: 3.5×1.5 cm, 3-30 KB', en: 'Signature: 3.5×1.5 cm, 3-30 KB' },
      w: 276, h: 118, dpi: 200, minKB: 3, maxKB: 30, clean: true, sources: CTET, checked: NTA_DATE,
      notes: { hi: 'बुलेटिन के शब्द: स्कैन किया हस्ताक्षर JPG/JPEG में, 3 से 30 KB, साइज़ 3.5 cm (लंबाई) × 1.5 cm (ऊँचाई)। यहाँ इसे 200 DPI पर 276×118 px बनाया गया है (200 DPI हमारा चुनाव है; बुलेटिन पिक्सेल या DPI नहीं देती)।', en: 'In the bulletin\'s words: the scanned signature in JPG/JPEG, 3 to 30 KB, dimension 3.5 cm (length) × 1.5 cm (height). Here it is made as 276×118 px at 200 DPI (200 DPI is our choice; the bulletin gives no pixels or DPI).' } },
    { id: 'custom', group: G_OWN, label: { hi: 'अपना साइज़ और KB डालें', en: 'Enter your own size and KB' }, custom: true, clean: false, sources: [] }
  ];
  window.AS_DECL = 'I, ________ (Name of the candidate), hereby declare that all the information submitted by me in the application form is correct, true and valid. I will present the supporting documents as and when required.';
})();
