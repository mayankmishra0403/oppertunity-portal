import type { CategoryId, ResourceLink, UpdateItem } from "./types";

interface GuideInput {
  slug: string;
  category: CategoryId;
  extraCategories?: CategoryId[];
  organization: string;
  sourceName: string;
  titleEn: string;
  titleHi: string;
  summaryEn: string;
  summaryHi: string;
  bodyEn: string[];
  bodyHi: string[];
  stepsEn: string[];
  stepsHi: string[];
  importantInfo: { labelEn: string; labelHi: string; value: string }[];
  sourceUrl: string;
  applyUrl?: string;
  noticeUrl?: string;
  publishedAt?: string;
  resourceLinks?: ResourceLink[];
  tags: string[];
  customFaqs?: UpdateItem["customFaqs"];
  stageTable?: UpdateItem["stageTable"];
}

function guide(g: GuideInput): UpdateItem {
  return {
    ...g,
    id: `guide-${g.slug}`,
    originalTitle: g.titleEn,
    sourceLanguage: "en",
    isGuide: true,
    importantInfo: g.importantInfo,
    fetchedAt: "",
  };
}

export const GUIDES: UpdateItem[] = [
  guide({
    slug: "mukhyamantri-kanya-sumangala-yojana-guide",
    category: "schemes",
    organization: "महिला एवं बाल विकास विभाग, उत्तर प्रदेश शासन (Women & Child Development Department, Government of UP)",
    sourceName: "mksy.up.gov.in — मुख्यमंत्री कन्या सुमंगला योजना आधिकारिक पोर्टल",
    titleHi:
      "मुख्यमंत्री कन्या सुमंगला योजना (UP) — ₹25,000 किस्तें, आयु सीमा, आय प्रमाण पत्र नियम और आवेदन प्रक्रिया",
    titleEn:
      "Mukhyamantri Kanya Sumangala Yojana (UP) — ₹25,000 in 6 Stages, Age Limits, Income Certificate Rule & How to Apply",
    summaryHi:
      "उत्तर प्रदेश की बेटियों के जन्म से शिक्षा और उच्च शिक्षा तक कुल ₹25,000 की सहायता — 6 चरणों में (1 अप्रैल 2024 से बढ़ी हुई दर; पहले कुल ₹15,000)। पारिवारिक वार्षिक आय सीमा अधिकतम ₹3.00 लाख और परिवार में अधिकतम 2 बेटियों की शर्त है (जुड़वां व गोद लेने की विशेष शर्तें लागू)। अब सभी श्रेणियों के लिए माता या पिता के नाम का आय प्रमाण पत्र अनिवार्य है, जिसे Application No और Certificate ID से ऑनलाइन सत्यापित किया जाता है। नीचे 15 फरवरी 2024, 16 दिसंबर 2025 और 23 फरवरी 2026 के शासनादेशों तथा आधिकारिक मैनुअलों के आधार पर सटीक नियम दिए गए हैं।",
    summaryEn:
      "Uttar Pradesh's Mukhyamantri Kanya Sumangala Yojana provides ₹25,000 per eligible girl across 6 stages (enhanced rates effective 1 April 2024, earlier total ₹15,000). Annual family income ceiling is ₹3.00 lakh with a maximum of 2 girls per family (special rules for twin births and legal adoption). An Income Certificate in the mother's or father's name is now mandatory for all categories and is verified online via Application No + Certificate ID. Rules below are verified from GOs dated 15 Feb 2024, 16 Dec 2025 and 23 Feb 2026 and official portal manuals.",
    importantInfo: [
      {
        labelEn: "Total Assistance (6 Stages)",
        labelHi: "कुल सहायता (6 चरण मिलाकर)",
        value: "₹25,000 (वित्तीय वर्ष 2024-25 / 01-04-2024 से; पहले ₹15,000)",
      },
      {
        labelEn: "Annual Family Income Limit",
        labelHi: "पारिवारिक वार्षिक आय सीमा",
        value: "अधिकतम ₹3.00 लाख प्रति वर्ष (घोषणा बॉक्स में '3 लाख से कम' लिखा है)",
      },
      {
        labelEn: "Current Last Date Status",
        labelHi: "आवेदन अंतिम तिथि स्थिति",
        value: "कोई अलग अंतिम तिथि घोषित नहीं — जन्म तिथि के अनुसार आयु पूर्ण होते ही श्रेणी फॉर्म खुलता है",
      },
      {
        labelEn: "Income Certificate Requirement",
        labelHi: "आय प्रमाण पत्र का नियम",
        value: "माता या पिता के नाम का अनिवार्य; Application No + Certificate ID से e-District सत्यापन",
      },
      {
        labelEn: "Bank Account Rule (ABPS)",
        labelHi: "पैसा किस खाते में आएगा",
        value: "पहले माता का खाता, न होने पर पिता का (Aadhaar-NPCI मैप); बालिग बालिका स्टेज 6 में अपना खाता",
      },
      {
        labelEn: "Application Fee & Assisted Charges",
        labelHi: "आवेदन शुल्क और सेवा शुल्क",
        value: "स्वयं पोर्टल पर आवेदन में कोई शुल्क नहीं; CSC/e-District सहायता से आवेदन पर ₹30 यूज़र चार्ज",
      },
    ],
    stageTable: {
      titleHi: "चरणवार राशि और वर्तमान आयु सीमा एक नज़र में",
      titleEn: "Stage-wise Amounts and Current Age Windows at a Glance",
      noteHi:
        "दोनों स्तंभ अलग-अलग आधिकारिक दस्तावेज़ों से हैं: Citizen Process दस्तावेज़ जन्म-तिथि कटऑफ बताता है, जबकि 16 दिसंबर 2025 के शासनादेश के अनुसार पोर्टल पर बालिका की जन्म तिथि (जन्म प्रमाण-पत्र/आधार/बेसिक शिक्षा यूनिक आईडी से) के आधार पर उस श्रेणी की निर्धारित आयु पूर्ण होने पर ही उसका फॉर्म सक्रिय (इनेबिल) होता है।",
      noteEn:
        "Two columns come from two official documents: the Citizen Process document lists birth-date cutoffs, whereas under the GO dated 16 December 2025 the portal enables a category form based on the girl's date of birth (from birth certificate / Aadhaar / Basic Shiksha Unique ID) once she completes the prescribed age for that category.",
      headersHi: [
        "श्रेणी (चरण)",
        "लाभ का आधार (Citizen Process)",
        "फॉर्म खुलने की आयु सीमा (16.12.2025 GO)",
        "नई राशि (01.04.2024 से)",
        "पुरानी राशि",
      ],
      headersEn: [
        "Stage (Category)",
        "Benefit Basis (Citizen Process)",
        "Age Window for Form (16 Dec 2025 GO)",
        "Revised Amount (from 01.04.2024)",
        "Earlier Amount",
      ],
      rowsHi: [
        [
          "श्रेणी 1 — जन्म पर",
          "जन्म 01/04/2019 या उसके बाद का होना चाहिए",
          "01 वर्ष के भीतर (जन्म से 1 साल पूरा होने तक)",
          "₹5,000",
          "₹2,000",
        ],
        [
          "श्रेणी 2 — पूर्ण टीकाकरण",
          "पूर्ण टीकाकरण; जन्म 01/04/2018 से पहले नहीं",
          "01 से 02 वर्ष तक (1 साल पूरा होने के बाद से 2 साल तक)",
          "₹2,000",
          "₹1,000",
        ],
        [
          "श्रेणी 3 — कक्षा 1",
          "चालू शैक्षणिक वर्ष में कक्षा 1 में प्रवेश",
          "05 से 08 वर्ष तक",
          "₹3,000",
          "₹2,000",
        ],
        [
          "श्रेणी 4 — कक्षा 6",
          "चालू शैक्षणिक वर्ष में कक्षा 6 में प्रवेश",
          "10 से 13 वर्ष तक",
          "₹3,000",
          "₹2,000",
        ],
        [
          "श्रेणी 5 — कक्षा 9",
          "चालू शैक्षणिक वर्ष में कक्षा 9 में प्रवेश",
          "14 से 15 वर्ष 364 दिन तक",
          "₹5,000",
          "₹3,000",
        ],
        [
          "श्रेणी 6 — स्नातक / डिप्लोमा",
          "कक्षा 10/12 उत्तीर्ण कर स्नातक या 2 वर्ष या अधिक अवधि के प्रमाणित डिप्लोमा कोर्स में प्रवेश (चालू शैक्षणिक वर्ष)",
          "डिप्लोमा मार्ग: 16 वर्ष अर्थात् 15 वर्ष 365 दिन से 17 वर्ष तक; स्नातक मार्ग: 18 से 20 वर्ष तक",
          "₹7,000",
          "₹5,000",
        ],
      ],
      rowsEn: [
        [
          "Stage 1 — Birth",
          "Born on or after 01/04/2019",
          "Within 01 year (from birth until 1st birthday)",
          "₹5,000",
          "₹2,000",
        ],
        [
          "Stage 2 — Full Immunization",
          "Fully immunized; not born before 01/04/2018",
          "01 to 02 years (after completing 1 year until completing 2 years)",
          "₹2,000",
          "₹1,000",
        ],
        [
          "Stage 3 — Class 1",
          "Enrolled in Class 1 in the current academic year",
          "05 to 08 years",
          "₹3,000",
          "₹2,000",
        ],
        [
          "Stage 4 — Class 6",
          "Enrolled in Class 6 in the current academic year",
          "10 to 13 years",
          "₹3,000",
          "₹2,000",
        ],
        [
          "Stage 5 — Class 9",
          "Enrolled in Class 9 in the current academic year",
          "14 to 15 years 364 days",
          "₹5,000",
          "₹3,000",
        ],
        [
          "Stage 6 — Degree / Diploma",
          "Passed Class 10/12 and enrolled in a bachelor's degree or certified diploma of 2 years or more in current academic year",
          "Diploma route: 16 years i.e. 15 years 365 days to 17 years; Degree route: 18 to 20 years",
          "₹7,000",
          "₹5,000",
        ],
      ],
      footerHi: "कुल सहायता: ₹25,000 (पहले ₹15,000) — 6 चरणों का कुल योग",
      footerEn: "Total assistance: ₹25,000 (earlier ₹15,000) — sum of all 6 stages",
    },
    bodyHi: [
      "यह योजना क्या है और कितना पैसा मिलता है — मुख्यमंत्री कन्या सुमंगला योजना उत्तर प्रदेश सरकार की बालिका कल्याण योजना है, जिसे महिला एवं बाल विकास विभाग चलाता है। 15 फरवरी 2024 के शासनादेश और पोर्टल के Citizen Process दस्तावेज़ के अनुसार 1 अप्रैल 2024 (वित्तीय वर्ष 2024-25) से सभी छह चरणों की राशि बढ़ाकर कुल ₹25,000 कर दी गई है (पहले कुल ₹15,000 था)। राशि सीधे लाभार्थी के Aadhaar-NPCI मैप किए हुए बैंक खाते (ABPS) में DBT के माध्यम से भेजी जाती है, उससे पहले जिला स्तरीय स्वीकृति व निगरानी समिति की स्वीकृति आवश्यक है।",
      "6 चरणों का क्रम — श्रेणी 1 जन्म पर (₹5,000), श्रेणी 2 पूर्ण टीकाकरण पर (₹2,000), श्रेणी 3 कक्षा 1 प्रवेश पर (₹3,000), श्रेणी 4 कक्षा 6 प्रवेश पर (₹3,000), श्रेणी 5 कक्षा 9 प्रवेश पर (₹5,000) और श्रेणी 6 कक्षा 10/12 पास कर स्नातक या कम-से-कम 2 वर्षीय प्रमाणित डिप्लोमा में प्रवेश पर (₹7,000)। ऊपर दी गई तालिका में हर चरण की नई और पुरानी राशि, जन्म-तिथि शर्त और वर्तमान आयु सीमा साथ-साथ दी गई है।",
      "उम्र और जन्म-तिथि की शर्त कैसे समझें — दिसंबर 2025 से पहले कई श्रेणियों की आयु-सीमा में ओवरलैप (आपस में मिलान) था, जिससे एक बालिका एक ही समय दो श्रेणियों में आवेदन कर सकती थी। 16 दिसंबर 2025 के शासनादेश (PDF के भीतर दिनांक 16 दिसंबर 2025; पोर्टल की gov_orders.php सूची में यह 16-01-2026 के अपलोड विवरण के साथ दिखाई देता है) से आयु-सीमाएँ अलग कर दी गई हैं। अब पोर्टल पर जन्म प्रमाण-पत्र, आधार या बेसिक शिक्षा विभाग की यूनिक आईडी से मिली जन्म तिथि के आधार पर ही तब तक श्रेणी का फॉर्म खुलता है जब तक बालिका उस श्रेणी की निर्धारित आयु पूरी न कर ले। 20 अगस्त 2022 के सरलीकरण आदेश के अनुसार पहली बार स्वीकृति के बाद आगामी श्रेणियों हेतु फॉर्म सिस्टम से अग्रसारित किया जाता है और पंजीकृत मोबाइल पर SMS आता है — लेकिन आयु-आधारित नियम लागू रहता है।",
      "पात्रता की 6 मुख्य शर्तें (आधिकारिक पोर्टल के अनुसार) — (1) परिवार उत्तर प्रदेश का निवासी हो और स्थायी निवास/पता प्रमाण हो (राशन कार्ड, आधार कार्ड, वोटर पहचान पत्र, बिजली या टेलीफोन बिल मान्य हैं); (2) पारिवारिक वार्षिक आय अधिकतम ₹3.00 लाख हो; (3) एक परिवार की अधिकतम दो बालिकाओं को लाभ मिले; (4) परिवार में अधिकतम दो बच्चे हों; (5) विशेष अपवाद — यदि किसी महिला की पहली डिलीवरी में बेटी हुई हो और दूसरी गर्भावस्था में जुड़वां बेटियाँ पैदा हों, तो तीनों बेटियों को लाभ मिलने की शर्त पोर्टल पर स्पष्ट लिखी है; (6) यदि परिवार ने विधिक रूप से किसी अनाथ बालिका को गोद लिया है, तो जैविक और गोद ली गई संतानों को मिलाकर अधिकतम दो बालिकाएँ ही योजना की लाभार्थी होंगी। ध्यान दें: पोर्टल के रजिस्ट्रेशन फॉर्म में पारिवारिक आय की घोषणा वाले चेकबॉक्स पर 'परिवार की वार्षिक आय 3 लाख रुपये से कम है' अंकित है — इसलिए आय का हिसाब अपने आय प्रमाण पत्र के अनुसार ही सही रखें।",
      "सबसे ज़रूरी नया नियम — आय प्रमाण पत्र (23 फरवरी 2026 का शासनादेश) — पहले आय के बारे में स्व-घोषणा चलती थी, पर अब सभी छह श्रेणियों के लिए आय प्रमाण पत्र अनिवार्य कर दिया गया है। MKSY पोर्टल पर आय प्रमाण पत्र का स्कैन या फोटो अपलोड करने की ज़रूरत नहीं है — उत्तर प्रदेश e-District पोर्टल की API से सीधे सत्यापन होता है। पोर्टल के आधिकारिक 'User Manual — Income Certificate' में स्पष्ट किया गया है कि केवल माता या पिता के नाम पर जारी आय प्रमाण पत्र स्वीकार किए जाएँगे। सत्यापन का क्रम यह है: आय प्रमाण पत्र का Application No और Certificate ID डालें → 'Verify Certificate' पर क्लिक करें → पोर्टल e-District से माता/पिता का नाम, प्रमाण पत्र की जारी तिथि (जारी तिथि) और समाप्ति तिथि (मान्यता की अवधि) तथा वार्षिक आय (वार्षिक आय) दिखाता है → सब सही होने पर 'Confirm Submission (पुष्टि करें)' दबाएँ। नाम न मिलने पर स्क्रीन पर 'नाम मिलान असफल / Name Mismatch' आता है और आय प्रमाण पत्र सत्यापित होने के बाद ही डैशबोर्ड पर श्रेणी टैब (जैसे Girl Child-I / Girl Child-II) खुलते हैं।",
      "कौन आवेदन कर सकता है — सामान्यतः बालिका की माता या पिता स्वयं आवेदन करेंगे (उनके मोबाइल पर OTP और आधार प्रमाणीकरण से)। यदि माता और पिता दोनों का देहांत हो चुका हो तो अभिभावक (गार्डियन) आवेदन कर सकते हैं — जिसके लिए CRS से मृत्यु प्रमाण-पत्र सत्यापन (API एकीकरण होने पर) या तब तक मृत्यु प्रमाण-पत्र की प्रति अपलोड की व्यवस्था शासनादेश में बताई गई है। श्रेणी 6 में जो बालिका बालिग (18 वर्ष या अधिक) है, वह केवल स्वयं (Self) अपना आवेदन करती है। पोर्टल के लॉगिन पेज पर सूचना पट्ट में आवेदक को पिता और माता की जीवित स्थिति अद्यतन करने का संदेश भी दिखाया जाता है।",
      "पैसा किस बैंक खाते में आएगा (ABPS नियम) — 16 दिसंबर 2025 के शासनादेश के अनुसार भुगतान के लिए प्राथमिकता क्रम यह है: सबसे पहले माता का Aadhaar-NPCI मैप वाला बैंक खाता; यदि माता का खाता मैप नहीं है तो पिता का खाता; यदि दोनों में से कोई खाता ABPS के लिए तैयार नहीं है तो माता को अपने बैंक से Aadhaar-NPCI मैपिंग करवानी होगी। बालिग बालिका के श्रेणी 6 आवेदन में उसके स्वयं के ABPS खाते में राशि जाती है। किन बैंकों के खाते मान्य हैं — 20 अगस्त 2022 के शासनादेश (R-426.pdf) के अनुसार राष्ट्रीयकृत बैंक, क्षेत्रीय ग्रामीण बैंक (RRB) और भारतीय पोस्टल बैंक (IPPB) के खाते अनुमत हैं। पोर्टल की प्रक्रिया-सूची के अनुसार PFMS द्वारा रिजेक्ट हुए पुराने बैंक खातों के केस में पुनर्विचार बंद किया गया है — ऐसे में सही बैंक खाते के विवरण के साथ नया आवेदन करना होता है।",
      "कौन-सी ID अनिवार्य है — लॉगिन पेज के आधिकारिक सूचना पट्ट के अनुसार: परिवार आईडी (Parivaar ID) 24-अगस्त-2022 से अनिवार्य है; CRS से जुड़ी जन्म पंजीकरण संख्या (Birth Registration Number with CRS integration) 08-सितंबर-2022 से अनिवार्य है; और आवेदक, पिता, माता तथा लाभार्थी बालिका का आधार 10-अक्टूबर-2022 से अनिवार्य है। श्रेणी 2 में दोहराव (एक ही बालिका का दोबारा फॉर्म) रोकने के लिए जन्म प्रमाण-पत्र की संख्या को विशिष्ट संख्या बनाया गया है। श्रेणी 3, 4, 5 और 6 में स्कूल का UDISE (यू-डायस) नंबर और बालिका का यूनिक ID (बेसिक शिक्षा विभाग) अनिवार्य रूप से देना होता है; APAAR ID देना वैकल्पिक (ऐच्छिक) है।",
      "आधार प्रमाणीकरण (Aadhaar Authentication) किसका लगेगा — श्रेणी 1 और 2 में माता या पिता के आधार प्रमाणीकरण की व्यवस्था है (आरंभिक चरणों में बालिका का आधार प्रमाणीकरण अनिवार्य नहीं है, भले ही ऊपर बताए गए सूचना पट्ट नियम के अनुसार पोर्टल पर आधार नंबर मांगा जाता हो)। श्रेणी 3 से 6 के आवेदनों में माता, पिता और बालिका तीनों की जनसांख्यिकीय (Demographic) आधार प्रमाणीकरण की व्यवस्था शासनादेश में की गई है।",
      "दस्तावेज़ में हालिया छूट क्या मिली (15 फरवरी 2024 GO) — अब बालिका और आवेदक की संयुक्त फोटो अपलोड नहीं करनी पड़ती; ₹10 के स्टाम्प पर शपथपत्र या हस्ताक्षर किए हुए घोषणा-पत्र की हार्ड कॉपी अपलोड करने के स्थान पर फॉर्म में दिए गए 6 बिंदुओं पर ऑनलाइन टिक (चेक) करके डिजिटल रूप से सबमिट करना है; आवेदक/बालिका का अलग पहचान पत्र हार्ड कॉपी अपलोड नहीं करना पड़ता (क्योंकि आधार प्रमाणीकरण होता है); और हर चरण के लिए अलग MKSY रजिस्ट्रेशन नंबर/पावती अपलोड नहीं करनी पड़ती — एक ही Registration No / Login ID से सभी छह श्रेणियों में काम होता है। इसके अलावा श्रेणी 1 में जन्म प्रमाण-पत्र अपलोड करने की ज़रूरत नहीं है, उसकी जांच जन्म प्रमाण-पत्र संख्या से CRS API के माध्यम से ऑनलाइन होती है।",
      "स्कूलों में प्रवेश के प्रमाण कब अपलोड करने हैं — Citizen Process दस्तावेज़ के अनुसार श्रेणी 3 और 4 में बेसिक शिक्षा परिषद के स्कूलों में पढ़ने वाली बालिकाओं की प्रवेश जानकारी बेसिक शिक्षा विभाग के पोर्टल से Unique ID के माध्यम से ऑनलाइन सत्यापित हो जाती है (उन्हें अलग प्रवेश प्रमाण-पत्र अपलोड करने की छूट है)। जबकि बेसिक शिक्षा परिषद से बाहर के (निजी/अन्य) स्कूलों में पढ़ने वाली बालिकाओं को संबंधित कक्षा (कक्षा 1 या कक्षा 6) का नामांकन/प्रवेश प्रमाण-पत्र अपलोड करना होता है। श्रेणी 5 में Citizen Process दस्तावेज़ कक्षा 9 का प्रवेश/नामांकन प्रमाण-पत्र (Class 9 admission certificate) मांगता है।",
      "फॉर्म जमा करने के बाद सत्यापन में कितना समय लगता है — सत्यापन की व्यवस्था 20 अगस्त 2022 के सरलीकरण आदेश (BEO/DIOS की जगह BDO और उप जिलाधिकारी) और 16 दिसंबर 2025 के निर्देशों के अनुसार चलती है: ग्रामीण क्षेत्र में खण्ड विकास अधिकारी (BDO) और शहरी क्षेत्र में उप जिलाधिकारी (SDM) भौतिक/स्थलीय सत्यापन करते हैं, जिसके लिए 30 दिन का समय निर्धारित है। इसके बाद आवेदन जिला कार्यक्रम पदाधिकारी (DPO) के पास समीक्षा हेतु जाता है — अधूरे या पात्रता न पूरा करने वाले फॉर्म रिजेक्ट किए जा सकते हैं और यादृच्छिक रूप से चुने गए आवेदनों के पुनः सत्यापन व प्रमाण-पत्र अपलोड हेतु अतिरिक्त 45 दिन की अवधि शासनादेश में दी गई है। अंतिम स्वीकृति जिला स्तरीय स्वीकृति व निगरानी समिति (अध्यक्ष: जिलाधिकारी) करती है, जिसके बाद ABPS खाते में भुगतान जारी होता है।",
      "आंगनवाड़ी और CSC के माध्यम से आवेदन — 15 फरवरी 2024 के शासनादेश के अनुसार आंगनवाड़ी कार्यकत्री अपने कार्यक्षेत्र/ग्राम पंचायत में सर्वेक्षण कर योजना के लिए पात्र लाभार्थियों का आवेदन पोर्टल पर भरने में मदद करती हैं। पंजीकृत रजिस्ट्रेशन में पूछा जाता है कि क्या रजिस्ट्रेशन आंगनवाड़ी सेन्टर के द्वारा किया जा रहा है — आंगनवाड़ी सेंटर से ही हाँ चुनना है, घर से स्वयं करने पर 'No / नहीं' चुनें। जिस आवेदन को क्षेत्रीय सत्यापन में पात्र पाया जाकर जिला समिति द्वारा स्वीकृत किया जाता है, उसके लिए आंगनवाड़ी कार्यकत्री को ₹50 प्रति आवेदन प्रोत्साहन धनराशि मिलती है — यह राशि योजना के 3% प्रशासनिक व्यय (लागत) से भरती है और लाभार्थी बालिका की किस्त में से कुछ नहीं कटता। दूसरा मार्ग CSC / जन सेवा केंद्र है: 06-07-2024 के पत्र से MKSY योजना उत्तर प्रदेश के e-District पोर्टल (edistrict.up.gov.in) के साथ जुड़ी है। वहां आवेदक के अनुरोध पर संचालक (CSC ऑपरेटर) सेवा देने के बदले पत्र में संदर्भित निर्धारित दर (विभागीय गजट आदेश 22.01.2020) के अनुसार ₹30 यूज़र चार्ज ले सकता है; आवेदन की प्रोसेसिंग MKSY पोर्टल जैसी ही होती है।",
      "सामान्य परेशानियों का सीधा समाधान — Login ID भूल जाएँ तो पोर्टल के 'Find Login ID' पेज (mksy.up.gov.in/women_welfare/find_loginid.php) का उपयोग करें; पासवर्ड भूलने पर Forgot Password पेज खोलें। Citizen Dashboard खोलते समय पोर्टल मैनुअल के अनुसार Login ID और पासवर्ड के बाद OTP लगता है (मैनुअल में OTP की वैधता 5 मिनट लिखी है)। Login ID और पासवर्ड से प्रवेश के बाद ही आधार अपडेट/सत्यापन और आय प्रमाण पत्र सत्यापन के चरण आते हैं। ध्यान रखें कि पोर्टल की 'gov_orders.php' सूची में कुछ पंक्तियों में एक ही PDF दो बार या भिन्न अपलोड तिथि के साथ दिखाई देता है — इसलिए किसी आदेश की असली तिथि व विषय जानने के लिए PDF खोलकर उसके भीतर दिया दिनांक और 'विषय' देखें। यह गाइड भी उसी PDF के भीतर के दिनांक से बनाई गई है।",
      "सावधानी (सामान्य सुरक्षा सलाह) — आवेदन केवल आधिकारिक डोमेन mksy.up.gov.in (और e-District सेवा के लिए edistrict.up.gov.in) पर करें। योजना में 'पक्का स्वीकृति' देने का वादा कोई व्यक्ति नहीं कर सकता, क्योंकि स्वीकृति सत्यापन और जिला समिति के निर्णय पर ही निर्भर है। किसी दलाल या अजनबी को SMS OTP, Aadhaar OTP या बैंक पासवर्ड कभी न बताएँ। यह पेज स्वतंत्र जानकारी गाइड है — इसे पढ़कर समझ लें, आवेदन हमेशा सरकार की मूल वेबसाइट पर ही करें।",
    ],
    bodyEn: [
      "What the scheme gives — Mukhyamantri Kanya Sumangala Yojana is run by the Department of Women & Child Development, Government of Uttar Pradesh. Under the GO dated 15 February 2024 and the portal's Citizen Process document, the assistance was raised to a total of ₹25,000 across six stages effective 1 April 2024 (financial year 2024-25), up from ₹15,000 earlier. Funds are transferred via Direct Benefit Transfer (DBT) into an Aadhaar-NPCI mapped bank account (ABPS) only after sanction by the district-level sanction and monitoring committee.",
      "The six stages — Stage 1 on birth (₹5,000), Stage 2 on full immunization (₹2,000), Stage 3 on enrolment in Class 1 (₹3,000), Stage 4 on enrolment in Class 6 (₹3,000), Stage 5 on enrolment in Class 9 (₹5,000), and Stage 6 on passing Class 10/12 and enrolling in a bachelor's degree or a certified diploma course of at least 2 years duration (₹7,000). The table above lists the revised amount, earlier amount, birth-date rule and current age window side by side.",
      "How age and birth-date rules work together — Earlier, age ranges for some categories overlapped, allowing an applicant to apply under two categories at the same time. The GO dated 16 December 2025 (letter date inside the PDF; listed with portal upload details such as 16-01-2026 on gov_orders.php) removed this overlap with non-overlapping age windows. Based on the girl's date of birth from her birth certificate, Aadhaar or Basic Shiksha Unique ID, the portal now enables a category form only after she completes the prescribed age for that category. Under the 20 August 2022 simplification order, after the first approval subsequent category forms are forwarded by the system and an SMS is sent to the registered mobile number, subject to the age-based enabling rule.",
      "Six main eligibility conditions (from the official homepage) — (1) The beneficiary's family must be a resident of Uttar Pradesh with valid proof of residence (Ration Card, Aadhaar Card, Voter ID, electricity bill or telephone bill are accepted). (2) Annual family income must be a maximum of ₹3.00 lakh per annum. (3) A maximum of two girls in one family can benefit. (4) The family must have a maximum of two children. (5) Twin exception — if a woman's first delivery produced a girl child and her second delivery produces twin girls, all three girls are eligible for benefit under the condition explicitly published on the portal. (6) If a family has legally adopted an orphan girl, a maximum of two girls in total (biological plus legally adopted children) benefit. Note: on the portal's registration form, the income declaration checkbox text reads 'Annual income of family is below Rs 3 lacs / परिवार की वार्षिक आय 3 लाख रुपये से कम है', so enter income strictly matching your Income Certificate.",
      "The most important new rule — Income Certificate (GO dated 23 February 2026) — Income self-declaration has been replaced by a mandatory Income Certificate for all six categories. You do not upload a scanned copy or photo of the income certificate on the MKSY portal; it is verified directly through the Uttar Pradesh e-District API. The official 'User Manual — Income Certificate' on the portal explicitly states that only income certificates issued in the name of the mother or father are accepted. The verification flow is: enter the certificate's Application No and Certificate ID → click 'Verify Certificate' → the portal displays from e-District the mother/father name, issue date and expiry/validity date ('जारी तिथि' / 'समाप्ति तिथि') and annual income ('वार्षिक आय') → once verified as correct click 'Confirm Submission (पुष्टि करें)'. If the name does not match, 'नाम मिलान असफल / Name Mismatch' is shown. Category tabs (such as Girl Child-I / Girl Child-II) unlock on the dashboard only after Aadhaar and Income Certificate verification.",
      "Who can apply — Normally the girl's mother or father applies using their own mobile OTP and Aadhaar authentication. A guardian can apply only when both parents are deceased (per the GO, CRS death-certificate verification once integrated, and until then upload of a copy of the death certificate). In Stage 6, an adult girl ('बालिग') applies only by herself ('Self'). The portal's login page notice board also reminds applicants to update the living status of father and mother.",
      "Which bank account receives the money (ABPS rules) — Per the GO dated 16 December 2025, the order of preference is: first the mother's Aadhaar-NPCI mapped bank account; if the mother does not have one mapped, the father's account; if neither is ABPS-ready, the mother must get Aadhaar-NPCI mapping done at her bank. For an adult girl applying in Stage 6, payment goes to her own ABPS account. Under the GO dated 20 August 2022 (R-426.pdf), accounts in nationalized banks, Regional Rural Banks (RRBs) and India Post Payments Bank ('भारतीय पोस्टल बैंक') are permitted. Per portal process notices, reconsideration of old bank cases rejected by PFMS has been stopped — affected beneficiaries must file a fresh application with correct bank account details.",
      "Mandatory ID numbers — According to the official notice board on the login page: Parivaar (Family) ID is mandatory from 24-Aug-2022; Birth Registration Number with CRS integration from 08-Sep-2022; and Aadhaar of the applicant, father, mother and beneficiary girl from 10-Oct-2022. For duplicate checking in Stage 2, the Birth Registration Certificate number is used as the unique number. For categories 03, 04, 05 and 06, the school's UDISE number and the girl's Unique ID (Basic Shiksha) are mandatory; APAAR ID is optional.",
      "Aadhaar authentication by category — In Stages 1 and 2, authentication is done through the mother's or father's Aadhaar (the girl's Aadhaar authentication is not mandatory at these initial stages, even though Aadhaar numbers are collected on the portal). In Stages 3 to 6, demographic Aadhaar authentication of mother, father and girl is prescribed in the GO.",
      "Documents reduced under the 15 February 2024 GO — Four common relaxations apply: (a) the joint photograph of the girl with the applicant is no longer uploaded; (b) instead of uploading a signed 6-point declaration or ₹10 stamp affidavit, the applicant ticks the prescribed 6 points online and submits digitally; (c) a separate hard-copy/scanned identity document of the applicant/girl is not uploaded because Aadhaar authentication covers identity; and (d) separate upload of the MKSY registration number/receipt for each stage is removed — one Registration No / Login ID is used across all six categories. Also, for Stage 1 the birth certificate itself is not uploaded; it is verified online via the CRS API using the birth certificate number and birth details.",
      "When school admission certificates are needed — Per the Citizen Process document and 15 February 2024 GO, for Stages 3 and 4 the admission details of girls studying in Basic Shiksha Parishad schools are verified online through the Basic Education Department portal using the Unique ID, so they do not upload the admission certificate. Girls studying in schools other than Basic Shiksha Parishad (e.g., private/other schools) must upload the admission/enrolment certificate for the relevant class (Class 1 or Class 6). For Stage 5, the Citizen Process document lists the Class 9 admission certificate.",
      "Verification and sanction timeline after submission — Following the 20 August 2022 simplification order (which replaced BEO/DIOS inspection with BDO and SDM) and the 16 December 2025 directions: Block Development Officer (BDO) in rural areas and Sub-Divisional Magistrate (SDM / उप जिलाधिकारी) in urban areas carry out field/physical verification, for which 30 days are prescribed. The application then goes to the District Programme Officer (DPO) for review — incomplete or ineligible forms can be rejected, and for applications selected for random re-verification an additional 45 days are provided for re-verification and uploading of the certificate. Final sanction is by the district-level sanction and monitoring committee chaired by the District Magistrate (DM), after which DBT is credited to the ABPS account.",
      "Applying through Anganwadi workers and CSCs — Under the GO dated 15 February 2024, Anganwadi workers survey their area/Gram Panchayat and help eligible beneficiaries fill online applications on the scheme portal. The registration page asks whether registration is being done through an Anganwadi Centre — only Anganwadi workers select 'Yes'; citizens applying from home select 'No / नहीं'. For each application verified eligible in field verification and sanctioned by the district committee, the Anganwadi worker receives a ₹50 incentive per application, paid from 3% of the scheme earmarked for administrative expenses — nothing is deducted from the girl's benefit amount. The second assisted route is CSC / Jan Seva Kendra: under the letter dated 06-07-2024, the scheme is integrated with UP's e-District portal (edistrict.up.gov.in), with Women & Child Development Department service 'मुख्यमंत्री कन्या सुमंगला योजना' listed in the service table. At the applicant's request, the CSC operator provides the service and charges a user fee of ₹30 as per the rate referenced in that letter (IT & Electronics Department GO dated 22.01.2020). Processing follows the same MKSY portal workflow.",
      "Quick solutions to common problems — If you forget your Login ID, use the 'Find Login ID' page (mksy.up.gov.in/women_welfare/find_loginid.php); if you forget your password, use the Forgot Password page. Per the portal manual, logging into the Citizen Dashboard with Login ID and password requires an OTP ('OTP is valid for 5 minutes' in the manual). Only after logging in can you update/verify Aadhaar and verify the Income Certificate. Note that on gov_orders.php some rows link the same PDF twice or show a portal upload/display date different from the letter date inside the PDF — always open the PDF and read the date and 'विषय' (subject) on its first page. This guide cites orders by the date written inside each PDF.",
      "Safety advice (general guidance) — Apply only on the official domain mksy.up.gov.in (and edistrict.up.gov.in for e-District services). Nobody can guarantee approval; sanction depends on field verification and the district committee's decision. Never share SMS OTPs, Aadhaar OTPs or bank passwords with agents or strangers. This page is an independent information guide — use it to understand the rules, and submit your application only on the official government website.",
    ],
    stepsHi: [
      "यह लिंक खोलें: https://mksy.up.gov.in/women_welfare/citizen/guest_login.php (या होमपेज mksy.up.gov.in/women_welfare/ से Citizen Login चुनें)। यदि घर से खुद आवेदन कर रहे हैं तो पहली स्क्रीन के पॉप-अप 'क्या आवेदक का पंजीकरण आंगनवाड़ी सेन्टर के द्वारा किया जा रहा है?' में 'No / नहीं' चुनें।",
      "अपना मोबाइल नंबर डालें और SMS से आए OTP से सत्यापित करें — OTP सही होने पर रजिस्ट्रेशन फॉर्म खुल जाता है।",
      "रजिस्ट्रेशन फॉर्म सावधानी से भरें: बालिका के साथ आवेदक का संबंध चुनें (Father / Mother / Self — 'Self' केवल श्रेणी 6 के लिए आवेदन करने वाली बालिग बालिका स्वयं चुनती है), आवेदक का नाम, पिता/पति का नाम, परिवार में कुल बच्चों की संख्या, 'यदि दूसरी गर्भावस्था जुड़वां है' (Yes/No), लड़कियों और लड़कों की संख्या और अपना पता भरें (Rural/Urban चुनने पर जिला → तहसील → ब्लॉक/परगना/नगर → वार्ड, ग्राम पंचायत, गाँव के ड्रॉपडाउन क्रम से खुलते हैं)।",
      "पासवर्ड बनाएँ और Confirm Password में दोबारा डालें (पोर्टल की जांच के अनुसार पासवर्ड में अक्षर और अंक दोनों होने चाहिए)। 'मैं उत्तर प्रदेश का रहने वाला हूँ' और वार्षिक आय संबंधी घोषणा चेकबॉक्स पर टिक करें, कैप्चा भरें, Continue → 'I agree' करके फॉर्म सबमिट करें और मोबाइल पर आए OTP से सत्यापन पूरा करें। मिलने वाला Registration No / Login ID और पासवर्ड कहीं सुरक्षित लिख लें — सभी छह श्रेणियों में यही Login ID काम आएगा।",
      "Citizen Login पर Username (Login ID), Password और कैप्चा डालकर लॉगिन करें और मोबाइल पर आए OTP से प्रवेश पूरा करें। अब Citizen Dashboard खुलेगा — सूचना के अनुसार पिता और माता की जीवित स्थिति अपडेट करें।",
      "डैशबोर्ड पर पूछे जाने पर Aadhaar सत्यापन (Aadhaar update / OTP या आधार प्रमाणीकरण) पूरा करें।",
      "आय प्रमाण पत्र सत्यापन करें: Income Certificate का Application No और Certificate ID डालकर 'Verify Certificate' बटन दबाएँ। स्क्रीन पर दिखने वाले माता/पिता के नाम, जारी व समाप्ति तिथि और वार्षिक आय की जांच करें — सब सही हो तो 'Confirm Submission (पुष्टि करें)' दबाएँ। 'Name Mismatch' आए तो पहले सही Application No / Certificate ID या सही नाम का प्रमाण पत्र सुनिश्चित करें।",
      "सत्यापन पूरा होने पर डैशबोर्ड के श्रेणी टैब (जैसे Girl Child-I / Girl Child-II) सक्रिय हो जाएँगे। वह श्रेणी चुनें जिसके लिए बालिका ने जन्म-तिथि के अनुसार निर्धारित आयु पूरी कर ली हो और पोर्टल पर उस श्रेणी का फॉर्म खुला हो।",
      "फॉर्म में जन्म-तिथि/जन्म प्रमाण-पत्र संख्या, श्रेणी 3–6 के लिए स्कूल UDISE और बालिका Unique ID, तथा ABPS बैंक खाते का विवरण (खाता संख्या, IFSC, पासबुक जानकारी) भरें। केवल उस श्रेणी के लिए मांगे गए दस्तावेज़ अपलोड करें — जैसे नवीनतम फोटो, श्रेणी 2 में टीकाकरण कार्ड, निजी/अन्य स्कूल के लिए कक्षा 1/6 प्रवेश प्रमाण-पत्र, श्रेणी 5 में कक्षा 9 प्रवेश प्रमाण-पत्र, और श्रेणी 6 में कक्षा 10/12 मार्कशीट + संस्था की ID (Institution ID) + प्रवेश शुल्क रसीद।",
      "घोषणा के 6 बिंदुओं पर टिक करें और ऑनलाइन डिजिटल सबमिट करें — कोई हस्ताक्षर किया हुआ घोषणा-पत्र स्कैन करके अपलोड करने की ज़रूरत नहीं है। जमा होने के बाद Application Number / स्क्रीनशॉट सुरक्षित रख लें और पंजीकृत मोबाइल पर SMS देखें।",
      "स्टेटस देखने के लिए दोबारा Citizen Dashboard पर लॉगिन करें। जमा होने के बाद क्रम शुरू होता है: BDO (ग्रामीण)/SDM (शहरी) द्वारा 30 दिन में भौतिक सत्यापन → DPO समीक्षा (यादृच्छिक पुनः सत्यापन चुना जाने पर अतिरिक्त 45 दिन) → जिलाधिकारी अध्यक्षित जिला समिति की स्वीकृति → ABPS खाते में DBT भुगतान।",
    ],
    stepsEn: [
      "Open https://mksy.up.gov.in/women_welfare/citizen/guest_login.php (or choose Citizen Login from mksy.up.gov.in/women_welfare/). If applying by yourself at home, select 'No / नहीं' on the first popup asking whether registration is through an Anganwadi Centre.",
      "Enter your mobile number and verify the SMS OTP — the registration form unlocks after OTP verification.",
      "Fill the registration form carefully: select applicant's relation with girl child (Father / Mother / Self — 'Self' is only for an adult girl applying herself for Stage 6), applicant name, father/husband name, total number of children in family, 'If the 2nd pregnancy is twin' (Yes/No), number of girls and boys, and your address (after choosing Rural/Urban, the District → Tehsil → Block/Pargana/Town → Ward, Grampanchayat, Village dropdowns open in sequence).",
      "Create a password and re-enter it in Confirm Password (portal validation requires both letters and numbers). Tick the declarations ('I am a resident of Uttar Pradesh' and the family income declaration), enter captcha, click Continue → 'I agree' to submit, and complete mobile OTP verification. Save the Registration No / Login ID and password safely — the same Login ID works for all six categories.",
      "Log in on Citizen Login with Username (Login ID), Password and captcha, and complete mobile OTP verification. On the Citizen Dashboard, update the living status of father and mother as prompted by portal notices.",
      "Complete Aadhaar verification / update as prompted on the dashboard.",
      "Verify the Income Certificate: enter the Application No and Certificate ID and click 'Verify Certificate'. Check the mother/father name, issue and expiry dates, and annual income displayed on screen — if correct, click 'Confirm Submission (पुष्टि करें)'. If 'Name Mismatch' appears, first verify you entered the right Application No / Certificate ID or obtain a correctly named certificate.",
      "After verification completes, the category tabs (such as Girl Child-I / Girl Child-II) on the dashboard become active. Choose the category for which the girl has completed the prescribed age per her date of birth and whose form is enabled on the portal.",
      "Fill in date of birth / birth certificate number, school UDISE and girl's Unique ID (for Stages 3–6), and ABPS bank account details (account number, IFSC, passbook details). Upload only the documents prescribed for that stage — e.g., latest photograph, immunization card for Stage 2, Class 1/6 admission certificate for non-Basic Shiksha Parishad schools, Class 9 admission certificate for Stage 5, and Class 10/12 marksheet + Institution ID + admission fee receipt for Stage 6.",
      "Tick the 6 declaration points and submit digitally online — there is no need to scan and upload a signed hard-copy declaration. Keep the Application Number / screenshot safe and watch for SMS on your registered mobile.",
      "To track status, log back into the Citizen Dashboard. After submission the pipeline runs: field verification by BDO (rural) / SDM (urban) within 30 days → DPO scrutiny (additional 45 days if selected for random re-verification) → sanction by the district committee chaired by the DM → DBT credit into the ABPS account.",
    ],
    customFaqs: [
      {
        qHi: "कन्या सुमंगला योजना में अब कुल कितने रुपये मिलते हैं और किस चरण में कितने?",
        qEn: "How much total money is given in Kanya Sumangala Yojana now, and stage by stage?",
        aHi: "1 अप्रैल 2024 (वित्तीय वर्ष 2024-25) से 15 फरवरी 2024 के शासनादेश के अनुसार कुल ₹25,000 मिलते हैं: श्रेणी 1 (जन्म पर) ₹5,000 (पहले ₹2,000), श्रेणी 2 (पूर्ण टीकाकरण) ₹2,000 (पहले ₹1,000), श्रेणी 3 (कक्षा 1) ₹3,000 (पहले ₹2,000), श्रेणी 4 (कक्षा 6) ₹3,000 (पहले ₹2,000), श्रेणी 5 (कक्षा 9) ₹5,000 (पहले ₹3,000) और श्रेणी 6 (स्नातक/डिप्लोमा प्रवेश) ₹7,000 (पहले ₹5,000)। राशि DBT के माध्यम से सीधे ABPS बैंक खाते में जाती है।",
        aEn: "Effective 1 April 2024 (FY 2024-25) under the GO dated 15 February 2024, the total is ₹25,000: Stage 1 (birth) ₹5,000 (earlier ₹2,000), Stage 2 (full immunization) ₹2,000 (earlier ₹1,000), Stage 3 (Class 1) ₹3,000 (earlier ₹2,000), Stage 4 (Class 6) ₹3,000 (earlier ₹2,000), Stage 5 (Class 9) ₹5,000 (earlier ₹3,000), and Stage 6 (degree/diploma enrolment) ₹7,000 (earlier ₹5,000). Amounts are paid directly into an ABPS bank account via DBT.",
      },
      {
        qHi: "हर श्रेणी के लिए पोर्टल पर आवेदन करने की आयु सीमा क्या है?",
        qEn: "What is the age limit on the portal for applying in each category?",
        aHi: "16 दिसंबर 2025 के शासनादेश से आयु-सीमाएँ (अब ओवरलैप नहीं है): श्रेणी 1 — 01 वर्ष के भीतर; श्रेणी 2 — 01 से 02 वर्ष तक (पूर्ण टीकाकरण के साथ); श्रेणी 3 — 05 से 08 वर्ष तक; श्रेणी 4 — 10 से 13 वर्ष तक; श्रेणी 5 — 14 से 15 वर्ष 364 दिन तक; श्रेणी 6 में डिप्लोमा मार्ग (कक्षा 10 उत्तीर्ण, 2 वर्ष या अधिक का डिप्लोमा) — 16 वर्ष अर्थात् 15 वर्ष 365 दिन से 17 वर्ष तक, और स्नातक मार्ग (कक्षा 12 उत्तीर्ण) — 18 से 20 वर्ष तक। पोर्टल बालिका की जन्म तिथि (जन्म प्रमाण-पत्र/आधार/बेसिक शिक्षा यूनिक आईडी से) के आधार पर आयु पूर्ण होने पर ही श्रेणी का फॉर्म खोलता है। Citizen Process दस्तावेज़ में श्रेणी 1 के लिए जन्म 01/04/2019 या उसके बाद और श्रेणी 2 के लिए जन्म 01/04/2018 से पहले नहीं होने की शर्त भी अलग से अंकित है।",
        aEn: "Under the GO dated 16 December 2025, the non-overlapping age windows are: Stage 1 — within 01 year; Stage 2 — 01 to 02 years (with full immunization); Stage 3 — 05 to 08 years; Stage 4 — 10 to 13 years; Stage 5 — 14 to 15 years 364 days; Stage 6 diploma route (Class 10 pass, diploma of 2 years or more) — 16 years i.e. 15 years 365 days to 17 years, and Stage 6 degree route (Class 12 pass) — 18 to 20 years. The portal enables a category form only after the girl completes the prescribed age based on her date of birth from birth certificate/Aadhaar/Basic Shiksha Unique ID. The Citizen Process document separately lists birth-date cutoffs: born on or after 01/04/2019 for Stage 1 and not born before 01/04/2018 for Stage 2.",
      },
      {
        qHi: "आय प्रमाण पत्र किसके नाम का होना चाहिए और MKSY पोर्टल पर कैसे लगाएँ? अपलोड करना पड़ेगा क्या?",
        qEn: "In whose name must the Income Certificate be, and how do we submit it on the MKSY portal? Do we upload it?",
        aHi: "पोर्टल के आधिकारिक 'User Manual — Income Certificate' के अनुसार केवल माता या पिता के नाम पर जारी आय प्रमाण पत्र स्वीकार किए जाते हैं। 23 फरवरी 2026 के शासनादेश से यह सभी छह श्रेणियों के लिए अनिवार्य है। MKSY पोर्टल पर प्रमाण पत्र की फोटो/स्कैन अपलोड नहीं करनी होती — डैशबोर्ड पर Application No और Certificate ID डालकर 'Verify Certificate' क्लिक करें, e-District से आने वाले नाम, जारी/समाप्ति तिथि और वार्षिक आय देखकर 'Confirm Submission (पुष्टि करें)' दबाएँ। यदि माता/पिता का नाम e-District रिकॉर्ड से नहीं मिलता तो 'Name Mismatch (नाम मिलान असफल)' आता है। प्रमाण पत्र मान्य अवधि (समाप्ति तिथि से पहले) का होना चाहिए और पारिवारिक वार्षिक आय सीमा के भीतर दिखनी चाहिए।",
        aEn: "Per the portal's official 'User Manual — Income Certificate', only income certificates issued in the name of the mother or father are accepted. Under the GO dated 23 February 2026 it is mandatory for all six categories. You do not upload a photo/scan on the MKSY portal — on the dashboard enter Application No and Certificate ID, click 'Verify Certificate', check the name, issue/expiry dates and annual income pulled from e-District, and click 'Confirm Submission (पुष्टि करें)'. If the name doesn't match e-District records, 'Name Mismatch (नाम मिलान असफल)' is shown. The certificate must be within its validity period (before its expiry date) and show income within the family income limit.",
      },
      {
        qHi: "परिवार में अधिकतम कितनी बेटियों को लाभ मिल सकता है? जुड़वां बच्चियों और गोद लिए बच्चे का क्या नियम है?",
        qEn: "What is the maximum number of girls per family? What are the rules for twins and adopted children?",
        aHi: "सामान्य नियम: परिवार में अधिकतम 2 बच्चे और अधिकतम 2 बालिकाएँ ही लाभ ले सकती हैं। लेकिन आधिकारिक पोर्टल की शर्त नंबर 5 के अनुसार विशेष अपवाद है: यदि महिला की पहली डिलीवरी में एक बेटी हुई हो और दूसरी गर्भावस्था में जुड़वां बेटियाँ पैदा हों, तो केवल इस स्थिति में तीनों बेटियाँ लाभ की पात्र होंगी। पंजीकरण फॉर्म में भी कुल बच्चों की संख्या में 3 चुनने का विकल्प और 'दूसरी गर्भावस्था जुड़वां है' (Yes/No) सवाल इसी लिए है। विधिक रूप से गोद ली गई अनाथ बालिका की स्थिति में भी जैविक और गोद लिए बच्चों को मिलाकर कुल अधिकतम 2 बालिकाएँ ही लाभार्थी होंगी।",
        aEn: "General rule: a maximum of 2 children per family and a maximum of 2 girls can benefit. However, special exception under condition 5 on the official portal: if a woman's first delivery produced one girl and her second delivery produces twin girls, then only in this condition all three girls are eligible. This is why the registration form offers 3 under total number of children and asks 'Is the 2nd pregnancy twin?' (Yes/No). For a legally adopted orphan girl, biological and adopted girls together still cap at a maximum of 2 beneficiary girls.",
      },
      {
        qHi: "पैसा किसके बैंक खाते में आएगा? किस प्रकार के बैंक खाते चलते हैं और PFMS रिजेक्ट होने पर क्या करें?",
        qEn: "Whose bank account gets the money, which types of bank accounts are allowed, and what if PFMS rejects it?",
        aHi: "ABPS नियम (16 दिसंबर 2025 GO) के अनुसार पहले माता का Aadhaar-NPCI मैप खाता, यदि वह नहीं है तो पिता का खाता; दोनों उपलब्ध न हों तो माता को अपने बैंक से Aadhaar-NPCI मैपिंग करवानी होगी। श्रेणी 6 में बालिग बालिका के आवेदन में उसके अपने ABPS खाते में भुगतान होता है। 20 अगस्त 2022 के शासनादेश के अनुसार राष्ट्रीयकृत बैंक, क्षेत्रीय ग्रामीण बैंक (RRB) और भारतीय पोस्टल बैंक (IPPB) के खाते मान्य हैं। PFMS द्वारा रिजेक्ट हुए पुराने बैंक खातों के लिए पोर्टल पर पुनर्विचार का विकल्प बंद किया गया है — ऐसे में सही बैंक खाता विवरण के साथ नया आवेदन करना होता है।",
        aEn: "Under the ABPS rules (16 December 2025 GO), first the mother's Aadhaar-NPCI mapped account, else the father's; if neither is mapped, the mother must get Aadhaar-NPCI mapping done at her bank. For an adult girl in Stage 6, payment goes to her own ABPS account. Under the 20 August 2022 GO, accounts at nationalized banks, Regional Rural Banks (RRBs) and India Post Payments Bank (IPPB) are permitted. Reconsideration of old bank cases rejected by PFMS has been stopped on the portal — file a fresh application with correct bank account details.",
      },
      {
        qHi: "आवेदन जमा करने के बाद पैसा आने में कितना समय लगता है और स्टेटस कहाँ देखें?",
        qEn: "How long does payment take after submitting the application, and where do we check status?",
        aHi: "तय प्रक्रिया के अनुसार BDO (ग्रामीण) या SDM/उप जिलाधिकारी (शहरी) को भौतिक सत्यापन के लिए 30 दिन का समय मिलता है। उसके बाद DPO समीक्षा करता है — अधूरा/पात्रता-रहित फॉर्म रिजेक्ट हो सकता है, और यादृच्छिक रूप से चुने गए फॉर्म के पुनः सत्यापन के लिए अतिरिक्त 45 दिन का प्रावधान है। इसके बाद जिलाधिकारी (DM) के नेतृत्व वाली जिला स्वीकृति व निगरानी समिति राशि स्वीकृत करती है और तभी DBT भुगतान जाता है। पंजीकृत मोबाइल पर SMS आते हैं और सटीक स्थिति के लिए पोर्टल पर Login ID + पासवर्ड + OTP से Citizen Dashboard खोलकर देखें।",
        aEn: "Under the prescribed workflow, BDO (rural) or SDM / Sub-Divisional Magistrate (urban) has 30 days for field verification. The application then goes to DPO review — incomplete/ineligible forms can be rejected, and forms selected for random re-verification have an additional 45-day provision. Final sanction is given by the district sanction and monitoring committee under the District Magistrate (DM), after which DBT payment is released. SMS messages are sent to the registered mobile; for exact status log into Citizen Dashboard on the portal with Login ID + password + OTP.",
      },
      {
        qHi: "आवेदन कराने में कितना पैसा खर्च होता है? आंगनवाड़ी या CSC से करवाने पर कितना देना पड़ता है?",
        qEn: "Does applying cost money? How much do we pay at an Anganwadi Centre or CSC?",
        aHi: "यदि आप स्वयं ऑनलाइन पोर्टल (mksy.up.gov.in) पर आवेदन करते हैं तो आधिकारिक प्रक्रिया दस्तावेज़ों में कोई आवेदन शुल्क का चरण नहीं है (इंटरनेट कैफे/सहायता शुल्क अलग बात है — केवल सरकारी यूज़र चार्ज नीचे देखें)। CSC / जन सेवा केंद्र से e-District पोर्टल पर करवाने पर 06-07-2024 के पत्र के अनुसार निर्धारित दर के तहत ₹30 यूज़र चार्ज देना पड़ सकता है। आंगनवाड़ी कार्यकत्री के माध्यम से पंजीकरण/फॉर्म भरने की व्यवस्था में आंगनवाड़ी कार्यकत्री को सरकार की ओर से योजना के 3% प्रशासनिक व्यय से ₹50 प्रति स्वीकृत आवेदन प्रोत्साहन मिलता है — लाभार्थी की राशि में से ₹50 नहीं कटते।",
        aEn: "If you apply online yourself on the portal (mksy.up.gov.in), official process documents contain no application fee step (a private cyber-cafe's own service charge, if any, is separate — only the official user charge is given below). At a CSC / Jan Seva Kendra through the e-District portal, a ₹30 user charge may be collected as per the prescribed rate cited in the letter dated 06-07-2024. For registration through an Anganwadi worker, the worker receives a ₹50 incentive per sanctioned application from the government's 3% administrative expense allocation — nothing is deducted from the beneficiary's amount.",
      },
      {
        qHi: "क्या कन्या सुमंगला योजना का 2026-27 के लिए कोई अंतिम तिथि (Last Date) घोषित है?",
        qEn: "Is there an application last date announced for Kanya Sumangala Yojana for 2026-27?",
        aHi: "आधिकारिक पोर्टल mksy.up.gov.in पर इस योजना के सामान्य पंजीकरण के लिए 2026-27 के लिए कोई अलग अंतिम तिथि घोषित नहीं की गई है — इसलिए हमने इस पेज पर कोई अंतिम तिथि नहीं लिखी है। यहाँ समय की सीमा आयोग/अभ्यर्थी-आधारित नहीं बल्कि बालिका की आयु पर टिकी है: जब बालिका अपनी जन्म तिथि के अनुसार किसी श्रेणी की निर्धारित आयु पूरी कर लेती है, पोर्टल पर उस श्रेणी का फॉर्म खुलता है। इसलिए आयु पूर्ण होते ही और दस्तावेज़/आय प्रमाण पत्र तैयार होते ही आवेदन करना सबसे सुरक्षित रहता है, और किसी भी नई आधिकारिक सूचना के लिए सीधे mksy.up.gov.in देखें।",
        aEn: "On the official portal mksy.up.gov.in, no separate application last date for 2026-27 has been announced for general enrolment in this scheme — which is why we have not listed a last date on this page. Here timing depends on the girl's age rather than an exam-style application window: as the girl completes the prescribed age for a category according to her date of birth, that category's form becomes available on the portal. Therefore, applying as soon as the age window is reached and documents/Income Certificate are ready is the safest approach, and check mksy.up.gov.in directly for any new official notice.",
      },
    ],
    sourceUrl: "https://mksy.up.gov.in/women_welfare/",
    applyUrl: "https://mksy.up.gov.in/women_welfare/citizen/guest_login.php",
    resourceLinks: [
      {
        labelEn: "New Citizen Registration Guide (PDF)",
        labelHi: "नए नागरिक पंजीकरण हेतु मार्गदर्शिका (PDF)",
        url: "https://mksy.up.gov.in/women_welfare/pdf/citizen_services_portal.pdf",
      },
      {
        labelEn: "Online Application Process & Stage Rules (Citizen Process PDF)",
        labelHi: "ऑनलाइन आवेदन प्रक्रिया और चरणवार नियम (Citizen Process PDF)",
        url: "https://mksy.up.gov.in/women_welfare/pdf/MKSY-Citizen-Process.pdf",
      },
      {
        labelEn: "Income Certificate Verification User Manual (PDF)",
        labelHi: "आय प्रमाण पत्र सत्यापन यूज़र मैनुअल (PDF)",
        url: "https://mksy.up.gov.in/women_welfare/pdf/User-manual-Income-Certificate.pdf",
      },
      {
        labelEn: "Income Certificate GO — letter date 23.02.2026 (PDF)",
        labelHi: "आय प्रमाण पत्र शासनादेश — पत्र दिनांक 23.02.2026 (PDF)",
        url: "https://mksy.up.gov.in/women_welfare/pdf/income-certificate-letter.pdf",
      },
      {
        labelEn: "Age Limits & Operation Directions GO — letter date 16.12.2025 (PDF)",
        labelHi: "आयु सीमा व दिशा-निर्देश शासनादेश — पत्र दिनांक 16.12.2025 (PDF)",
        url: "https://mksy.up.gov.in/women_welfare/pdf/E3799577.pdf",
      },
      {
        labelEn: "₹25,000 Amount & Reduced Documents GO — 15.02.2024 (PDF)",
        labelHi: "₹25,000 राशि व दस्तावेज़ कम करने का शासनादेश — 15.02.2024 (PDF)",
        url: "https://mksy.up.gov.in/women_welfare/pdf/aanganwadi_short_docs_scheme_amt.pdf",
      },
      {
        labelEn: "Scheme Simplification GO (Bank Accounts & Auto-forwarding) — 20.08.2022 (PDF)",
        labelHi: "योजना सरलीकरण शासनादेश (बैंक खाते व अग्रसारण नियम) — 20.08.2022 (PDF)",
        url: "https://mksy.up.gov.in/women_welfare/pdf/R-426.pdf",
      },
      {
        labelEn: "e-District / CSC Registration Letter — 06.07.2024 (PDF)",
        labelHi: "e-District / CSC से पंजीकरण संबंधी पत्र — 06.07.2024 (PDF)",
        url: "https://mksy.up.gov.in/women_welfare/pdf/eDistrict_Portal_integration.pdf",
      },
      {
        labelEn: "Parivar ID Mandatory Circular (PDF)",
        labelHi: "परिवार आईडी अनिवार्यता परिपत्र (PDF)",
        url: "https://mksy.up.gov.in/women_welfare/pdf/parivar_id_doc.pdf",
      },
      {
        labelEn: "CRS Birth Registration Number Circular (PDF)",
        labelHi: "CRS जन्म पंजीकरण संख्या परिपत्र (PDF)",
        url: "https://mksy.up.gov.in/women_welfare/pdf/crs_circular.pdf",
      },
      {
        labelEn: "Aadhaar Integration Manual (PDF)",
        labelHi: "आधार एकीकरण मैनुअल (PDF)",
        url: "https://mksy.up.gov.in/women_welfare/pdf/aadhar_integration_manual.pdf",
      },
      {
        labelEn: "Find Forgotten Login ID (Official Page)",
        labelHi: "भूला हुआ Login ID खोजें (आधिकारिक पेज)",
        url: "https://mksy.up.gov.in/women_welfare/find_loginid.php",
      },
      {
        labelEn: "Forgot Password / Reset Password (Official Page)",
        labelHi: "पासवर्ड भूलने पर रीसेट करें (आधिकारिक पेज)",
        url: "https://mksy.up.gov.in/women_welfare/citizen/forgot_password.php",
      },
      {
        labelEn: "All Government Orders List (gov_orders.php)",
        labelHi: "सभी शासनादेशों की पूरी सूची (gov_orders.php)",
        url: "https://mksy.up.gov.in/women_welfare/gov_orders.php",
      },
      {
        labelEn: "District Office Addresses — DPO/DCPO Directory (Contact_Details.pdf)",
        labelHi: "जिला कार्यालय पते व संपर्क सूची — DPO/DCPO निर्देशिका (Contact_Details.pdf)",
        url: "https://mksy.up.gov.in/women_welfare/pdf/Contact_Details.pdf",
      },
      {
        labelEn: "UP e-District Portal (Income Certificate & Assisted Services)",
        labelHi: "उत्तर प्रदेश e-District पोर्टल (आय प्रमाण पत्र व सहायता सेवाएँ)",
        url: "https://edistrict.up.gov.in/",
      },
    ],
    tags: [
      "कन्या सुमंगला",
      "मुख्यमंत्री कन्या सुमंगला योजना",
      "Kanya Sumangala",
      "Mukhyamantri Kanya Sumangala Yojana",
      "MKSY",
      "कन्या सुमंगला योजना आवेदन",
      "कन्या सुमंगला 25000",
      "कन्या सुमंगला स्टेटस",
      "mksy.up.gov.in",
      "UP",
      "उत्तर प्रदेश",
      "योजना",
      "scheme",
    ],
  }),
  guide({
    slug: "cm-kamal-yojana-apply-status-guide",
    category: "schemes",
    organization: "Government of Uttar Pradesh — महिला कल्याण विभाग / CM-KAMAL",
    sourceName: "CM-KAMAL Official Portal (cmkamal.up.gov.in)",
    titleEn: "CM Kamal Yojana (Mukhyamantri Karmasheel Atmanirbhar Mahila Labh Yojana) — Apply Online, Eligibility & Status Check",
    titleHi: "CM Kamal Yojana (सीएम कमल योजना) — ऑनलाइन आवेदन, पात्रता, दस्तावेज़, ₹20,000 सहायता और स्थिति जांच",
    summaryEn:
      "CM-KAMAL Yojana is an Uttar Pradesh Government women's empowerment and self-employment scheme on the official portal cmkamal.up.gov.in, providing ₹20,000 in two instalments of ₹10,000 via DBT, free skill/entrepreneurship training and interest-free, collateral-free bank loans. Registration started on 15 December 2026 and application is completely free.",
    summaryHi:
      "सीएम कमल योजना (CM-KAMAL — मुख्यमंत्री कर्मशील आत्मनिर्भर महिला लाभ योजना) उत्तर प्रदेश सरकार की महिला सशक्तिकरण और आत्मनिर्भरता योजना है, जिसका आधिकारिक पोर्टल cmkamal.up.gov.in है। इसके तहत पात्र महिलाओं को दो किस्तों में कुल ₹20,000 (₹10,000 + ₹10,000) सीधे बैंक खाते में (DBT), निःशुल्क प्रशिक्षण और ब्याजमुक्त व गारंटीमुक्त बैंक ऋण की सुविधा का लक्ष्य है। पोर्टल पर पंजीकरण 15 दिसंबर 2026, पूर्वाह्न 11:30 बजे से शुरू हुआ और आवेदन पूरी तरह निःशुल्क (₹0) है।",
    bodyEn: [
      "What is CM Kamal Yojana? Its full official name on the portal is Mukhyamantri Karmasheel Atmanirbhar Mahila Labh Yojana (मुख्यमंत्री कर्मशील आत्मनिर्भर महिला लाभ योजना — CM-KAMAL). The scheme portal is operated by the Government of Uttar Pradesh (implemented through the Women Welfare / महिला कल्याण setup). Its objective is to support women in skill training, self-employment and small enterprise so they become economically independent.",
      "Latest verified timeline from official sources: The CM-KAMAL portal launch was announced on 14 December 2026 and the portal's official notice states: 'इस योजना के लिए पंजीकरण दिनांक 15 दिसंबर 2026, पूर्वाह्न 11:30 से प्रारम्भ होगा' (Registration begins on 15 December 2026 at 11:30 AM). On 22 December 2026, Prime Minister Narendra Modi at the Nari Samman Karyakram in Varanasi launched CM Kamal Yojana and released the first instalment of ₹10,000 (PIB Hindi release PRID 2353466).",
      "Financial assistance and loan support (official statements): Prime Minister Modi stated that the scheme is expected to benefit nearly 3 crore women of the state and each beneficiary will receive ₹20,000 (PIB PRID 2353466, 22 Dec 2026). UP Information Department press releases explain that the ₹20,000 is given in two instalments of ₹10,000 each — the first ₹10,000 via DBT into the beneficiary's bank account, and the second ₹10,000 during/after the free training into her bank account. The UP government also states that after training, women get access to interest-free and guarantee-free (collateral-free) bank loans to expand their enterprise (UP Information Department CM press releases dated 14 Dec and 19 Dec 2026). Note: loan sanction amount and terms depend on bank/official scheme guidelines — no specific maximum loan amount is stated on the portal's application page.",
      "Zero application fee — protect yourself from fraud: The UP Information Department officially stated on 19 December 2026 that applying under CM Kamal Yojana is completely free (₹0) and the cost of centre staff/assistance is borne by the government, so applicants do not have to pay anyone. Never pay an agent, cyber cafe or centre worker any extra charge for filling the CM Kamal form, and do not share your OTP or Aadhaar details on unofficial websites.",
      "Three ways to apply on the official portal cmkamal.up.gov.in: (1) Self-apply from home ('स्वयं आवेदन करना है') at cmkamal.up.gov.in/Apply/Aavedan.aspx; (2) Assisted online application ('किसी अन्य की सहायता से फॉर्म भरना है') at cmkamal.up.gov.in/Apply/Aavedan.aspx?mode=anya, where a family member or helper assists you with consent; (3) Government assistance centres — per UP Information Department press releases, Panchayat Sahayaks at Gram Sachivalayas, operators at Common Service Centres (CSC) and officials at Nagar Nikay offices help fill, verify and upload the application form for women who need assistance. The UP Information Department also reported that more than 1 crore women had registered by 19 December 2026.",
      "How the online form works (verified from Apply/Aavedan.aspx and portal home): The portal home describes a 5-step paperless online process covering Voter ID, Aadhaar eKYC, Family ID, Address and eSign. On the first form page you enter your 12-digit Aadhaar and give UIDAI eKYC consent, complete the captcha and verify via mobile OTP, select Voter ID option (EPIC number available / Form-6 registration number available / neither available), choose Rural or Urban area and your district, tehsil, block and gram panchayat/village (or urban locality), marital status, category and preferred sector/business to work in, and tick the four mandatory eligibility self-declarations (listed in the Eligibility section below).",
      "Last date and helpline status: As of our latest check, no official application last date (अंतिम तिथि) is published on the CM-KAMAL portal home or application page — so we do not display any unofficial deadline date. Apply as early as possible on the official portal. For portal assistance, the portal mentions help available through your nearest CSC centre (Common Service Centre); a helpline number field in the portal footer was a placeholder at the time of checking, so always verify any toll-free number directly on cmkamal.up.gov.in.",
      "Status check is also online: After submitting, you can check your application status at cmkamal.up.gov.in/Status.aspx by entering your Application Number (आवेदन संख्या), Mobile Number (मोबाइल नंबर) and Captcha code. Save your application/reference number as soon as it is generated after submission.",
    ],
    bodyHi: [
      "सीएम कमल योजना क्या है? पोर्टल पर इसका पूरा आधिकारिक नाम 'मुख्यमंत्री कर्मशील आत्मनिर्भर महिला लाभ योजना' (CM-KAMAL) है। इसे उत्तर प्रदेश सरकार द्वारा संचालित किया जा रहा है (महिला कल्याण विभाग से संबंधित)। इसका मुख्य उद्देश्य महिलाओं को कौशल प्रशिक्षण, स्वरोजगार और छोटे उद्यम की शुरुआत/विस्तार के माध्यम से आर्थिक रूप से आत्मनिर्भर बनाना है।",
      "आधिकारिक स्रोतों से सत्यापित समय-रेखा: योजना के पोर्टल का शुभारंभ 14 दिसंबर 2026 को घोषित किया गया और पोर्टल के 'आवश्यक सूचना' संदेश में साफ लिखा है — 'इस योजना के लिए पंजीकरण दिनांक 15 दिसंबर 2026, पूर्वाह्न 11:30 से प्रारम्भ होगा।' इसके बाद 22 दिसंबर 2026 को वाराणसी के 'नारी सम्मान कार्यक्रम' में प्रधानमंत्री नरेन्द्र मोदी ने सीएम कमल योजना का शुभारंभ किया और ₹10,000 की पहली किस्त जारी की (PIB हिन्दी विज्ञप्ति PRID 2353466)।",
      "₹20,000 सहायता और ब्याजमुक्त ऋण की जानकारी (आधिकारिक बयान): PIB के अनुसार प्रधानमंत्री मोदी ने कहा कि इस योजना से राज्य की लगभग तीन करोड़ महिलाओं को लाभ होगा और प्रत्येक लाभार्थी को कुल ₹20,000 मिलेंगे। उत्तर प्रदेश सूचना विभाग के प्रेस विज्ञप्तियों (14 दिसंबर और 19 दिसंबर 2026) के अनुसार यह राशि दो किस्तों में दी जाएगी — पहली ₹10,000 की किस्त DBT से सीधे बैंक खाते में और निःशुल्क कौशल/उद्यमिता प्रशिक्षण के दौरान/पूर्ण होने पर दूसरी ₹10,000 की किस्त बैंक खाते में। सरकार के अनुसार प्रशिक्षण के बाद महिलाओं को अपना उद्यम बढ़ाने के लिए ब्याजमुक्त और गारंटीमुक्त (collateral-free / बिना गिरवी) बैंक ऋण की व्यवस्था भी की गई है। ध्यान दें: ऋण की अधिकतम राशि और स्वीकृति की शर्तें बैंक एवं आधिकारिक योजना निर्देशों पर निर्भर करेंगी — पोर्टल के आवेदन पृष्ठ पर कोई निश्चित अधिकतम ऋण राशि नहीं लिखी गई है।",
      "आवेदन शुल्क ₹0 (पूरी तरह निःशुल्क) — ठगी से बचें: उत्तर प्रदेश सूचना विभाग ने 19 दिसंबर 2026 के आधिकारिक विज्ञप्ति में स्पष्ट बताया कि इस योजना में आवेदन करना पूरी तरह निःशुल्क है और केंद्रों के कर्मचारियों/सहायता का खर्च सरकार वहन करती है, इसलिए आवेदक को किसी को कोई पैसा नहीं देना चाहिए। फॉर्म भरने के लिए किसी एजेंट, साइबर कैफे या केंद्र कर्मी को अनधिकृत शुल्क न दें, और OTP या आधार विवरण केवल आधिकारिक पोर्टल पर ही साझा करें।",
      "आवेदन के तीन आधिकारिक तरीके (cmkamal.up.gov.in): (1) घर बैठे स्वयं आवेदन करना — 'स्वयं आवेदन करना है' विकल्प पर cmkamal.up.gov.in/Apply/Aavedan.aspx; (2) किसी अन्य की सहायता से ऑनलाइन फॉर्म भरना — 'किसी अन्य की सहायता से फॉर्म भरना है' विकल्प पर cmkamal.up.gov.in/Apply/Aavedan.aspx?mode=anya; (3) सरकारी सहायता केंद्र — उत्तर प्रदेश सूचना विभाग के प्रेस विज्ञप्ति के अनुसार ग्राम सचिवालय के पंचायत सहायक, सीएससी केंद्र के ऑपरेटर और नगर निकाय के अधिकारी महिलाओं के फॉर्म भरने, सत्यापन और अपलोड करने में सहायता करते हैं। उत्तर प्रदेश सूचना विभाग की 19 दिसंबर 2026 की सूचना के अनुसार 1 करोड़ से अधिक महिलाएं पहले ही पंजीकरण करा चुकी हैं।",
      "ऑनलाइन फॉर्म कैसे भरा जाता है (पोर्टल Apply/Aavedan.aspx से सत्यापित): पोर्टल के मुख्य पृष्ठ पर पाँच सरल चरणों का ऑनलाइन पेपरलेस आवेदन बताया गया है — वोटर ID, आधार eKYC, फैमिली ID, पता और eSign। फॉर्म के पहले पृष्ठ पर 12 अंक का आधार नंबर, UIDAI eKYC सहमति, कैप्चा और मोबाइल OTP सत्यापन, वोटर पहचान विकल्प (EPIC नंबर / फॉर्म-6 पंजीकरण संख्या / दोनों उपलब्ध नहीं), ग्रामीण या शहरी क्षेत्र चयन (जनपद, तहसील, ब्लॉक, ग्राम पंचायत/ग्राम या शहरी क्षेत्र), वैवाहिक स्थिति, वर्ग (सामान्य/OBC/SC/ST/EWS) और जिस सेक्टर/व्यवसाय में काम करना चाहती हैं उसका चयन करना होता है, साथ ही 4 अनिवार्य पात्रता स्व-घोषणाओं को स्वीकार करना पड़ता है (नीचे 'पात्रता मानदंड' में पूरी सूची देखें)।",
      "अंतिम तिथि और हेल्पलाइन की स्थिति: हमारी अंतिम जांच तक CM-KAMAL पोर्टल के मुख्य पेज या आवेदन पृष्ठ पर कोई आधिकारिक अंतिम तिथि (Last Date) घोषित नहीं की गई है — इसलिए हम यहाँ कोई अनौपचारिक तारीख नहीं दिखा रहे हैं। आवेदन जितनी जल्दी हो सके आधिकारिक पोर्टल पर करें। पोर्टल के अनुसार सहायता के लिए नज़दीकी सीएससी केंद्र (Common Service Centre) की मदद ली जा सकती है। किसी भी टोल-फ्री हेल्पलाइन नंबर की पुष्टि सीधे cmkamal.up.gov.in पर ही करें।",
      "ऑनलाइन स्थिति जांच (Status Check): फॉर्म जमा करने के बाद cmkamal.up.gov.in/Status.aspx पर जाकर 'आवेदन संख्या (Application Number)', 'मोबाइल नंबर' और 'कैप्चा कोड' भरकर अपने आवेदन की स्थिति देख सकती हैं। इसलिए फॉर्म सबमिट करने के तुरंत बाद मिलने वाला आवेदन संख्या अपने पास सुरक्षित लिखकर रख लें।",
    ],
    stepsEn: [
      "Open the official CM-KAMAL portal at https://cmkamal.up.gov.in/ (Uttar Pradesh Government website) and click on 'स्वयं आवेदन करना है' (Self Apply) — direct URL: https://cmkamal.up.gov.in/Apply/Aavedan.aspx.",
      "Enter your 12-digit Aadhaar number, tick the consent box for UIDAI Aadhaar eKYC, enter the captcha and complete mobile OTP verification. If someone else is filling it for you with your consent, use https://cmkamal.up.gov.in/Apply/Aavedan.aspx?mode=anya instead.",
      "Select your Voter ID option (EPIC number available / Form-6 registration number available / neither available) and fill the EPIC or Form-6 registration number as applicable.",
      "Choose your area (Rural or Urban) and fill your district (जनपद), tehsil (तहसील), block (ब्लॉक), gram panchayat/village (ग्राम पंचायत/ग्राम) or urban area details, marital status, category and preferred work/business sector.",
      "Read and tick all four mandatory self-declarations (UP residence & UP voter list, no income tax payer self/husband, no family member in government service, not working on contract/outsourcing/honorarium in a government department).",
      "Proceed through the remaining steps shown by the portal (Family ID, bank/DBT details and eSign as presented on the portal) and submit. Note down the Application Number immediately.",
      "Assisted offline centre option (per UP Information Department): Visit your Gram Sachivalaya (Panchayat Sahayak), nearest CSC centre or Nagar Nikay office — the official fills, verifies and uploads the form on the portal. Application is 100% free (₹0) — do not pay any fee to anyone.",
      "Check application status at any time on https://cmkamal.up.gov.in/Status.aspx by entering Application Number (txtAppNo), Mobile Number and Captcha Code and clicking the search button.",
    ],
    stepsHi: [
      "आधिकारिक CM-KAMAL पोर्टल https://cmkamal.up.gov.in/ खोलें और मेनू में 'स्वयं आवेदन करना है' पर क्लिक करें — सीधा लिंक: https://cmkamal.up.gov.in/Apply/Aavedan.aspx।",
      "12 अंक का आधार नंबर डालें, UIDAI द्वारा आधार eKYC की सहमति वाले बॉक्स पर टिक करें, कैप्चा भरें और मोबाइल OTP से सत्यापन पूरा करें। यदि किसी अन्य की सहायता से फॉर्म भरवाना है तो https://cmkamal.up.gov.in/Apply/Aavedan.aspx?mode=anya खोलें।",
      "वोटर पहचान का विकल्प चुनें (EPIC नंबर उपलब्ध है / फॉर्म-6 का पंजीकरण संख्या उपलब्ध है / दोनों उपलब्ध नहीं हैं) और संबंधित नंबर भरें।",
      "क्षेत्र (ग्रामीण / शहरी) चुनें और जनपद, तहसील, ब्लॉक, ग्राम पंचायत/ग्राम (या शहरी क्षेत्र का नाम), वैवाहिक स्थिति, वर्ग और किस सेक्टर/व्यवसाय में कार्य करना चाहती हैं — ये विवरण भरें।",
      "चारों अनिवार्य स्व-घोषणाओं को ध्यान से पढ़ें और सहमति दें (UP निवासी और UP वोटर लिस्ट में नाम, स्वयं/पति आयकर दाता नहीं, परिवार का कोई सदस्य सरकारी सेवा में नहीं, स्वयं सरकारी विभाग में संविदा/आउटसोर्सिंग/मानदेय पर कार्यरत नहीं)।",
      "पोर्टल पर दिखाए गए आगे के चरण (फैमिली ID, बैंक/DBT विवरण और eSign — जैसे पोर्टल पर चरण दिखाए जाएं) पूरे करें और फॉर्म सबमिट करें। तुरंत आवेदन संख्या (Application Number) लिखकर रख लें।",
      "सहायता केंद्र से आवेदन (उत्तर प्रदेश सूचना विभाग के अनुसार): ग्राम सचिवालय (पंचायत सहायक), नज़दीकी CSC केंद्र या नगर निकाय कार्यालय जाएं — वहां का अधिकारी/ऑपरेटर आपका फॉर्म भरकर, सत्यापित करके पोर्टल पर अपलोड करेगा। आवेदन 100% निःशुल्क है — किसी को भी कोई शुल्क न दें।",
      "कभी भी अपने आवेदन की स्थिति देखने के लिए https://cmkamal.up.gov.in/Status.aspx खोलें और आवेदन संख्या, मोबाइल नंबर व कैप्चा कोड भरकर सर्च/खोजें बटन दबाएं।",
    ],
    importantInfo: [
      { labelEn: "Full Scheme Name", labelHi: "योजना का पूरा नाम", value: "मुख्यमंत्री कर्मशील आत्मनिर्भर महिला लाभ योजना (CM-KAMAL)" },
      { labelEn: "Registration Start (Portal Notice)", labelHi: "पंजीकरण शुरू तिथि (पोर्टल सूचना)", value: "15 दिसंबर 2026, पूर्वाह्न 11:30 बजे" },
      { labelEn: "Application Fee (UP Info Dept, 19 Dec 2026)", labelHi: "आवेदन शुल्क (UP सूचना विभाग, 19 दिसंबर)", value: "₹0 — पूरी तरह निःशुल्क (कोई पैसा किसी को न दें)" },
      { labelEn: "Financial Assistance (PM on PIB, 22 Dec 2026)", labelHi: "आर्थिक सहायता (PM मोदी, PIB)", value: "कुल ₹20,000 — दो किस्तों में ₹10,000 + ₹10,000 (DBT द्वारा बैंक खाते में)" },
      { labelEn: "First Instalment Release", labelHi: "पहली किस्त की रिलीज़", value: "22 दिसंबर 2026 — PM मोदी ने वाराणसी में पहली ₹10,000 किस्त जारी की (पहले चरण में 1 करोड़ महिलाओं को — UP सूचना विभाग)" },
      { labelEn: "Second Instalment & Training", labelHi: "दूसरी किस्त और प्रशिक्षण", value: "निःशुल्क कौशल/उद्यमिता प्रशिक्षण के दौरान/पूरा होने पर दूसरी ₹10,000 किस्त बैंक खाते में (UP सूचना विभाग)" },
      { labelEn: "Loans for Enterprise", labelHi: "उद्यम के लिए ऋण", value: "ब्याजमुक्त और गारंटीमुक्त (बिना गिरवी / collateral-free) बैंक ऋण की व्यवस्था" },
      { labelEn: "Target Beneficiaries", labelHi: "लक्षित लाभार्थी", value: "लगभग 3 करोड़ महिलाएं (PM मोदी के अनुसार, PIB 22 दिसंबर 2026)" },
      { labelEn: "Last Date", labelHi: "आवेदन की अंतिम तिथि", value: "पोर्टल पर अभी कोई अंतिम तिथि घोषित नहीं — जल्द से जल्द आधिकारिक पोर्टल पर आवेदन करें" },
      { labelEn: "Status Check", labelHi: "आवेदन की स्थिति जांच", value: "cmkamal.up.gov.in/Status.aspx पर आवेदन संख्या + मोबाइल नंबर + कैप्चा से" },
    ],
    sourceUrl: "https://cmkamal.up.gov.in/",
    applyUrl: "https://cmkamal.up.gov.in/Apply/Aavedan.aspx",
    publishedAt: "2026-12-15",
    resourceLinks: [
      { labelEn: "Check Application Status (आवेदन की स्थिति)", labelHi: "आवेदन की स्थिति जांचें (Status Check)", url: "https://cmkamal.up.gov.in/Status.aspx" },
      { labelEn: "Assisted Application (किसी अन्य की सहायता से फॉर्म)", labelHi: "किसी अन्य की सहायता से फॉर्म भरें (Assisted Apply)", url: "https://cmkamal.up.gov.in/Apply/Aavedan.aspx?mode=anya" },
      { labelEn: "PIB Official Release (Hindi): PM launches CM Kamal Yojana — 22 Dec 2026", labelHi: "PIB आधिकारिक विज्ञप्ति (हिन्दी): PM द्वारा CM कमल योजना शुभारंभ — 22 दिसंबर 2026", url: "https://www.pib.gov.in/PressReleseDetailm.aspx?PRID=2353466&lang=2&reg=48" },
      { labelEn: "UP Info Dept CM Press Release PDF (Portal launch & benefits — 14 Dec 2026)", labelHi: "UP सूचना विभाग प्रेस विज्ञप्ति PDF (पोर्टल शुभारंभ व लाभ — 14 दिसंबर 2026)", url: "https://information.up.gov.in/admin/UploadDocument/CmPress/compressed_5041f63c-0dc4-4345-b7e9-5333b62cec43.pdf" },
      { labelEn: "UP Info Dept CM Press Release PDF (Free application ₹0 fee & registrations — 19 Dec 2026)", labelHi: "UP सूचना विभाग प्रेस विज्ञप्ति PDF (आवेदन निःशुल्क व पंजीकरण — 19 दिसंबर 2026)", url: "https://information.up.gov.in/admin/UploadDocument/CmPress/compressed_f2443c20-4edc-426b-a871-87a6a03b0b30.pdf" },
      { labelEn: "UP Info Dept CM Press Release PDF (Varanasi first instalment — 22 Dec 2026)", labelHi: "UP सूचना विभाग प्रेस विज्ञप्ति PDF (वाराणसी पहली किस्त वितरण — 22 दिसंबर 2026)", url: "https://information.up.gov.in/admin/UploadDocument/CmPress/compressed_17dcd60a-5e35-4dc0-8dee-204fc2e28e4e.pdf" },
    ],
    tags: ["cm kamal yojana", "kamal yojana", "सीएम कमल योजना", "कमल योजना", "cm kamal", "मुख्यमंत्री कर्मशील आत्मनिर्भर महिला लाभ योजना", "महिला योजना", "उत्तर प्रदेश योजना", "up mahila yojana", "₹20000 yojana", "self employment women"],
  }),
  guide({
    slug: "ayushman-card-drive-vay-vandana-50-crore",
    category: "schemes",
    organization: "National Health Authority (NHA) — Ministry of Health & Family Welfare",
    sourceName: "PIB / National Health Authority (Official)",
    titleEn: "Ayushman Card Latest Drive 2026: 50 Crore Cards Milestone, Ayushman Vay Vandana (70+) & How to Create Card",
    titleHi: "आयुष्मान कार्ड बनवाने की सरकारी मुहिम 2026 — 50 करोड़ कार्ड उपलब्धि, 70+ Vay Vandana योजना और कार्ड बनाने का तरीका",
    summaryEn:
      "The government is running an active campaign (IEC outreach + Ayushman App and portal self-registration) to get every eligible family and all senior citizens aged 70+ enrolled for an Ayushman Card. AB PM-JAY recently crossed 50 crore Ayushman cards, offers ₹5 lakh per family per year cashless treatment, and gives 70+ seniors dedicated Vay Vandana cards or an additional ₹5 lakh family top-up cover.",
    summaryHi:
      "सरकार हर पात्र परिवार और 70 वर्ष से अधिक उम्र के सभी वरिष्ठ नागरिकों को आयुष्मान कार्ड दिलवाने के लिए सघन जन-संपर्क और पंजीकरण मुहिम चला रही है। AB PM-JAY के तहत हाल ही में 50 करोड़ से अधिक आयुष्मान कार्ड बनाने की उपलब्धि हासिल हुई है। इसमें प्रति परिवार प्रति वर्ष ₹5 लाख तक का कैशलेस इलाज मिलता है और 70+ वरिष्ठ नागरिकों को Ayushman Vay Vandana के तहत अलग कार्ड या अतिरिक्त ₹5 लाख तक के टॉप-अप कवर की सुविधा दी जा रही है।",
    bodyEn: [
      "Why the government is pushing Ayushman Card creation now: Under the National Health Authority's nationwide awareness and enrolment campaign, frontline health workers (ASHA, ANM, Anganwadi workers) along with Pradhan Mantri Arogya Mitras at empanelled hospitals help families check eligibility and create cards. PIB (29 December 2026) states that a comprehensive IEC (Information, Education and Communication) and outreach strategy is being implemented across States and UTs — including newspaper campaigns, community radio and TV/radio advertisements, street plays (nukkad natak), mass messaging, social media campaigns and direct community mobilisation by ASHA/ANM/Anganwadi workers — specifically to improve awareness and card saturation among eligible beneficiaries and 70+ senior citizens.",
      "Milestone verified by PIB (6 December 2026): Under Ayushman Bharat Pradhan Mantri Jan Arogya Yojana (AB PM-JAY), more than 50 crore Ayushman Cards have been created so far (PIB Hindi release PRID 2346196 and English PRID 2346163). AB PM-JAY provides health assurance cover of ₹5 lakh per family per year for secondary and tertiary hospitalisation to around 12 crore families — the bottom 40% of India's population (PIB MoHFW release of 22 December 2026, PRID 2353019). PIB also notes that over 1,900 treatment packages across 27 medical specialties are covered and pre-hospitalisation (up to 3 days) and post-hospitalisation (up to 15 days) expenses for listed packages are included under scheme rules.",
      "Ayushman Vay Vandana (AB PM-JAY 70+): Launched in October 2024, this component extends coverage to all senior citizens aged 70 years and above irrespective of socio-economic status. Those who belong to an existing AB-PMJAY family receive an additional shared top-up cover of up to ₹5 lakh per year on top of the family's existing ₹5 lakh cover. Importantly, PIB (29 December 2026, PRID 2356477) clarifies that even if other family members use up the base family wallet, the 70+ senior citizens' top-up cover remains available for their treatment. Seniors aged 70+ who are not already covered under PM-JAY get a separate Ayushman Vay Vandana card and can access cashless treatment at any empanelled hospital across India (portability).",
      "Official numbers as of 30 November 2026 (PIB 22 Dec & 29 Dec 2026): Around 1.41 crore Ayushman Vay Vandana cards have been created so far; hospital admissions authorised for beneficiaries aged 70+ stood at 25.61 lakh, amounting to ₹5,881.43 crore. Under overall AB PM-JAY, 14.11 crore hospital admissions worth ₹2.19 lakh crore have been authorised cumulatively as of 30 November 2026. PIB (22 December 2026) also cites National Health Accounts Estimates showing out-of-pocket expenditure (OOPE) as a share of total health expenditure declining from 62.6% in 2014–15 to 42.7% in 2023–24.",
      "Official ways to create your Ayushman Card (no agent needed): PIB confirms that beneficiaries can self-verify and generate their Ayushman Card using the official Ayushman App on their smartphone or through the official Beneficiary Web Portal at https://beneficiary.nha.gov.in/ (verified working official NHA portal). Both the portal and the app have a dedicated workflow to create Vay Vandana cards for eligible 70+ citizens. You can also visit your nearest empanelled hospital, Ayushman Arogya Mandir (Ayushman Bharat Health and Wellness Centre) or CSC/PMAM centre where authorised operators/CSEs help with eKYC and card generation — confirm any official fee rules on the portal (online self-card generation on the beneficiary portal/app does not require paying middlemen).",
      "Official support tools from NHA (verified on PIB PRID 2353019): Toll-free helpline number 14555 for queries and support, the Ayushman Sarathi WhatsApp chatbot, the Ayushman App, and Pradhan Mantri Arogya Mitras (PMAM) stationed at empanelled hospitals to assist beneficiaries during hospitalisation and pre-authorisation. NHA also runs a National Anti-Fraud Unit (NAFU) for strict monitoring against fraud — beneficiaries should never share OTPs with unauthorised callers claiming to 'activate' or 'update' Ayushman cards for a fee.",
    ],
    bodyHi: [
      "सरकार अभी आयुष्मान कार्ड बनवाने की मुहिम पर जोर क्यों दे रही है? राष्ट्रीय स्वास्थ्य प्राधिकरण (NHA) राज्यों और केंद्र शासित प्रदेशों के साथ मिलकर पात्र परिवारों और वरिष्ठ नागरिकों के पंजीकरण में तेजी ला रही है। PIB (29 दिसंबर 2026 की विज्ञप्ति PRID 2356477) के अनुसार सरकार द्वारा एक व्यापक जानकारी-शिक्षा और जनसंपर्क (IEC) रणनीति अपनाई जा रही है — समाचार पत्रों में अभियान, सामुदायिक रेडियो, टीवी और रेडियो विज्ञापन, सड़क नाटक (नुक्कड़ नाटक), जनसंदेश (mass messaging), सोशल मीडिया अभियान तथा ASHA, ANM और आंगनवाड़ी कार्यकर्ताओं द्वारा सीधे समुदाय तक पहुंच। इसका उद्देश्य है कि जो लोग अभी तक कार्ड नहीं बनवा पाए हैं, उन तक भी योजना पहुंचे।",
      "50 करोड़ कार्ड की उपलब्धि (PIB, 6 दिसंबर 2026): PIB की आधिकारिक विज्ञप्ति के अनुसार आयुष्मान भारत प्रधानमंत्री जन आरोग्य योजना (AB PM-JAY) के तहत अब तक 50 करोड़ से अधिक आयुष्मान कार्ड बनाए जा चुके हैं (PIB हिन्दी PRID 2346196, English PRID 2346163)। AB PM-JAY देश की निचली 40% आबादी (लगभग 12 करोड़ परिवारों) को गंभीर और तृतीयक (secondary & tertiary) अस्पताल उपचार के लिए प्रति वर्ष प्रति परिवार ₹5 लाख तक का कैशलेस स्वास्थ्य बीमा कवर प्रदान करता है (PIB 22 दिसंबर 2026, PRID 2353019)। PIB के अनुसार इसमें 27 चिकित्सा विशेषज्ञताओं की 1,900 से अधिक उपचार पैकेज शामिल हैं, और सूचीबद्ध पैकेजों के लिए भर्ती से पहले के 3 दिन और भर्ती के बाद के 15 दिन के खर्च का कवर भी नियमों के अनुसार दिया जाता है।",
      "Ayushman Vay Vandana योजना (70+ वरिष्ठ नागरिकों के लिए): अक्टूबर 2024 में शुरू की गई इस योजना के तहत आय या आर्थिक स्थिति की परवाह किए बिना 70 वर्ष और उससे अधिक उम्र के सभी वरिष्ठ नागरिक पात्र हैं। यदि वरिष्ठ नागरिक पहले से AB-PMJAY कवर वाले परिवार का सदस्य है, तो पारिवारिक ₹5 लाख कवर के ऊपर उसे प्रति वर्ष अतिरिक्त ₹5 लाख तक का साझा टॉप-अप कवर मिलता है। PIB (29 दिसंबर 2026) ने स्पष्ट किया है कि भले ही परिवार के अन्य सदस्य मूल पारिवारिक वॉलेट खर्च कर लें, तब भी 70+ वरिष्ठ नागरिकों के इलाज के लिए उनका टॉप-अप कवर उपलब्ध रहता है। जो 70+ वरिष्ठ नागरिक पहले से PM-JAY में शामिल नहीं हैं, उन्हें अलग Ayushman Vay Vandana कार्ड मिलता है जिसे देश के किसी भी सूचीबद्ध अस्पताल में कैशलेस इलाज के लिए इस्तेमाल किया जा सकता है।",
      "30 नवंबर 2026 तक के आधिकारिक आंकड़े (PIB, 22 और 29 दिसंबर 2026): अब तक लगभग 1.41 करोड़ Ayushman Vay Vandana कार्ड बनाए जा चुके हैं। 70 वर्ष और अधिक आयु के लाभार्थियों के लिए 25.61 लाख अस्पताल भर्ती (admissions) के लिए ₹5,881.43 करोड़ का प्राधिकरण (authorisation) दिया गया है। पूरे AB PM-JAY के तहत 30 नवंबर 2026 तक कुल 14.11 करोड़ अस्पताल भर्तियों के लिए ₹2.19 लाख करोड़ का प्राधिकरण दिया जा चुका है। PIB (22 दिसंबर 2026) के अनुसार राष्ट्रीय स्वास्थ्य लेखा अनुमान के अनुसार स्वास्थ्य पर जेब से होने वाला व्यय (Out-of-Pocket Expenditure) कुल स्वास्थ्य व्यय में 2014–15 के 62.6% से घटकर 2023–24 में 42.7% हो गया है।",
      "अपना आयुष्मान कार्ड खुद कैसे बनाएं (बिना किसी एजेंट के): PIB ने आधिकारिक रूप से बताया है कि पात्र लाभार्थी स्मार्टफोन पर आधिकारिक 'Ayushman App' से स्वयं अपनी जानकारी सत्यापित करके (self-verification) आयुष्मान कार्ड बना सकते हैं, या आधिकारिक लाभार्थी वेब पोर्टल https://beneficiary.nha.gov.in/ से बना सकते हैं। दोनों (पोर्टल और Ayushman App) पर 70+ वरिष्ठ नागरिकों के लिए Vay Vandana कार्ड बनाने की अलग व्यवस्थित प्रक्रिया (dedicated workflow) बनी हुई है। इसके अलावा नज़दीकी सूचीबद्ध अस्पताल, आयुष्मान आरोग्य मंदिर (AB-HWC), CSC केंद्र या पंजीकृत सामुदायिक सेवा केंद्र पर भी अधिकृत स्टाफ/CSE से eKYC कराकर कार्ड बनवाया जा सकता है — किसी भी बिचौलिए को अतिरिक्त पैसा न दें और शुल्क की जानकारी आधिकारिक पोर्टल पर ही देखें।",
      "आधिकारिक सहायता व सुरक्षा साधन: NHA ने PIB (PRID 2353019) में टोल-फ्री हेल्पलाइन नंबर 14555, 'Ayushman Sarathi' WhatsApp चैटबॉट, Ayushman App और सूचीबद्ध अस्पतालों में तैनात 'प्रधानमंत्री आरोग्य मित्र' (Pradhan Mantri Arogya Mitra) सहायता सेवाओं की पुष्टि की है। अस्पताल में भर्ती के समय प्राधानमंत्री आरोग्य मित्र प्री-ऑथराइजेशन और इलाज की प्रक्रिया में मदद करते हैं। NHA की National Anti-Fraud Unit (NAFU) धोखाधड़ी पर नियंत्रण रखती है — 'कार्ड एक्टिवेट करने' या 'नया कार्ड बनवाने' के नाम पर फोन करके OTP मांगने वालों को कभी OTP न दें।",
    ],
    stepsEn: [
      "Option A — Official Beneficiary Portal: Open https://beneficiary.nha.gov.in/ in your mobile or computer browser (exact domain: beneficiary.nha.gov.in).",
      "Option B — Official Ayushman App: Download/open the official 'Ayushman' mobile app published by National Health Authority (NHA) — PIB confirms eligible beneficiaries can self-verify and create their card using the Ayushman App.",
      "Login with your mobile number and OTP, then search your family using your state, ration card number, family ID or Aadhaar number (as shown on the portal/app). For 70+ senior citizens, use the dedicated Ayushman Vay Vandana card creation workflow.",
      "Complete eKYC for the beneficiary (Aadhaar OTP/biometric verification as offered) and ensure a clear photo is captured/uploaded. If a family name is missing from the SECC/PM-JAY list, check for RSBY enrolment or assisted enrolment at a registered enrolment centre.",
      "Once approved, download/print the Ayushman Card (or Vay Vandana Card) and carry it (with Aadhaar/ID) whenever visiting any empanelled government or private hospital in India — treatment is cashless.",
      "Need help? Call the official toll-free helpline 14555, use the Ayushman Sarathi WhatsApp chatbot, or ask a Pradhan Mantri Arogya Mitra at any empanelled hospital. Never share your OTP with unknown callers asking for money.",
    ],
    stepsHi: [
      "विकल्प 1 — आधिकारिक लाभार्थी पोर्टल: अपने मोबाइल या कंप्यूटर ब्राउज़र में https://beneficiary.nha.gov.in/ खोलें (सही डोमेन: beneficiary.nha.gov.in — ध्यान रहे, pmjay.gov.in अब प्रमुख लाभार्थी पोर्टल नहीं है)।",
      "विकल्प 2 — आधिकारिक Ayushman App: अपने फोन पर राष्ट्रीय स्वास्थ्य प्राधिकरण (NHA) द्वारा प्रकाशित आधिकारिक 'Ayushman' ऐप खोलें — PIB के अनुसार पात्र लाभार्थी Ayushman App से स्वयं पात्रता सत्यापित करके अपना कार्ड बना सकते हैं।",
      "अपने मोबाइल नंबर और OTP से लॉगिन करें, फिर राज्य, राशन कार्ड नंबर, फैमिली ID या आधार नंबर की मदद से अपना परिवार खोजें। 70+ वरिष्ठ नागरिकों के लिए Ayushman Vay Vandana कार्ड बनाने की दिए गए अलग वर्कफ़्लो (विकल्प) का चयन करें।",
      "लाभार्थी का eKYC पूरा करें (पोर्टल/ऐप पर उपलब्ध Aadhaar OTP या बायोमेट्रिक विकल्प से) और स्पष्ट फोटो अपलोड करें। यदि SECC/PM-JAY सूची में परिवार का नाम नहीं मिले और वरिष्ठ नागरिक 70+ है तो Vay Vandana पंजीकरण का विकल्प चुनें।",
      "स्वीकृति के बाद Ayushman Card (या Vay Vandana Card) डाउनलोड और प्रिंट कर लें। भारत के किसी भी सूचीबद्ध (empanelled) सरकारी या निजी अस्पताल में कैशलेस इलाज के लिए इसे आधार/पहचान प्रमाण के साथ साथ रखें।",
      "सहायता चाहिए तो? आधिकारिक टोल-फ्री हेल्पलाइन 14555 पर कॉल करें, 'Ayushman Sarathi' WhatsApp चैटबॉट का उपयोग करें, या किसी भी सूचीबद्ध अस्पताल में तैनात प्रधानमंत्री आरोग्य मित्र से मदद लें। अनजान कॉलर को OTP कभी न दें।",
    ],
    importantInfo: [
      { labelEn: "Recent National Milestone", labelHi: "नवीनतम राष्ट्रीय उपलब्धि", value: "50 करोड़ से अधिक Ayushman Cards बनाए गए (PIB, 6 दिसंबर 2026)" },
      { labelEn: "Base Coverage (AB PM-JAY)", labelHi: "मूल स्वास्थ्य कवर (AB PM-JAY)", value: "₹5 लाख प्रति परिवार प्रति वर्ष — कैशलेस इलाज (लगभग 12 करोड़ परिवार)" },
      { labelEn: "70+ Ayushman Vay Vandana Benefit", labelHi: "70+ Vay Vandana लाभ", value: "अलग कार्ड (नए 70+ पात्रों को) या अतिरिक्त ₹5 लाख टॉप-अप कवर (पहले से PM-JAY परिवार में)" },
      { labelEn: "Vay Vandana Cards Created (as of 30 Nov 2026)", labelHi: "Vay Vandana कार्ड संख्या (30 नवंबर 2026 तक)", value: "लगभग 1.41 करोड़ कार्ड; 70+ लाभार्थियों की 25.61 लाख भर्ती के लिए ₹5,881.43 करोड़ प्राधिकृत" },
      { labelEn: "Where to Apply (Official)", labelHi: "कार्ड बनवाने के आधिकारिक स्थान", value: "beneficiary.nha.gov.in और Ayushman App (स्वयं पंजीकरण) / सूचीबद्ध अस्पताल, आयुष्मान आरोग्य मंदिर, CSC" },
      { labelEn: "Official Toll-Free Helpline", labelHi: "आधिकारिक टोल-फ्री हेल्पलाइन", value: "14555" },
      { labelEn: "Out-of-Pocket Expenditure (OOPE) Impact", labelHi: "जेब से व्यय (OOPE) में कमी", value: "कुल स्वास्थ्य व्यय में हिस्सा 62.6% (2014–15) से घटकर 42.7% (2023–24) (PIB)" },
    ],
    sourceUrl: "https://beneficiary.nha.gov.in/",
    applyUrl: "https://beneficiary.nha.gov.in/",
    publishedAt: "2026-12-29",
    resourceLinks: [
      { labelEn: "PIB (Hindi): Ayushman Vay Vandana Update — 29 Dec 2026 (PRID 2356477)", labelHi: "PIB (हिन्दी): Ayushman Vay Vandana अपडेट — 29 दिसंबर 2026", url: "https://www.pib.gov.in/PressReleseDetailm.aspx?PRID=2356477&lang=2&reg=48" },
      { labelEn: "PIB (Hindi): 50 Crore Ayushman Cards Milestone — 6 Dec 2026 (PRID 2346196)", labelHi: "PIB (हिन्दी): 50 करोड़ आयुष्मान कार्ड उपलब्धि — 6 दिसंबर 2026", url: "https://www.pib.gov.in/PressReleseDetailm.aspx?PRID=2346196&lang=2&reg=48" },
      { labelEn: "PIB (Hindi): AB-PMJAY Packages, Pre/Post Hospitalisation & PM Speech Coverage — 22 Dec 2026 (PRID 2353363)", labelHi: "PIB (हिन्दी): AB-PMJAY पैकेज, उपचार कवर और PM संबोधन — 22 दिसंबर 2026", url: "https://www.pib.gov.in/PressReleseDetailm.aspx?PRID=2353363&lang=2&reg=48" },
      { labelEn: "PIB (English): AB PM-JAY Coverage, 12 Crore Families & Helpline 14555 — 22 Dec 2026 (PRID 2353019)", labelHi: "PIB (English): AB PM-JAY कवरेज, 12 करोड़ परिवार व हेल्पलाइन 14555 — 22 दिसंबर 2026", url: "https://www.pib.gov.in/PressReleseDetailm.aspx?PRID=2353019&lang=1&reg=3" },
      { labelEn: "PIB (Hindi): Out-of-Pocket Expenditure Decline Data — 22 Dec 2026 (PRID 2353327)", labelHi: "PIB (हिन्दी): जेब से स्वास्थ्य व्यय घटने के आंकड़े — 22 दिसंबर 2026", url: "https://www.pib.gov.in/PressReleseDetailm.aspx?PRID=2353327&lang=2&reg=48" },
    ],
    tags: ["ayushman card", "ayushman card download", "ayushman card apply", "ayushman card kaise banaye", "आयुष्मान कार्ड", "आयुष्मान कार्ड कैसे बनवाएं", "vay vandana", "vay vandana yojana", "70+ health card", "pmjay", "pm jay", "50 crore ayushman cards", "आयुष्मान भारत"],
  }),
  guide({
    slug: "pm-kisan-samman-nidhi-guide",
    category: "schemes",
    organization: "Ministry of Agriculture & Farmers Welfare",
    sourceName: "PM-KISAN Official Portal (pmkisan.gov.in)",
    titleEn: "PM-KISAN (Pradhan Mantri Kisan Samman Nidhi) — Status, eKYC & Registration",
    titleHi: "PM-KISAN (प्रधानमंत्री किसान सम्मान निधि) — स्टेटस, eKYC और पंजीकरण",
    summaryEn:
      "PM-KISAN provides income support of ₹6,000 per year in three equal installments of ₹2,000 directly into the bank accounts of eligible farmer families via DBT.",
    summaryHi:
      "PM-KISAN योजना के तहत पात्र किसान परिवारों के बैंक खाते में DBT के माध्यम से सीधे ₹6,000 प्रति वर्ष तीन समान किश्तों (₹2,000 प्रति किश्त) में आर्थिक सहायता दी जाती है।",
    bodyEn: [
      "Pradhan Mantri Kisan Samman Nidhi (PM-KISAN) is a central sector scheme that transfers income support directly to the bank accounts of eligible landholding farmer families through Direct Benefit Transfer (DBT).",
      "Beneficiaries can check their installment payment status, beneficiary list, farmer registration details and eKYC status on the official PM-KISAN portal. eKYC is mandatory for receiving benefits under PM-KISAN.",
      "New farmers can submit registration details online on the official portal or through Common Service Centres (CSC) / local agriculture offices. Always verify land records and Aadhaar-bank seeding before applying.",
    ],
    bodyHi: [
      "प्रधानमंत्री किसान सम्मान निधि (PM-KISAN) एक केंद्रीय क्षेत्र की योजना है, जिसके तहत पात्र भूमिधारक किसान परिवारों को डायरेक्ट बेनिफिट ट्रांसफर (DBT) के माध्यम से सीधे उनके बैंक खाते में आर्थिक सहायता भेजी जाती है।",
      "लाभार्थी आधिकारिक PM-KISAN पोर्टल पर किश्त भुगतान की स्थिति (Beneficiary Status), लाभार्थी सूची और eKYC स्थिति देख सकते हैं। योजना का लाभ पाने के लिए eKYC करना आवश्यक है।",
      "नए किसान आधिकारिक पोर्टल या नजदीकी सामान्य सेवा केंद्र (CSC) / कृषि विभाग के माध्यम से पंजीकरण कर सकते हैं। आवेदन से पहले भूमि रिकॉर्ड और Aadhaar-बैंक लिंक की जांच अवश्य करें।",
    ],
    stepsEn: [
      "Open the official PM-KISAN website (pmkisan.gov.in) using the link below.",
      "To check payment, go to Farmers Corner → Beneficiary Status and enter your Aadhaar / PM-Kisan ID / bank account number with OTP.",
      "To complete eKYC, use Farmers Corner → eKYC (OTP-based or biometric via CSC).",
      "For new registration, use Farmers Corner → New Farmer Registration and follow portal instructions.",
    ],
    stepsHi: [
      "नीचे दिए गए लिंक से आधिकारिक PM-KISAN वेबसाइट (pmkisan.gov.in) खोलें।",
      "किश्त स्टेटस देखने के लिए Farmers Corner → Beneficiary Status पर जाएं और Aadhaar / PM-Kisan ID / बैंक खाता नंबर डालकर OTP से जांच करें।",
      "eKYC करने के लिए Farmers Corner → eKYC (OTP या CSC पर बायोमेट्रिक) का विकल्प चुनें।",
      "नया पंजीकरण करने के लिए Farmers Corner → New Farmer Registration में जाएं।",
    ],
    importantInfo: [
      { labelEn: "Financial Benefit", labelHi: "आर्थिक सहायता", value: "₹6,000 per year (3 installments of ₹2,000 via DBT)" },
      { labelEn: "Transfer Mode", labelHi: "भुगतान का माध्यम", value: "Direct Benefit Transfer (DBT) to bank account" },
      { labelEn: "Mandatory Verification", labelHi: "आवश्यक सत्यापन", value: "eKYC is required to continue receiving installments" },
    ],
    sourceUrl: "https://pmkisan.gov.in/",
    tags: ["pm kisan", "pmkisan", "kisan samman nidhi", "farmer", "किसान", "योजना", "kishan"],
  }),
  guide({
    slug: "ayushman-bharat-pmjay-card-guide",
    category: "schemes",
    organization: "National Health Authority (NHA)",
    sourceName: "PM-JAY Official Beneficiary Portal (nha.gov.in)",
    titleEn: "Ayushman Bharat PM-JAY — Eligibility Check & Ayushman Card Download",
    titleHi: "आयुष्मान भारत PM-JAY — पात्रता जांच और आयुष्मान कार्ड डाउनलोड",
    summaryEn:
      "Ayushman Bharat Pradhan Mantri Jan Arogya Yojana (PM-JAY) provides cashless health coverage of up to ₹5 lakh per family per year for secondary and tertiary hospitalisation at empanelled hospitals.",
    summaryHi:
      "आयुष्मान भारत प्रधानमंत्री जन आरोग्य योजना (PM-JAY) के तहत पात्र परिवारों को सूचीबद्ध अस्पतालों में प्रति वर्ष प्रति परिवार ₹5 लाख तक के कैशलेस इलाज की सुविधा मिलती है।",
    bodyEn: [
      "Ayushman Bharat PM-JAY is a flagship public health assurance scheme of the Government of India, implemented by the National Health Authority (NHA).",
      "Eligible beneficiaries can check their name on the beneficiary list using mobile number / ration card / family ID details and generate or download their Ayushman Card (PM-JAY e-card) through the official beneficiary portal.",
      "Treatment under PM-JAY is cashless at empanelled public and private hospitals. Always verify hospital empanelment on the official portal before visiting.",
    ],
    bodyHi: [
      "आयुष्मान भारत प्रधानमंत्री जन आरोग्य योजना (PM-JAY) भारत सरकार की एक प्रमुख सार्वजनिक स्वास्थ्य बीमा योजना है, जिसे राष्ट्रीय स्वास्थ्य प्राधिकरण (NHA) चलाता है।",
      "पात्र लाभार्थी मोबाइल नंबर / राशन कार्ड / परिवार पहचान संख्या की मदद से आधिकारिक लाभार्थी पोर्टल पर अपना नाम लाभार्थी सूची में जांच सकते हैं और आयुष्मान कार्ड (PM-JAY e-card) डाउनलोड कर सकते हैं।",
      "PM-JAY के तहत सूचीबद्ध सरकारी और निजी अस्पतालों में इलाज कैशलेस होता है। अस्पताल जाने से पहले आधिकारिक पोर्टल पर अस्पताल की सूची (Empanelled Hospitals) जरूर देखें।",
    ],
    stepsEn: [
      "Visit the official PM-JAY beneficiary portal (beneficiary.nha.gov.in).",
      "Login with your mobile number via OTP and search your family details by state / ration card / family ID.",
      "Complete eKYC (if not already done) to verify beneficiary details.",
      "Download or print your Ayushman Card once approved.",
    ],
    stepsHi: [
      "आधिकारिक PM-JAY लाभार्थी पोर्टल (beneficiary.nha.gov.in) खोलें या मोबाइल पर आधिकारिक 'Ayushman' App खोलें (PIB 29 दिसंबर 2026 के अनुसार पात्र लाभार्थी Ayushman App से भी स्वयं पंजीकरण और कार्ड बना सकते हैं)।",
      "मोबाइल नंबर और OTP से लॉगिन करें, फिर राज्य / राशन कार्ड / फैमिली ID से परिवार की जानकारी खोजें। 70+ वरिष्ठ नागरिकों के लिए पोर्टल और Ayushman App दोनों में Vay Vandana के लिए अलग वर्कफ़्लो (कार्ड बनाने की प्रक्रिया) उपलब्ध है।",
      "लाभार्थी का eKYC पूरा करें और पात्र सदस्यों के कार्ड बनवाएं — अगर लाभार्थी सूची में नाम नहीं मिले तो नज़दीकी पात्र CSE/Ayushman Mitra केंद्र या सूचीबद्ध अस्पताल के Pradhan Mantri Arogya Mitra से जांच कराएं।",
      "स्वीकृति के बाद अपना Ayushman Card डाउनलोड/प्रिंट करें। देश भर के किसी भी सूचीबद्ध (empanelled) सरकारी या निजी अस्पताल में कैशलेस इलाज के लिए कार्ड और पहचान प्रमाण ले जाएं। सहायता के लिए टोल-फ्री हेल्पलाइन 14555 डायल करें।",
    ],
    importantInfo: [
      { labelEn: "Health Coverage", labelHi: "स्वास्थ्य कवरेज", value: "Up to ₹5 lakh per family per year (cashless, secondary & tertiary care)" },
      { labelEn: "Latest Milestone (6 Dec 2026, PIB)", labelHi: "नवीनतम उपलब्धि (6 दिसंबर 2026, PIB)", value: "50 करोड़ से अधिक Ayushman Cards बनाए गए (50+ crore cards)" },
      { labelEn: "For Senior Citizens (70+)", labelHi: "70+ वरिष्ठ नागरिकों के लिए", value: "Ayushman Vay Vandana — अतिरिक्त ₹5 लाख तक टॉप-अप कवर / अलग कार्ड" },
      { labelEn: "Official Helpline (as published by PIB)", labelHi: "आधिकारिक टोल-फ्री हेल्पलाइन (PIB)", value: "14555" },
      { labelEn: "Beneficiary Portal & App", labelHi: "लाभार्थी पोर्टल और ऐप", value: "beneficiary.nha.gov.in और Ayushman App" },
    ],
    sourceUrl: "https://beneficiary.nha.gov.in/",
    resourceLinks: [
      { labelEn: "PIB Release (Hindi): 50 Crore Ayushman Cards Milestone — 6 Dec 2026", labelHi: "PIB विज्ञप्ति (हिन्दी): 50 करोड़ आयुष्मान कार्ड — 6 दिसंबर 2026", url: "https://www.pib.gov.in/PressReleseDetailm.aspx?PRID=2346196&lang=2&reg=48" },
      { labelEn: "PIB Release (Hindi): Ayushman Vay Vandana Update — 29 Dec 2026", labelHi: "PIB विज्ञप्ति (हिन्दी): Ayushman Vay Vandana जानकारी — 29 दिसंबर 2026", url: "https://www.pib.gov.in/PressReleseDetailm.aspx?PRID=2356477&lang=2&reg=48" },
    ],
    tags: ["ayushman", "pmjay", "ayushman bharat", "health card", "आयुष्मान", "स्वास्थ्य", "vay vandana"],
  }),
  guide({
    slug: "pm-awas-yojana-urban-guide",
    category: "schemes",
    organization: "Ministry of Housing & Urban Affairs",
    sourceName: "PMAY Urban Official Portal (pmaymis.gov.in)",
    titleEn: "Pradhan Mantri Awas Yojana (Urban) — Housing for All Official Portal",
    titleHi: "प्रधानमंत्री आवास योजना (शहरी) — घर और सहायता की आधिकारिक जानकारी",
    summaryEn:
      "PMAY (Urban) aims to provide affordable housing to eligible urban households through assistance for house construction, enhancement, and interest subsidy on home loans.",
    summaryHi:
      "प्रधानमंत्री आवास योजना (शहरी) का उद्देश्य पात्र शहरी परिवारों को किफायती आवास, घर निर्माण/सुधार सहायता और होम लोन पर ब्याज सब्सिडी के माध्यम से आवास उपलब्ध कराना है।",
    bodyEn: [
      "Pradhan Mantri Awas Yojana – Urban (PMAY-U) is implemented by the Ministry of Housing and Urban Affairs (MoHUA) through State/UT governments and Urban Local Bodies (ULBs).",
      "Beneficiary assistance includes interest subsidies for economically weaker / low and middle-income categories as notified by the government, and financial assistance for construction or enhancement of pucca houses.",
      "Applicants can apply through their State/ULB portals or Common Service Centres, and track their application status online using the Assessment ID provided on the official portal.",
    ],
    bodyHi: [
      "प्रधानमंत्री आवास योजना – शहरी (PMAY-U) को आवासन और शहरी मामलों के मंत्रालय (MoHUA) राज्य/केंद्र शासित प्रदेश सरकारों और शहरी स्थानीय निकायों (ULB) के माध्यम से लागू करता है।",
      "इस योजना में सरकार द्वारा निर्धारित आर्थिक वर्गों के लिए होम लोन पर ब्याज सब्सिडी तथा पक्का मकान निर्माण या सुधार के लिए वित्तीय सहायता प्रदान की जाती है।",
      "आवेदक अपने राज्य/नगर निगम पोर्टल या सामान्य सेवा केंद्र (CSC) के माध्यम से आवेदन कर सकते हैं और मिले Assessment ID से आधिकारिक पोर्टल पर आवेदन की स्थिति ट्रैक कर सकते हैं।",
    ],
    stepsEn: [
      "Open the official PMAY-Urban portal (pmaymis.gov.in).",
      "Use 'Track Your Assessment Status' on the homepage to check an existing application.",
      "For new applications, check 'Citizen Assessment' / State-specific instructions and beneficiary eligibility rules.",
      "Keep Aadhaar, income proof, ration card (if applicable) and bank details ready as required by your ULB.",
    ],
    stepsHi: [
      "आधिकारिक PMAY-Urban पोर्टल (pmaymis.gov.in) खोलें।",
      "मौजूदा आवेदन देखने के लिए होमपेज पर 'Track Your Assessment Status' विकल्प का उपयोग करें।",
      "नए आवेदन के लिए 'Citizen Assessment' और अपने शहर/राज्य के नियम देखें।",
      "Aadhaar, आय प्रमाण पत्र, राशन कार्ड (यदि लागू हो) और बैंक विवरण तैयार रखें।",
    ],
    importantInfo: [
      { labelEn: "Target Group", labelHi: "लक्षित वर्ग", value: "Eligible urban households (EWS / LIG / MIG as notified)" },
      { labelEn: "Implementation", labelHi: "क्रियान्वयन", value: "MoHUA with States/ULBs" },
      { labelEn: "Official Tracking", labelHi: "आधिकारिक ट्रैकिंग", value: "Online Assessment ID tracking on portal" },
    ],
    sourceUrl: "https://pmaymis.gov.in/",
    tags: ["awas", "pmay", "housing", "ghar", "आवास", "योजना"],
  }),
  guide({
    slug: "pm-ujjwala-yojana-guide",
    category: "schemes",
    organization: "Ministry of Petroleum & Natural Gas",
    sourceName: "PM Ujjwala Yojana Official Portal (pmuy.gov.in)",
    titleEn: "PM Ujjwala Yojana (PMUY) — Free LPG Connection for Eligible Women",
    titleHi: "प्रधानमंत्री उज्ज्वला योजना (PMUY) — महिलाओं के लिए निःशुल्क LPG कनेक्शन",
    summaryEn:
      "Pradhan Mantri Ujjwala Yojana aims to provide deposit-free LPG connections to adult women from poor households across India, promoting clean cooking fuel.",
    summaryHi:
      "प्रधानमंत्री उज्ज्वला योजना का उद्देश्य देश के गरीब परिवारों की वयस्क महिलाओं को जमा रहित (डिपॉजिट-फ्री) LPG कनेक्शन देकर स्वच्छ खाना पकाने के ईंधन की सुविधा देना है।",
    bodyEn: [
      "Pradhan Mantri Ujjwala Yojana (PMUY) is implemented by the Ministry of Petroleum and Natural Gas through Oil Marketing Companies (IndianOil, Bharat Gas and HP Gas).",
      "Under the scheme, deposit-free LPG connections with a financial support component as per government rules are provided to eligible adult women belonging to poor households who do not already have an LPG connection in their household name.",
      "Applications are accepted offline at authorised LPG distributors and online through the official PMUY / oil company portals.",
    ],
    bodyHi: [
      "प्रधानमंत्री उज्ज्वला योजना (PMUY) पेट्रोलियम और प्राकृतिक गैस मंत्रालय द्वारा तेल विपणन कंपनियों (IndianOil, Bharat Gas और HP Gas) के माध्यम से चलाई जाती है।",
      "इस योजना के तहत गरीब परिवारों की उन वयस्क महिलाओं को जमा रहित LPG कनेक्शन दिए जाते हैं जिनके परिवार में पहले से उनके नाम से LPG कनेक्शन नहीं है।",
      "आवेदन अधिकृत LPG वितरकों के पास ऑफलाइन और आधिकारिक पोर्टल के माध्यम से ऑनलाइन किए जा सकते हैं।",
    ],
    stepsEn: [
      "Open the official PMUY website (pmuy.gov.in) to read current scheme guidelines.",
      "Download the application form for your LPG provider or visit your nearest authorised LPG distributor.",
      "Submit the filled form with KYC documents (Aadhaar, ration card / address proof, bank details) as instructed.",
      "Check connection release status through your oil company's official customer portal.",
    ],
    stepsHi: [
      "वर्तमान दिशानिर्देश पढ़ने के लिए आधिकारिक PMUY वेबसाइट (pmuy.gov.in) खोलें।",
      "अपने LPG प्रदाता का आवेदन फॉर्म डाउनलोड करें या नजदीकी अधिकृत LPG वितरक के पास जाएं।",
      "निर्देशानुसार आवश्यक दस्तावेजों (Aadhaar, पता प्रमाण, बैंक विवरण) के साथ फॉर्म जमा करें।",
      "कनेक्शन जारी होने की जानकारी तेल कंपनी के आधिकारिक ग्राहक पोर्टल से देखें।",
    ],
    importantInfo: [
      { labelEn: "Primary Beneficiary", labelHi: "मुख्य लाभार्थी", value: "Adult woman of an eligible poor household" },
      { labelEn: "Implementing Agencies", labelHi: "क्रियान्वयनकर्ता", value: "Oil Marketing Companies (OMCs)" },
      { labelEn: "Official Website", labelHi: "आधिकारिक वेबसाइट", value: "pmuy.gov.in" },
    ],
    sourceUrl: "https://pmuy.gov.in/",
    tags: ["ujjwala", "lpg", "gas connection", "उज्ज्वला", "गैस कनेक्शन"],
  }),
  guide({
    slug: "atal-pension-yojana-guide",
    category: "schemes",
    organization: "Pension Fund Regulatory and Development Authority (PFRDA)",
    sourceName: "PFRDA Official Website (pfrda.org.in)",
    titleEn: "Atal Pension Yojana (APY) — Pension Scheme for Unorganised Sector",
    titleHi: "अटल पेंशन योजना (APY) — असंगठित क्षेत्र के लिए पेंशन योजना",
    summaryEn:
      "Atal Pension Yojana provides a guaranteed minimum monthly pension after attaining 60 years of age to subscribers based on their contribution amount and age of entry.",
    summaryHi:
      "अटल पेंशन योजना के अंतर्गत 60 वर्ष की आयु प्राप्त करने के बाद सदस्यों को उनके योगदान और प्रवेश की उम्र के आधार पर न्यूनतम मासिक गारंटीकृत पेंशन मिलती है।",
    bodyEn: [
      "Atal Pension Yojana (APY) is a government-backed pension scheme administered by the Pension Fund Regulatory and Development Authority (PFRDA).",
      "Eligible citizens aged 18 to 40 years with a savings bank account can enroll through their bank branch or online net banking (where enabled by their bank).",
      "Contributions are auto-debited from the subscriber's bank account and depend on the chosen monthly pension amount and the subscriber's age at entry. Refer to PFRDA's official APY contribution charts for exact figures.",
    ],
    bodyHi: [
      "अटल पेंशन योजना (APY) सरकार समर्थित पेंशन योजना है, जिसे पेंशन निधि विनियामक और विकास प्राधिकरण (PFRDA) चलाता है।",
      "18 से 40 वर्ष की आयु वाले पात्र नागरिक, जिनके पास बचत बैंक खाता है, अपनी बैंक शाखा या बैंक के इंटरनेट बैंकिंग (यदि उपलब्ध हो) के माध्यम से इसमें पंजीकरण करा सकते हैं।",
      "योगदान सदस्य के बैंक खाते से स्वतः कटता है और यह चुनी गई मासिक पेंशन राशि तथा सदस्य की आयु पर निर्भर करता है। सटीक योगदान तालिका के लिए PFRDA की आधिकारिक वेबसाइट देखें।",
    ],
    stepsEn: [
      "Read the latest APY guidelines and contribution table on PFRDA's official website (pfrda.org.in).",
      "Check if your savings bank account is linked to your Aadhaar/mobile number and has sufficient balance.",
      "Enroll via your bank's net banking / mobile app or by submitting the APY form at your bank branch.",
      "Keep your PRAN card safe; track your account using NSDL's APY statement service.",
    ],
    stepsHi: [
      "PFRDA की आधिकारिक वेबसाइट (pfrda.org.in) पर नवीनतम APY नियम और योगदान तालिका पढ़ें।",
      "सुनिश्चित करें कि आपका बचत खाता Aadhaar/मोबाइल से लिंक है और खाते में पर्याप्त शेष राशि है।",
      "बैंक के नेट बैंकिंग / मोबाइल ऐप या बैंक शाखा में APY फॉर्म जमा कर पंजीकरण करें।",
      "मिले PRAN कार्ड को सुरक्षित रखें और NSDL की APY स्टेटमेंट सेवा से खाता ट्रैक करें।",
    ],
    importantInfo: [
      { labelEn: "Entry Age", labelHi: "प्रवेश आयु सीमा", value: "18 to 40 years" },
      { labelEn: "Pension Start Age", labelHi: "पेंशन शुरू होने की आयु", value: "60 years (as per scheme rules)" },
      { labelEn: "Regulator", labelHi: "विनियामक", value: "PFRDA (pfrda.org.in)" },
    ],
    sourceUrl: "https://pfrda.org.in/",
    tags: ["atal pension", "apy", "pension", "पेंशन", "pfrda"],
  }),
  guide({
    slug: "pradhan-mantri-mudra-yojana-guide",
    category: "schemes",
    organization: "Ministry of Finance / SIDBI",
    sourceName: "MUDRA Official Portal (mudra.org.in)",
    titleEn: "PM Mudra Yojana (MUDRA Loan) — Loans for Micro & Small Businesses",
    titleHi: "प्रधानमंत्री मुद्रा योजना (MUDRA लोन) — लघु व्यवसाय के लिए ऋण",
    summaryEn:
      "Pradhan Mantri MUDRA Yojana (PMMY) supports micro and small non-farm enterprises with collateral-free business loans under categories like Shishu, Kishore and Tarun.",
    summaryHi:
      "प्रधानमंत्री मुद्रा योजना (PMMY) सूक्ष्म और लघु व्यवसायों को शिशु, किशोर और तरुण जैसी श्रेणियों के अंतर्गत गारंटी-मुक्त (बिना संपार्श्विक) कारोबारी ऋण प्रदान करती है।",
    bodyEn: [
      "Pradhan Mantri MUDRA Yojana (PMMY) facilitates collateral-free loans to non-corporate, non-farm small/micro enterprises engaged in manufacturing, processing, trading and services.",
      "MUDRA loans are disbursed by public sector banks, private banks, regional rural banks, small finance banks, NBFCs and microfinance institutions — MUDRA itself does not lend directly to individuals.",
      "Standard PMMY loan categories include Shishu (up to ₹50,000), Kishore (above ₹50,000 up to ₹5 lakh) and Tarun (above ₹5 lakh up to ₹10 lakh); additional categories for eligible repeat borrowers may be offered as notified by the government. Always confirm current terms with your bank.",
    ],
    bodyHi: [
      "प्रधानमंत्री मुद्रा योजना (PMMY) विनिर्माण, प्रसंस्करण, व्यापार और सेवा क्षेत्रों के गैर-कॉर्पोरेट, गैर-कृषि सूक्ष्म/लघु उद्यमों को बिना संपार्श्विक ऋण देने की सुविधा प्रदान करती है।",
      "मुद्रा ऋण सार्वजनिक क्षेत्र के बैंकों, निजी बैंकों, क्षेत्रीय ग्रामीण बैंकों, स्मॉल फाइनेंस बैंकों, NBFC और माइक्रोफाइनेंस संस्थाओं द्वारा दिए जाते हैं — MUDRA स्वयं सीधे ऋण नहीं देता।",
      "मानक PMMY ऋण श्रेणियों में शिशु (₹50,000 तक), किशोर (₹50,000 से ₹5 लाख तक) और तरुण (₹5 लाख से ₹10 लाख तक) शामिल हैं। सरकार द्वारा समय-समय पर सूचित की गई अतिरिक्त श्रेणियों की जानकारी अपने बैंक से जरूर पढ़ें।",
    ],
    stepsEn: [
      "Check current PMMY details on the official MUDRA portal (mudra.org.in).",
      "Prepare a simple business plan, identity/address proof and business proof for your bank.",
      "Apply at a bank branch, regional rural bank or via your bank's official online loan portal.",
      "You may also register your enterprise for free on Udyam Registration (udyamregistration.gov.in) for MSME recognition.",
    ],
    stepsHi: [
      "वर्तमान PMMY विवरण के लिए आधिकारिक MUDRA पोर्टल (mudra.org.in) खोलें।",
      "अपने व्यवसाय की सरल जानकारी, पहचान/पता प्रमाण और व्यवसाय संबंधी दस्तावेज तैयार करें।",
      "बैंक शाखा, ग्रामीण बैंक या बैंक के आधिकारिक ऑनलाइन लोन पोर्टल पर आवेदन करें।",
      "MSME मान्यता के लिए अपने उद्यम का Udyam Registration (udyamregistration.gov.in) पर निःशुल्क पंजीकरण भी कर सकते हैं।",
    ],
    importantInfo: [
      { labelEn: "Shishu Category", labelHi: "शिशु श्रेणी", value: "Loans up to ₹50,000" },
      { labelEn: "Kishore Category", labelHi: "किशोर श्रेणी", value: "Above ₹50,000 up to ₹5 lakh" },
      { labelEn: "Tarun Category", labelHi: "तरुण श्रेणी", value: "Above ₹5 lakh up to ₹10 lakh" },
      { labelEn: "Who Disburses Loans", labelHi: "ऋण कौन देता है", value: "Banks and NBFCs (apply via your bank)" },
    ],
    sourceUrl: "https://www.mudra.org.in/",
    tags: ["mudra", "mudra loan", "pm mudra", "udyam", "business loan", "मुद्रा", "लोन", "ऋण"],
  }),
  guide({
    slug: "national-scholarship-portal-guide",
    category: "schemes",
    organization: "Ministry of Electronics and Information Technology (MeitY)",
    sourceName: "National Scholarship Portal (scholarships.gov.in)",
    titleEn: "National Scholarship Portal (NSP) — Apply, OTR & Scholarship List",
    titleHi: "राष्ट्रीय छात्रवृत्ति पोर्टल (NSP) — आवेदन, OTR और छात्रवृत्ति सूची",
    summaryEn:
      "The National Scholarship Portal (scholarships.gov.in) is the official Government of India one-stop platform for students to apply online for Central, State and UGC/AICTE scholarships.",
    summaryHi:
      "राष्ट्रीय छात्रवृत्ति पोर्टल (scholarships.gov.in) छात्रों के लिए केंद्र सरकार, राज्य सरकार और UGC/AICTE छात्रवृत्तियों के लिए ऑनलाइन आवेदन करने वाला भारत सरकार का आधिकारिक मंच है।",
    bodyEn: [
      "National Scholarship Portal (NSP) brings together multiple scholarship schemes offered by Central Ministries/Departments, State Governments and other agencies on a single platform.",
      "Students must complete One-Time Registration (OTR) to generate an OTR reference number before applying for scholarships on NSP. Students should keep their Aadhaar (as required by current portal rules), bank account details and educational marksheets ready.",
      "Always check the latest scheme-specific guidelines and application closing dates directly on NSP before submitting an application, and ensure institute verification is completed on time.",
    ],
    bodyHi: [
      "राष्ट्रीय छात्रवृत्ति पोर्टल (NSP) पर केंद्रीय मंत्रालयों/विभागों, राज्य सरकारों और अन्य संस्थाओं की कई छात्रवृत्ति योजनाएं एक ही जगह पर उपलब्ध हैं।",
      "छात्रों को NSP पर छात्रवृत्ति के लिए आवेदन करने से पहले One-Time Registration (OTR) पूरा करके OTR संदर्भ संख्या बनानी होती है। वर्तमान पोर्टल नियमों के अनुसार Aadhaar, बैंक खाता विवरण और शैक्षणिक मार्कशीट तैयार रखें।",
      "आवेदन करने से पहले NSP पर नवीनतम दिशानिर्देश और आवेदन की अंतिम तिथि अवश्य देखें, और संस्था (Institute) द्वारा सत्यापन समय पर करवाना सुनिश्चित करें।",
    ],
    stepsEn: [
      "Visit the official National Scholarship Portal (scholarships.gov.in).",
      "Check the list of available scholarships under 'All-Scholarships' and use 'Scholarship Eligibility' to find schemes matching your profile.",
      "Complete One-Time Registration (OTR) to get your OTR number.",
      "Login to the student dashboard, fill the scholarship application and upload required documents before the closing date.",
    ],
    stepsHi: [
      "आधिकारिक राष्ट्रीय छात्रवृत्ति पोर्टल (scholarships.gov.in) खोलें।",
      "'All-Scholarships' में उपलब्ध छात्रवृत्तियों की सूची देखें और 'Scholarship Eligibility' से अपनी पात्रता के अनुसार योजना खोजें।",
      "OTR संख्या प्राप्त करने के लिए One-Time Registration (OTR) पूरा करें।",
      "स्टूडेंट डैशबोर्ड में लॉगिन कर आवेदन भरें और अंतिम तिथि से पहले आवश्यक दस्तावेज अपलोड करें।",
    ],
    importantInfo: [
      { labelEn: "OTR Required", labelHi: "OTR आवश्यक", value: "Yes — One-Time Registration is required on NSP" },
      { labelEn: "Official URL", labelHi: "आधिकारिक लिंक", value: "scholarships.gov.in" },
    ],
    sourceUrl: "https://scholarships.gov.in/",
    applyUrl: "https://scholarships.gov.in/ApplicationForm/",
    tags: ["scholarship", "nsp", "national scholarship portal", "छात्रवृत्ति", "student"],
  }),
  guide({
    slug: "e-shram-card-registration-guide",
    category: "schemes",
    organization: "Ministry of Labour & Employment",
    sourceName: "e-Shram Official Portal (eshram.gov.in)",
    titleEn: "e-Shram Card — Registration for Unorganised Workers (Official Portal)",
    titleHi: "ई-श्रम कार्ड — असंगठित श्रमिकों के पंजीकरण की आधिकारिक जानकारी",
    summaryEn:
      "e-Shram is the official national database for unorganised workers, providing a unique Universal Account Number (UAN) card for workers in construction, domestic work, agriculture, hawking and other unorganised sectors.",
    summaryHi:
      "ई-श्रम असंगठित श्रमिकों के लिए राष्ट्रीय डेटाबेस है, जिसमें निर्माण, घरेलू कार्य, कृषि, फेरीवालों सहित अन्य असंगठित क्षेत्रों के श्रमिकों को अद्वितीय UAN संख्या वाला कार्ड मिलता है।",
    bodyEn: [
      "e-Shram portal was launched by the Ministry of Labour and Employment to register and create a comprehensive National Database of Unorganised Workers (NDUW) seeded with Aadhaar.",
      "Eligible unorganised workers aged 16 to 59 years (as per portal eligibility rules) can self-register on the e-Shram portal using Aadhaar-linked mobile number, or through CSCs and State Seva Kendras.",
      "Registration on e-Shram is free of cost on the official government portal. Beware of agents charging unofficial fees for basic self-registration.",
    ],
    bodyHi: [
      "श्रम एवं रोजगार मंत्रालय ने असंगठित श्रमिकों का व्यापक राष्ट्रीय डेटाबेस (NDUW) बनाने के लिए e-Shram पोर्टल शुरू किया है, जिसमें Aadhaar से सत्यापित पंजीकरण होता है।",
      "पोर्टल की पात्रता नियमों के अनुसार असंगठित क्षेत्र में कार्यरत श्रमिक अपने Aadhaar से लिंक मोबाइल नंबर की मदद से ऑनलाइन स्वयं पंजीकरण कर सकते हैं या CSC के माध्यम से भी करवा सकते हैं।",
      "आधिकारिक सरकारी पोर्टल पर e-Shram पंजीकरण निःशुल्क है। अनौपचारिक शुल्क लेने वाले बिचौलियों से सावधान रहें।",
    ],
    stepsEn: [
      "Open the official e-Shram portal (eshram.gov.in).",
      "Click 'Register on e-Shram' and enter your Aadhaar-linked mobile number with the OTP.",
      "Enter Aadhaar details for verification and fill personal, address, education and occupation details.",
      "Submit and download your e-Shram UAN card from your dashboard.",
    ],
    stepsHi: [
      "आधिकारिक e-Shram पोर्टल (eshram.gov.in) खोलें।",
      "'Register on e-Shram' पर क्लिक करें और Aadhaar से लिंक मोबाइल नंबर पर OTP से आगे बढ़ें।",
      "Aadhaar विवरण से सत्यापन कर अपनी पहचान, पता, शिक्षा और पेशे की जानकारी भरें।",
      "फॉर्म जमा कर डैशबोर्ड से अपना e-Shram UAN कार्ड डाउनलोड करें।",
    ],
    importantInfo: [
      { labelEn: "Cost of Registration", labelHi: "पंजीकरण शुल्क", value: "Free on official portal" },
      { labelEn: "Card Number", labelHi: "कार्ड संख्या", value: "Unique Universal Account Number (UAN)" },
    ],
    sourceUrl: "https://eshram.gov.in/",
    tags: ["eshram", "e-shram", "shram card", "worker", "श्रमिक", "ई-श्रम"],
  }),
  guide({
    slug: "mgnrega-job-card-guide",
    category: "schemes",
    organization: "Ministry of Rural Development",
    sourceName: "MGNREGA Official Portal (nrega.nic.in)",
    titleEn: "MGNREGA — Rural Employment Guarantee & Job Card Official Portal",
    titleHi: "मनरेगा (MGNREGA) — ग्रामीण रोजगार गारंटी और जॉब कार्ड आधिकारिक पोर्टल",
    summaryEn:
      "Mahatma Gandhi National Rural Employment Guarantee Act (MGNREGA) provides a legal guarantee of at least 100 days of wage employment in a financial year to rural households whose adult members volunteer to do unskilled manual work.",
    summaryHi:
      "महात्मा गांधी राष्ट्रीय ग्रामीण रोजगार गारंटी अधिनियम (MGNREGA) के तहत अकुशल शारीरिक श्रम करने के लिए तैयार ग्रामीण परिवारों के सदस्यों को एक वित्तीय वर्ष में कम से कम 100 दिनों के मजदूरी रोजगार की कानूनी गारंटी मिलती है।",
    bodyEn: [
      "MGNREGA is implemented by the Ministry of Rural Development with State governments and Gram Panchayats managing household registration, work allocation and wage payments.",
      "Households in rural areas can apply for a household Job Card at their Gram Panchayat office. Once registered, members may demand wage employment under the Act.",
      "Job Card lists, muster rolls, wage payment records and worksite details are publicly available on the official NREGA website for transparency and social audit.",
    ],
    bodyHi: [
      "मनरेगा (MGNREGA) को ग्रामीण विकास मंत्रालय के सहयोग से राज्य सरकारें और ग्राम पंचायतें लागू करती हैं। परिवार की पंजीकरण प्रक्रिया, काम का आवंटन और मजदूरी भुगतान का रिकॉर्ड ग्राम पंचायत स्तर पर रखा जाता है।",
      "ग्रामीण क्षेत्र के परिवार अपनी ग्राम पंचायत कार्यालय में आवेदन करके परिवार का जॉब कार्ड बनवा सकते हैं। पंजीकरण के बाद सदस्य नियमों के अनुसार मजदूरी काम की मांग कर सकते हैं।",
      "पारदर्शिता के लिए जॉब कार्ड सूची, मस्टर रोल, मजदूरी भुगतान रिकॉर्ड और कार्यों के विवरण आधिकारिक NREGA वेबसाइट पर सार्वजनिक रूप से उपलब्ध हैं।",
    ],
    stepsEn: [
      "Open the official NREGA website (nrega.nic.in).",
      "Go to 'Job Cards' / 'Reports' section and select your State → District → Block → Gram Panchayat.",
      "Search your household job card to view member details and muster roll entries.",
      "To apply for a new job card or demand work, contact your local Gram Panchayat office.",
    ],
    stepsHi: [
      "आधिकारिक NREGA वेबसाइट (nrega.nic.in) खोलें।",
      "'Job Cards' / 'Reports' अनुभाग में जाकर अपना राज्य → जिला → ब्लॉक → ग्राम पंचायत चुनें।",
      "अपने परिवार का जॉब कार्ड खोजकर सदस्य विवरण और मस्टर रोल देखें।",
      "नया जॉब कार्ड बनवाने या काम की मांग करने के लिए अपनी ग्राम पंचायत कार्यालय में संपर्क करें।",
    ],
    importantInfo: [
      { labelEn: "Employment Guarantee", labelHi: "रोजगार गारंटी", value: "Minimum 100 days of wage employment per household per FY" },
      { labelEn: "Work Type", labelHi: "कार्य का प्रकार", value: "Unskilled manual labour (water conservation, rural infrastructure, etc.)" },
    ],
    sourceUrl: "https://nrega.nic.in/",
    tags: ["mgnrega", "nrega", "manrega", "mnrega", "job card", "मनरेगा", "रोजगार"],
  }),
  guide({
    slug: "pm-surya-ghar-muft-bijli-guide",
    category: "schemes",
    organization: "Ministry of New and Renewable Energy (MNRE)",
    sourceName: "PM Surya Ghar Official Portal (pmsuryaghar.gov.in)",
    titleEn: "PM Surya Ghar: Muft Bijli Yojana — Rooftop Solar Subsidy Guide",
    titleHi: "PM Surya Ghar: मुफ्त बिजली योजना — छत पर सोलर सब्सिडी गाइड",
    summaryEn:
      "PM Surya Ghar: Muft Bijli Yojana promotes rooftop solar installations on residential households with central financial assistance (subsidy), enabling households to generate their own solar electricity.",
    summaryHi:
      "PM Surya Ghar: मुफ्त बिजली योजना के तहत आवासीय उपभोक्ताओं की छत पर रूफटॉप सोलर लगाने के लिए केंद्र सरकार वित्तीय सहायता (सब्सिडी) देती है, जिससे घरों में सौर ऊर्जा से बिजली उत्पन्न हो सके।",
    bodyEn: [
      "PM Surya Ghar: Muft Bijli Yojana is a residential rooftop solar scheme of the Ministry of New and Renewable Energy (MNRE), Government of India.",
      "Residential consumers can apply online on the official National Portal for rooftop solar, choose a registered vendor (vendor selection is done by the consumer from empanelled vendors listed by their electricity distribution company, DISCOM), and avail central subsidy through direct benefit transfer after installation and net-metering approval.",
      "Subsidy amounts are linked to installed solar capacity and revised only through official MNRE notifications — always check the current subsidy structure on the official portal.",
    ],
    bodyHi: [
      "PM Surya Ghar: मुफ्त बिजली योजना नवीन और नवीकरणीय ऊर्जा मंत्रालय (MNRE), भारत सरकार की आवासीय रूफटॉप सोलर योजना है।",
      "घर के उपभोक्ता आधिकारिक नेशनल पोर्टल पर ऑनलाइन आवेदन कर सकते हैं, अपने बिजली वितरण कंपनी (DISCOM) द्वारा सूचीबद्ध वेंडर्स में से वेंडर का चयन कर सकते हैं और इंस्टॉलेशन तथा नेट-मीटरिंग स्वीकृति के बाद DBT से केंद्रीय सब्सिडी प्राप्त कर सकते हैं।",
      "सब्सिडी की राशि स्थापित सोलर क्षमता से जुड़ी होती है और इसमें बदलाव केवल MNRE की आधिकारिक सूचनाओं से होता है — वर्तमान सब्सिडी दरें आधिकारिक पोर्टल पर ही जांचें।",
    ],
    stepsEn: [
      "Open the official portal (pmsuryaghar.gov.in) and read current subsidy rules.",
      "Apply for rooftop solar using your electricity consumer account number and DISCOM details.",
      "After feasibility approval by DISCOM, select an empanelled vendor and get the plant installed.",
      "Apply for net-metering, complete inspection, and track subsidy disbursement status on the portal.",
    ],
    stepsHi: [
      "आधिकारिक पोर्टल (pmsuryaghar.gov.in) खोलें और वर्तमान सब्सिडी नियम पढ़ें।",
      "बिजली उपभोक्ता संख्या और DISCOM विवरण से रूफटॉप सोलर के लिए आवेदन करें।",
      "DISCOM द्वारा फिजिबिलिटी स्वीकृति के बाद सूचीबद्ध वेंडर चुनें और सोलर सिस्टम लगवाएं।",
      "नेट-मीटरिंग के लिए आवेदन करें और निरीक्षण के बाद पोर्टल पर सब्सिडी स्टेटस ट्रैक करें।",
    ],
    importantInfo: [
      { labelEn: "Sector", labelHi: "क्षेत्र", value: "Residential Rooftop Solar" },
      { labelEn: "Ministry", labelHi: "मंत्रालय", value: "Ministry of New and Renewable Energy (MNRE)" },
    ],
    sourceUrl: "https://pmsuryaghar.gov.in/",
    tags: ["surya ghar", "solar", "free electricity", "solar subsidy", "सोलर", "बिजली"],
  }),
  guide({
    slug: "pm-vishwakarma-yojana-guide",
    category: "schemes",
    organization: "Ministry of Micro, Small and Medium Enterprises (MSME)",
    sourceName: "PM Vishwakarma Official Portal (pmvishwakarma.gov.in)",
    titleEn: "PM Vishwakarma Yojana — Support for Artisans & Craftspeople",
    titleHi: "PM विश्वकर्मा योजना — कारीगरों और शिल्पकारों के लिए सहायता",
    summaryEn:
      "PM Vishwakarma Yojana provides holistic support to traditional artisans and craftspeople working with their hands and tools — including recognition through PM Vishwakarma certificate and ID card, skill training, toolkit incentive, credit support and market linkage.",
    summaryHi:
      "PM विश्वकर्मा योजना पारंपरिक कारीगरों और शिल्पकारों को पहचान (PM विश्वकर्मा प्रमाणपत्र और ID कार्ड), कौशल प्रशिक्षण, टूलकिट प्रोत्साहन, ऋण सहायता और बाजार जोड़ने जैसी व्यापक सहायता प्रदान करती है।",
    bodyEn: [
      "PM Vishwakarma Yojana is implemented by the Ministry of MSME to support 18 traditional trades including carpenters, blacksmiths, potters, weavers, tailors, masons, cobblers, goldsmiths, sculptors and others listed under the scheme.",
      "Registration is done in person through Common Service Centres (CSCs) with biometric verification — beneficiaries are not required to pay unofficial middlemen, and registration itself is free.",
      "After registration and verification, eligible beneficiaries may receive the PM Vishwakarma certificate and ID card, basic/advanced training stipend and toolkit support, and access collateral-free enterprise credit as per scheme guidelines.",
    ],
    bodyHi: [
      "PM विश्वकर्मा योजना को MSME मंत्रालय द्वारा लागू किया जाता है। इसमें बढ़ई, लोहार, कुम्हार, बुनकर, दर्जी, मिस्त्री, मोची, सुनार, शिल्पकार सहित योजना में सूचीबद्ध 18 पारंपरिक पेशे शामिल हैं।",
      "पंजीकरण सामान्य सेवा केंद्र (CSC) में बायोमेट्रिक सत्यापन के साथ किया जाता है। पंजीकरण निःशुल्क है — अनौपचारिक रिश्वत मांगने वालों से सावधान रहें।",
      "पंजीकरण और सत्यापन के बाद पात्र लाभार्थियों को योजना के नियमों के अनुसार PM विश्वकर्मा प्रमाणपत्र व पहचान कार्ड, प्रशिक्षण स्टाइपेंड व टूलकिट सहायता और बिना गारंटी उद्यम ऋण सुविधा का लाभ मिल सकता है।",
    ],
    stepsEn: [
      "Check eligible trades and latest guidelines on the official portal (pmvishwakarma.gov.in).",
      "Visit your nearest Common Service Centre (CSC) with Aadhaar and relevant documents.",
      "Complete biometric registration on PM Vishwakarma Enrollment module and undergo the gram sabha/verification process.",
      "Track your application status online or through your CSC operator.",
    ],
    stepsHi: [
      "पात्र पेशों और नवीनतम दिशानिर्देशों के लिए आधिकारिक पोर्टल (pmvishwakarma.gov.in) खोलें।",
      "Aadhaar और संबंधित दस्तावेजों के साथ नजदीकी CSC में जाएं।",
      "पंजीकरण मॉड्यूल में बायोमेट्रिक रजिस्ट्रेशन पूरा कर सत्यापन प्रक्रिया में भाग लें।",
      "ऑनलाइन या CSC ऑपरेटर के माध्यम से आवेदन स्थिति ट्रैक करें।",
    ],
    importantInfo: [
      { labelEn: "Coverage", labelHi: "शामिल पेशे", value: "18 traditional artisan & craft trades (as per scheme list)" },
      { labelEn: "Registration Point", labelHi: "पंजीकरण स्थान", value: "Common Service Centres (CSC) with biometric verification" },
    ],
    sourceUrl: "https://pmvishwakarma.gov.in/",
    tags: ["vishwakarma", "artisan", "pm vishwakarma", "विश्वकर्मा", "कारीगर"],
  }),
  guide({
    slug: "pm-jan-dhan-yojana-guide",
    category: "schemes",
    organization: "Ministry of Finance",
    sourceName: "PMJDY Official Website (pmjdy.gov.in)",
    titleEn: "Pradhan Mantri Jan Dhan Yojana (PMJDY) — Financial Inclusion & Accounts",
    titleHi: "प्रधानमंत्री जन-धन योजना (PMJDY) — वित्तीय समावेशन और बैंक खाते",
    summaryEn:
      "Pradhan Mantri Jan Dhan Yojana is India's flagship financial inclusion mission ensuring access to financial services — basic savings bank accounts, remittance, credit, insurance and pension — in an affordable manner.",
    summaryHi:
      "प्रधानमंत्री जन-धन योजना भारत का प्रमुख वित्तीय समावेशन अभियान है, जिसका उद्देश्य सभी नागरिकों को किफायती तरीके से बेसिक सेविंग बैंक खाता, मनी ट्रांसफर, ऋण, बीमा और पेंशन जैसी वित्तीय सेवाओं तक पहुंच देना है।",
    bodyEn: [
      "PMJDY was launched by the Government of India to bring unbanked and underbanked sections of society into the formal banking system.",
      "Eligible adults can open a basic savings bank deposit account (BSBDA) at any public/private sector bank branch or banking correspondent (Bank Mitra) outlet. Official scheme details and benefits, such as RuPay debit card and accident insurance cover linked to eligible accounts, are described on the PMJDY website.",
      "Details like accidental insurance cover, overdraft limits and insurance eligibility follow RBI/bank policy notifications — always read the current official PMJDY documentation and your bank's terms.",
    ],
    bodyHi: [
      "PMJDY को भारत सरकार ने समाज के बिन-बैंक खाते वाले और कम वित्तीय सेवाएं लेने वाले वर्गों को मुख्यधारा की बैंकिंग व्यवस्था से जोड़ने के लिए शुरू किया गया था।",
      "पात्र वयस्क किसी भी सरकारी/निजी बैंक शाखा या बैंक मित्र (Banking Correspondent) केंद्र पर बेसिक सेविंग बैंक खाता (BSBDA) खोल सकते हैं। RuPay डेबिट कार्ड और खाते से जुड़े दुर्घटना बीमा जैसी सुविधाओं का विवरण आधिकारिक PMJDY वेबसाइट पर दिया गया है।",
      "बीमा कवर, ओवरड्राफ्ट सीमा और पात्रता जैसी जानकारी बैंक और RBI की नीतियों के अनुसार बदलती है — वर्तमान नियम आधिकारिक PMJDY दस्तावेज और अपने बैंक से जरूर पढ़ें।",
    ],
    stepsEn: [
      "Visit the official PMJDY website (pmjdy.gov.in) for scheme features and latest updates.",
      "Visit your nearest bank branch or Bank Mitra with Aadhaar (or official valid documents as accepted by the bank).",
      "Fill the account opening form and request a PMJDY RuPay debit card where eligible.",
      "You can find the official helpline numbers on the PMJDY contact page.",
    ],
    stepsHi: [
      "योजना की विशेषताओं के लिए आधिकारिक PMJDY वेबसाइट (pmjdy.gov.in) खोलें।",
      "Aadhaar या बैंक द्वारा स्वीकृत मान्य दस्तावेजों के साथ नजदीकी बैंक शाखा या बैंक मित्र के पास जाएं।",
      "खाता खोलने का फॉर्म भरें और पात्रता के अनुसार PMJDY RuPay डेबिट कार्ड का अनुरोध करें।",
      "आधिकारिक हेल्पलाइन नंबरों के लिए वेबसाइट का संपर्क पेज देखें।",
    ],
    importantInfo: [
      { labelEn: "Focus", labelHi: "मुख्य उद्देश्य", value: "Universal access to banking facilities (financial inclusion)" },
      { labelEn: "Ministry", labelHi: "मंत्रालय", value: "Ministry of Finance, Government of India" },
    ],
    sourceUrl: "https://pmjdy.gov.in/",
    tags: ["jan dhan", "pmjdy", "bank account", "जन धन", "बैंक खाता"],
  }),
  guide({
    slug: "myscheme-official-portal-guide",
    category: "schemes",
    organization: "Ministry of Electronics and Information Technology (MeitY)",
    sourceName: "myScheme Portal (myscheme.gov.in)",
    titleEn: "myScheme — Find Central & State Government Schemes by State/Category",
    titleHi: "myScheme — राज्य और श्रेणी के अनुसार सरकारी योजनाएं खोजने का आधिकारिक पोर्टल",
    summaryEn:
      "myScheme is the Government of India's national platform that helps citizens discover Central and State government schemes, check eligibility details, view benefits and find application links in one place.",
    summaryHi:
      "myScheme भारत सरकार का राष्ट्रीय मंच है, जहां नागरिक राज्य और श्रेणी के अनुसार केंद्र व राज्य सरकार की योजनाएं खोज सकते हैं, पात्रता और लाभ की जानकारी देख सकते हैं और आधिकारिक आवेदन लिंक पा सकते हैं।",
    bodyEn: [
      "myScheme (myscheme.gov.in) provides a searchable repository of government schemes with filters for state/UT, benefit type (scholarship, pension, insurance, housing, loan, etc.), occupation and other parameters.",
      "It is especially useful for finding state-specific schemes (e.g., Ladli Behna / Ladki Bahin, state pension and student welfare schemes) and linking directly to the official department or application page.",
      "Eligibility and benefit rules change periodically — always open the official scheme link shown on myScheme and read the department's latest guidelines before applying.",
    ],
    bodyHi: [
      "myScheme (myscheme.gov.in) पर सरकारी योजनाओं का खोजने योग्य संग्रह है, जहां राज्य/केंद्र शासित प्रदेश, लाभ के प्रकार (छात्रवृत्ति, पेंशन, बीमा, आवास, ऋण आदि), व्यवसाय जैसे फिल्टर लगाकर योजनाएं खोजी जा सकती हैं।",
      "यह पोर्टल राज्य-विशिष्ट योजनाओं (जैसे महिला बहन योजनाएं, राज्य पेंशन और छात्र कल्याण योजनाएं) को खोजने और सीधे संबंधित विभाग के आधिकारिक आवेदन पृष्ठ पर जाने में बहुत उपयोगी है।",
      "पात्रता और लाभ के नियम समय-समय पर बदलते हैं — आवेदन से पहले myScheme पर दिए गए आधिकारिक योजना लिंक को खोलकर विभाग के ताजा दिशानिर्देश जरूर पढ़ें।",
    ],
    stepsEn: [
      "Open myScheme Search (myscheme.gov.in/search).",
      "Select your State/UT, category and gender/age/benefit filters as applicable.",
      "Click on a scheme card to read details such as benefits, eligibility and required documents.",
      "Use the official 'Apply' / scheme website link listed on myScheme to complete your application on the government portal.",
    ],
    stepsHi: [
      "myScheme Search (myscheme.gov.in/search) खोलें।",
      "अपना राज्य/केंद्र शासित प्रदेश और श्रेणी, आयु, लाभ आदि फिल्टर चुनें।",
      "योजना कार्ड पर क्लिक कर लाभ, पात्रता और आवश्यक दस्तावेजों की जानकारी पढ़ें।",
      "आवेदन के लिए myScheme पर दिए गए आधिकारिक 'Apply' या विभागीय लिंक का ही उपयोग करें।",
    ],
    importantInfo: [
      { labelEn: "Coverage", labelHi: "कवरेज", value: "Central and State government schemes across India" },
      { labelEn: "Official Domain", labelHi: "आधिकारिक डोमेन", value: "myscheme.gov.in" },
    ],
    sourceUrl: "https://www.myscheme.gov.in/search",
    tags: ["myscheme", "scheme finder", "state schemes", "योजना खोजें", "राज्य योजना"],
  }),
  guide({
    slug: "india-post-sukanya-samriddhi-guide",
    category: "schemes",
    organization: "Department of Posts, Ministry of Communications",
    sourceName: "India Post Official Website (indiapost.gov.in)",
    titleEn: "Sukanya Samriddhi Account & Post Office Small Savings — Official Info",
    titleHi: "सुकन्या समृद्धि खाता और पोस्ट ऑफिस लघु बचत योजनाएं — आधिकारिक जानकारी",
    summaryEn:
      "Sukanya Samriddhi Account is a Government of India small savings scheme for the girl child available through India Post offices and designated banks, alongside National Savings schemes such as PPF, KVP and NSC.",
    summaryHi:
      "सुकन्या समृद्धि खाता बालिकाओं के लिए भारत सरकार की एक लघु बचत योजना है, जो भारतीय डाकघरों (India Post) और निर्धारित बैंकों में उपलब्ध है — जैसे PPF, KVP और NSC अन्य लघु बचत योजनाओं के साथ।",
    bodyEn: [
      "Small Savings schemes such as Sukanya Samriddhi Account (SSA), Public Provident Fund (PPF), National Savings Certificate (NSC), Kisan Vikas Patra (KVP) and Monthly Income Scheme (MIS) are offered through Department of Posts (post offices).",
      "Interest rates on small savings instruments are notified by the Ministry of Finance on a quarterly basis — always check the current notified interest rate on the official India Post or Department of Economic Affairs page before opening an account.",
      "Account opening, deposit limits, maturity and withdrawal rules are defined by the respective government savings rules; visit a post office or check India Post's official National Savings Manual for authoritative details.",
    ],
    bodyHi: [
      "सुकन्या समृद्धि खाता (SSA), पब्लिक प्रोविडेंट फंड (PPF), राष्ट्रीय बचत प्रमाणपत्र (NSC), किसान विकास पत्र (KVP) और मासिक आय योजना (MIS) जैसी लघु बचत योजनाएं डाक विभाग (पोस्ट ऑफिस) के माध्यम से उपलब्ध हैं।",
      "लघु बचत योजनाओं पर ब्याज दरों की घोषणा वित्त मंत्रालय तिमाही आधार पर करता है — खाता खोलने से पहले वर्तमान ब्याज दर आधिकारिक India Post या आर्थिक मामलों विभाग के पृष्ठ पर जरूर जांचें।",
      "खाता खोलने, जमा सीमा, परिपक्वता और निकासी के नियम संबंधित सरकारी बचत नियमों में निर्धारित हैं — सटीक जानकारी के लिए पोस्ट ऑफिस या India Post की आधिकारिक National Savings जानकारी देखें।",
    ],
    stepsEn: [
      "Open the official India Post website (indiapost.gov.in) and navigate to National Savings Schemes.",
      "Read the Sukanya Samriddhi Account / PPF details, current interest rate notification and required documents.",
      "Visit your nearest post office with your daughter's birth certificate (for SSA) and KYC documents.",
      "For accounts opened online, check which small savings accounts can be opened via India Post internet/mobile banking.",
    ],
    stepsHi: [
      "आधिकारिक India Post वेबसाइट (indiapost.gov.in) खोलकर National Savings Schemes अनुभाग देखें।",
      "सुकन्या समृद्धि / PPF की जानकारी, वर्तमान ब्याज दर की घोषणा और आवश्यक दस्तावेज पढ़ें।",
      "बालिका के जन्म प्रमाणपत्र (SSA के लिए) और KYC दस्तावेजों के साथ नजदीकी पोस्ट ऑफिस में जाएं।",
      "ऑनलाइन खाता सुविधा के लिए India Post इंटरनेट/मोबाइल बैंकिंग के नियम देखें।",
    ],
    importantInfo: [
      { labelEn: "Where Available", labelHi: "कहां उपलब्ध", value: "Post Offices and designated banks (scheme-dependent)" },
      { labelEn: "Interest Rates", labelHi: "ब्याज दरें", value: "Notified quarterly by Ministry of Finance" },
    ],
    sourceUrl: "https://www.indiapost.gov.in/",
    tags: ["sukanya samriddhi", "ssy", "post office", "ppf", "savings", "सुकन्या", "बचत"],
  }),
  // Evergreen official how-to guides for jobs / admit cards / results / exams
  guide({
    slug: "upsc-official-application-portal-guide",
    category: "jobs",
    extraCategories: ["exams"],
    organization: "Union Public Service Commission (UPSC)",
    sourceName: "UPSC Official Website (upsc.gov.in)",
    titleEn: "UPSC Online Application Portal (upsconline.nic.in) — Official Guide",
    titleHi: "UPSC ऑनलाइन आवेदन पोर्टल (upsconline.nic.in) — आधिकारिक गाइड",
    summaryEn:
      "All UPSC Civil Services, CDS, NDA, Engineering Services and other examinations must be applied for through UPSC's official online portals — never through unofficial links.",
    summaryHi:
      "UPSC की Civil Services, CDS, NDA, Engineering Services और अन्य सभी परीक्षाओं के लिए आवेदन केवल UPSC के आधिकारिक ऑनलाइन पोर्टल पर ही करना चाहिए।",
    bodyEn: [
      "UPSC publishes examination notifications, application dates, exam calendars, admit cards and results on its official website upsc.gov.in and application portal upsconline.nic.in.",
      "Before applying, read the complete official notification PDF (eligibility, age limits, reservation rules, application fee and photo/signature requirements). Incomplete or late applications submitted after the closing date are not accepted.",
      "Bookmark only official UPSC domains and avoid websites or links that ask for payment outside the official UPSC payment gateway.",
    ],
    bodyHi: [
      "UPSC परीक्षा सूचनाएं, आवेदन तिथियां, परीक्षा कैलेंडर, प्रवेश पत्र और रिजल्ट अपनी आधिकारिक वेबसाइट upsc.gov.in और आवेदन पोर्टल upsconline.nic.in पर जारी करता है।",
      "आवेदन करने से पहले पूरी आधिकारिक सूचना PDF (पात्रता, आयु सीमा, आरक्षण नियम, आवेदन शुल्क और फोटो/हस्ताक्षर नियम) जरूर पढ़ें। अंतिम तिथि के बाद या अधूरे आवेदन स्वीकार नहीं किए जाते।",
      "केवल आधिकारिक UPSC डोमेन का उपयोग करें — ऐसे लिंक पर कभी भुगतान न करें जो आधिकारिक UPSC पेमेंट गेटवे से अलग हैं।",
    ],
    stepsEn: [
      "Open UPSC Active Examinations (upsc.gov.in/active-examinations/) to find currently open exams.",
      "Click on the examination name to open its detail page and download the official Examination Notice PDF.",
      "Click 'Apply Online' (upsconline.nic.in), complete registration (OTR) and fill Part-I / Part-II of the application.",
      "Save your application number and payment receipt, and note the exam date and city intimation release schedule.",
    ],
    stepsHi: [
      "UPSC Active Examinations (upsc.gov.in/active-examinations/) खोलकर चालू भर्तियों को देखें।",
      "परीक्षा के नाम पर क्लिक करें और उसका आधिकारिक सूचना PDF डाउनलोड करें।",
      "'Apply Online' (upsconline.nic.in) पर क्लिक कर पंजीकरण (OTR) पूरा करें और आवेदन भरें।",
      "अपना आवेदन नंबर और भुगतान रसीद सुरक्षित रखें तथा परीक्षा तिथि नोट कर लें।",
    ],
    importantInfo: [
      { labelEn: "Official Notice Site", labelHi: "आधिकारिक सूचना साइट", value: "upsc.gov.in" },
      { labelEn: "Official Apply Portal", labelHi: "आधिकारिक आवेदन पोर्टल", value: "upsconline.nic.in" },
    ],
    sourceUrl: "https://upsc.gov.in/active-examinations/",
    applyUrl: "https://upsconline.nic.in/",
    tags: ["upsc", "civil services", "ias", "cds", "nda", "upsc apply", "upsc admit card"],
  }),
  guide({
    slug: "how-to-download-nta-admit-card",
    category: "admit-cards",
    organization: "National Testing Agency (NTA)",
    sourceName: "NTA Official Website (nta.ac.in)",
    titleEn: "How to Download NTA Admit Card (UGC NET, CUET, JEE, CMAT, CSIR) — Official Guide",
    titleHi: "NTA प्रवेश पत्र कैसे डाउनलोड करें (UGC NET, CUET, JEE, CMAT) — आधिकारिक गाइड",
    summaryEn:
      "NTA publishes exam-wise admit cards on its official exam websites (nta.ac.in and individual exam portals like jeemain.nta.nic.in) — check the exact URL for your exam.",
    summaryHi:
      "NTA अपनी आधिकारिक परीक्षा वेबसाइट (nta.ac.in और जेईई मेन, यूजीसी-नेट जैसी अलग-अलग परीक्षा पोर्टलों) पर एडमिट कार्ड जारी करता है — अपनी परीक्षा के सही पोर्टल का लिंक खोलें।",
    bodyEn: [
      "Each NTA-conducted examination has a specific exam code and a dedicated official exam website (for example, jeemain.nta.nic.in, or exam-specific subdomains under nta.nic.in / exams.nta.nic.in).",
      "To download an admit card, candidates typically log in with their Application Number and Date of Birth (and a security PIN) on that exam's official website. A separate link also appears on NTA's latest notices for direct PDF links.",
      "Always verify the exam date, shift timing, exam centre address and reporting time printed on the admit card. Carry the printed admit card along with a valid photo ID proof on exam day.",
    ],
    bodyHi: [
      "NTA द्वारा आयोजित प्रत्येक परीक्षा का अपना परीक्षा कोड और समर्पित आधिकारिक वेबसाइट होती है (उदाहरण: jeemain.nta.nic.in या nta.nic.in / exams.nta.nic.in के अंतर्गत अलग परीक्षा सबडोमेन)।",
      "प्रवेश पत्र डाउनलोड करने के लिए उम्मीदवार आम तौर पर उस परीक्षा की आधिकारिक वेबसाइट पर Application Number और Date of Birth (तथा सुरक्षा PIN) से लॉगिन करते हैं। NTA की नवीनतम सूचनाओं में भी सीधे PDF लिंक दिए जाते हैं।",
      "डाउनलोड करने के बाद प्रवेश पत्र पर छपी परीक्षा तिथि, शिफ्ट समय, केंद्र का पता और रिपोर्टिंग समय जरूर जांचें। परीक्षा दिवस साथ में मुद्रित प्रवेश पत्र और मान्य फोटो पहचान पत्र ले जाएं।",
    ],
    stepsEn: [
      "Check the NTA official homepage (nta.ac.in) for the latest admit card release notice.",
      "Confirm the exact exam name and session (e.g., UGC-NET, JEE Main, CMAT) from the notice.",
      "Click the official download link provided on NTA or your exam's official portal.",
      "Enter your application number and login credentials to download the PDF and print it clearly.",
    ],
    stepsHi: [
      "NTA की आधिकारिक होमपेज (nta.ac.in) पर नवीनतम एडमिट कार्ड सूचना देखें।",
      "सूचना से अपनी परीक्षा का सटीक नाम और सत्र (जैसे UGC-NET, JEE Main, CMAT) पक्का करें।",
      "NTA या परीक्षा के आधिकारिक पोर्टल पर दिए गए लिंक पर क्लिक करें।",
      "Application Number और लॉगिन विवरण डालकर PDF डाउनलोड करें और प्रिंट निकाल लें।",
    ],
    importantInfo: [
      { labelEn: "Official Website", labelHi: "आधिकारिक वेबसाइट", value: "nta.ac.in (and official exam subdomains)" },
      { labelEn: "Login Details Needed", labelHi: "आवश्यक लॉगिन विवरण", value: "Application Number, Date of Birth / Password & Security PIN (varies by exam)" },
    ],
    sourceUrl: "https://nta.ac.in/",
    tags: ["admit card", "nta", "hall ticket", "ugc net", "jee", "cuet", "cuet admit card", "प्रवेश पत्र"],
  }),
  guide({
    slug: "ibps-official-recruitment-guide",
    category: "jobs",
    organization: "Institute of Banking Personnel Selection (IBPS)",
    sourceName: "IBPS Official Website (ibps.in)",
    titleEn: "IBPS Recruitment Portal — PO, Clerk (CSA), Specialist Officer & RRB",
    titleHi: "IBPS भर्ती पोर्टल — PO, क्लर्क (CSA), स्पेशलिस्ट ऑफिसर और RRB",
    summaryEn:
      "IBPS conducts Common Recruitment Processes (CRP) for participating banks' Probationary Officers (PO/MT), Customer Service Associates (CSA/Clerk), Specialist Officers (SO) and Regional Rural Banks (RRB).",
    summaryHi:
      "IBPS भाग लेने वाले बैंकों में प्रोबेशनरी ऑफिसर (PO/MT), कस्टमर सर्विस एसोसिएट (CSA/क्लर्क), स्पेशलिस्ट ऑफिसर (SO) और क्षेत्रीय ग्रामीण बैंकों (RRB) के लिए सामान्य भर्ती प्रक्रिया (CRP) चलाता है।",
    bodyEn: [
      "IBPS publishes recruitment notices, vacancy reports, tentative exam calendars, application links, admit/call letters and scorecards on its official website (ibps.in) and online registration portal (ibpsreg.ibps.in).",
      "Each CRP cycle (for example, CRP PO/MT or CRP CSA) has a specific advertisement number and set of notifications — always open the official recruitment page for that cycle from ibps.in to avoid outdated links.",
      "Online registration typically remains open for a fixed window; IBPS also issues corrigenda on eligibility, exam dates and call letter release dates — check IBPS official updates regularly.",
    ],
    bodyHi: [
      "IBPS भर्ती सूचना, रिक्ति विवरण, संभावित परीक्षा कैलेंडर, आवेदन लिंक, कॉल लेटर और स्कोरकार्ड अपनी आधिकारिक वेबसाइट (ibps.in) और ऑनलाइन पंजीकरण पोर्टल (ibpsreg.ibps.in) पर जारी करता है।",
      "प्रत्येक CRP चक्र (जैसे CRP PO/MT या CRP CSA) का अपना विज्ञापन नंबर और सूचनाएं होती हैं — पुराने लिंक से बचने के लिए हमेशा ibps.in से उस चक्र का आधिकारिक पेज खोलें।",
      "ऑनलाइन पंजीकरण एक निश्चित समयावधि के लिए खुला रहता है। IBPS पात्रता, परीक्षा तिथि और कॉल लेटर जारी होने की तिथि पर शुद्धिपत्र (Corrigendum) भी जारी करता है — इसलिए नियमित रूप से आधिकारिक अपडेट देखें।",
    ],
    stepsEn: [
      "Open the official IBPS website (ibps.in).",
      "Choose your recruitment stream (CRP PO/MT, CRP CSA/Clerks, CRP Specialist Officers, or CRP RRBs) from the menu.",
      "Read the detailed notification PDF and corrigenda (if any) before starting registration.",
      "Use the 'Online Application' link for that CRP to register, pay fees and print your application.",
    ],
    stepsHi: [
      "आधिकारिक IBPS वेबसाइट (ibps.in) खोलें।",
      "मेन्यू से अपना भर्ती वर्ग (CRP PO/MT, CRP CSA/Clerks, CRP Specialist Officers या CRP RRBs) चुनें।",
      "पंजीकरण शुरू करने से पहले विस्तृत सूचना PDF और शुद्धिपत्र पढ़ें।",
      "उस CRP के लिए दिए गए 'Online Application' लिंक से पंजीकरण कर शुल्क भरें और फॉर्म प्रिंट करें।",
    ],
    importantInfo: [
      { labelEn: "Official Website", labelHi: "आधिकारिक वेबसाइट", value: "ibps.in" },
      { labelEn: "Official Registration Portal", labelHi: "आधिकारिक पंजीकरण पोर्टल", value: "ibpsreg.ibps.in" },
    ],
    sourceUrl: "https://www.ibps.in/",
    tags: ["ibps", "bank jobs", "ibps po", "ibps clerk", "csa", "rrb", "bank recruitment", "बैंक भर्ती"],
  }),
  guide({
    slug: "national-career-service-portal-guide",
    category: "jobs",
    organization: "Directorate General of Employment, Ministry of Labour & Employment",
    sourceName: "National Career Service Portal (ncs.gov.in)",
    titleEn: "National Career Service (NCS) — Government & Private Job Search",
    titleHi: "राष्ट्रीय करियर सेवा (NCS) — सरकारी और निजी नौकरी खोजने का आधिकारिक पोर्टल",
    summaryEn:
      "National Career Service (ncs.gov.in) is an official Government of India platform that aggregates job listings, job fairs, career counselling and verified government and private sector employment opportunities.",
    summaryHi:
      "राष्ट्रीय करियर सेवा (ncs.gov.in) भारत सरकार का आधिकारिक मंच है, जो नौकरी सूचियां, रोजगार मेले, करियर परामर्श और सरकारी व निजी क्षेत्र के रोजगार अवसर एक स्थान पर उपलब्ध कराता है।",
    bodyEn: [
      "National Career Service (NCS) is maintained by the Directorate General of Employment under the Ministry of Labour and Employment.",
      "Job seekers can create a free profile, search jobs by location, sector and qualification, find government sector vacancies, and view upcoming job fairs in their district or state.",
      "For government jobs listed on NCS, also check the recruiting organization's official notification and website before paying any fee or submitting documents.",
    ],
    bodyHi: [
      "राष्ट्रीय करियर सेवा (NCS) श्रम एवं रोजगार मंत्रालय के अंतर्गत महानिदेशालय रोजगार द्वारा संचालित है।",
      "नौकरी चाहने वाले यहां निःशुल्क प्रोफाइल बनाकर स्थान, क्षेत्र और शिक्षा योग्यता के अनुसार नौकरी खोज सकते हैं, सरकारी क्षेत्र की रिक्तियां देख सकते हैं और अपने जिले/राज्य के आगामी रोजगार मेलों की जानकारी पा सकते हैं।",
      "NCS पर दिखने वाली सरकारी नौकरियों के लिए भर्ती करने वाले संगठन की आधिकारिक सूचना और वेबसाइट से भी नियमों की पुष्टि करें — किसी भी शुल्क के भुगतान से पहले सावधानी बरतें।",
    ],
    stepsEn: [
      "Open the official NCS portal (ncs.gov.in).",
      "Click on 'Search for Jobs' → 'Jobs in Government sector' or create your free jobseeker profile.",
      "Filter jobs by state, district, educational qualification and functional area.",
      "Click on a job to read the description and apply via the official application instructions listed there.",
    ],
    stepsHi: [
      "आधिकारिक NCS पोर्टल (ncs.gov.in) खोलें।",
      "'Search for Jobs' → 'Jobs in Government sector' पर जाएं या निःशुल्क जॉबसीकर प्रोफाइल बनाएं।",
      "राज्य, जिले, शिक्षा योग्यता और विभाग के अनुसार फिल्टर लगाएं।",
      "नौकरी पर क्लिक कर विवरण पढ़ें और दिए गए आधिकारिक निर्देशों के अनुसार आवेदन करें।",
    ],
    importantInfo: [
      { labelEn: "Official Website", labelHi: "आधिकारिक वेबसाइट", value: "ncs.gov.in" },
      { labelEn: "Direct Govt Jobs Link", labelHi: "सरकारी नौकरी सीधा लिंक", value: "ncs.gov.in/job-listing?isGovernmentJob=true" },
    ],
    sourceUrl: "https://www.ncs.gov.in/",
    applyUrl: "https://www.ncs.gov.in/job-listing?isGovernmentJob=true",
    tags: ["ncs", "national career service", "government jobs", "रोजगार", "नौकरी"],
  }),
  guide({
    slug: "nta-official-results-guide",
    category: "results",
    organization: "National Testing Agency (NTA)",
    sourceName: "NTA Official Website (nta.ac.in)",
    titleEn: "Where to Check NTA Results & Scorecards — Official Guide",
    titleHi: "NTA रिजल्ट और स्कोरकार्ड कहां चेक करें — आधिकारिक गाइड",
    summaryEn:
      "NTA declares results, scorecards and final answer keys on its official exam portals and notifies result release notices on nta.ac.in — download only from official domains.",
    summaryHi:
      "NTA अपने आधिकारिक परीक्षा पोर्टलों पर परिणाम, स्कोरकार्ड और अंतिम उत्तर कुंजी घोषित करता है और nta.ac.in पर रिजल्ट जारी होने की सूचना भी देता है — केवल आधिकारिक लिंक से ही रिजल्ट डाउनलोड करें।",
    bodyEn: [
      "NTA exam results (such as JEE Main, CUET, UGC-NET, CMAT, NEET UG) are declared on the respective official exam website, often published with a result scorecard login link and a public notice.",
      "After logging in with your application number and date of birth, download your scorecard PDF and verify your name, roll number, percentile/marks and qualifying status as printed on the official document.",
      "For paper-based recruitment tests and archival results, always check the original PDF released by the conducting body rather than third-party summary tables.",
    ],
    bodyHi: [
      "NTA परीक्षाओं के परिणाम (जैसे JEE Main, CUET, UGC-NET, CMAT, NEET UG) संबंधित आधिकारिक परीक्षा वेबसाइट पर घोषित किए जाते हैं, और उनके साथ स्कोरकार्ड लॉगिन लिंक तथा आधिकारिक सूचना भी दी जाती है।",
      "Application Number और Date of Birth से लॉगिन कर अपना स्कोरकार्ड PDF डाउनलोड करें और उस पर छपा नाम, रोल नंबर, अंक/पर्सेंटाइल और पात्रता की जांच करें।",
      "पुराने और संग्रहित परिणामों के लिए परीक्षा संचालक संस्था की मूल PDF देखें, न कि तीसरे पक्ष की सारांश तालिकाओं पर ही निर्भर रहें।",
    ],
    stepsEn: [
      "Open the NTA official site (nta.ac.in) and check Latest News / Public Notices for your exam's result announcement.",
      "Open the official result link on your exam's portal (listed on nta.ac.in or the exam website).",
      "Login with your credentials and download the official scorecard PDF.",
      "Keep a printed and digital copy for counselling and document verification.",
    ],
    stepsHi: [
      "NTA की आधिकारिक वेबसाइट (nta.ac.in) पर जाकर नवीनतम सूचनाओं में अपनी परीक्षा के परिणाम की घोषणा देखें।",
      "परीक्षा के आधिकारिक पोर्टल पर दिए गए रिजल्ट लिंक को खोलें।",
      "लॉगिन कर आधिकारिक स्कोरकार्ड PDF डाउनलोड करें।",
      "काउंसलिंग और दस्तावेज सत्यापन के लिए प्रिंट और डिजिटल दोनों कॉपी सुरक्षित रखें।",
    ],
    importantInfo: [
      { labelEn: "Official Website", labelHi: "आधिकारिक वेबसाइट", value: "nta.ac.in" },
      { labelEn: "Required for Scorecard", labelHi: "स्कोरकार्ड के लिए जरूरी", value: "Application Number & Date of Birth" },
    ],
    sourceUrl: "https://nta.ac.in/",
    tags: ["result", "scorecard", "nta result", "score card", "रिजल्ट", "परिणाम"],
  }),
];

export const OFFICIAL_PORTAL_LINKS = [
  {
    name: "SSC (Staff Selection Commission)",
    nameHi: "SSC (कर्मचारी चयन आयोग)",
    url: "https://ssc.gov.in/",
    domain: "ssc.gov.in",
  },
  {
    name: "UPSC (Union Public Service Commission)",
    nameHi: "UPSC (संघ लोक सेवा आयोग)",
    url: "https://upsc.gov.in/",
    domain: "upsc.gov.in",
  },
  {
    name: "UPESSC (UP TGT/PGT & UPTET Board)",
    nameHi: "UPESSC — यूपी शिक्षा सेवा चयन आयोग (TGT/PGT/UPTET)",
    url: "https://upessc.up.gov.in/",
    domain: "upessc.up.gov.in",
  },
  {
    name: "CTET (CBSE Teacher Eligibility Test)",
    nameHi: "CTET — केंद्रीय शिक्षक पात्रता परीक्षा (CBSE)",
    url: "https://ctet.nic.in/",
    domain: "ctet.nic.in",
  },
  {
    name: "DSSSB (Delhi Teaching & Subordinate Vacancies)",
    nameHi: "DSSSB — दिल्ली शिक्षक व उप-सेवा भर्ती बोर्ड",
    url: "https://dsssb.delhi.gov.in/dsssb-vacancies",
    domain: "dsssb.delhi.gov.in",
  },
  {
    name: "NTA (National Testing Agency)",
    nameHi: "NTA (राष्ट्रीय परीक्षण एजेंसी)",
    url: "https://nta.ac.in/",
    domain: "nta.ac.in",
  },
  {
    name: "IBPS (Bank Recruitment)",
    nameHi: "IBPS (बैंक भर्ती)",
    url: "https://www.ibps.in/",
    domain: "ibps.in",
  },
  {
    name: "Railway Recruitment Board Apply",
    nameHi: "रेलवे भर्ती बोर्ड (RRB Apply)",
    url: "https://www.rrbapply.gov.in/",
    domain: "rrbapply.gov.in",
  },
  {
    name: "myScheme — All Government Schemes",
    nameHi: "myScheme — सभी सरकारी योजनाएं",
    url: "https://www.myscheme.gov.in/search",
    domain: "myscheme.gov.in",
  },
  {
    name: "National Scholarship Portal",
    nameHi: "राष्ट्रीय छात्रवृत्ति पोर्टल",
    url: "https://scholarships.gov.in/",
    domain: "scholarships.gov.in",
  },
  {
    name: "National Career Service (NCS)",
    nameHi: "राष्ट्रीय करियर सेवा (NCS)",
    url: "https://www.ncs.gov.in/",
    domain: "ncs.gov.in",
  },
  {
    name: "SBI Careers",
    nameHi: "SBI करियर (बैंक भर्ती)",
    url: "https://www.sbi.co.in/web/careers/current-openings",
    domain: "sbi.co.in",
  },
  {
    name: "CM-KAMAL Portal (UP Women Yojana)",
    nameHi: "CM Kamal योजना पोर्टल (उत्तर प्रदेश)",
    url: "https://cmkamal.up.gov.in/",
    domain: "cmkamal.up.gov.in",
  },
  {
    name: "Mukhyamantri Kanya Sumangala Yojana Portal (UP)",
    nameHi: "कन्या सुमंगला योजना पोर्टल (उत्तर प्रदेश)",
    url: "https://mksy.up.gov.in/women_welfare/",
    domain: "mksy.up.gov.in",
  },
  {
    name: "Ayushman Beneficiary Portal (PM-JAY)",
    nameHi: "आयुष्मान लाभार्थी पोर्टल (PM-JAY)",
    url: "https://beneficiary.nha.gov.in/",
    domain: "beneficiary.nha.gov.in",
  },
  {
    name: "Press Information Bureau (PIB)",
    nameHi: "प्रेस सूचना ब्यूरो (PIB)",
    url: "https://www.pib.gov.in/",
    domain: "pib.gov.in",
  },
];
