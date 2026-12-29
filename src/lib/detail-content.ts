import type { CategoryId, Lang, UpdateItem } from "./types";
import { formatDate } from "./i18n";
import { GUIDES } from "./guides";

export interface CuratedGuideFacts {
  verifiedDirect: boolean;
  eligibilityEn: string[];
  eligibilityHi: string[];
  documentsEn: string[];
  documentsHi: string[];
}

/**
 * Verified eligibility & document facts for curated guides.
 * - verifiedDirect: true  -> read directly from official portal form / PIB release in Dec 2026
 * - verifiedDirect: false -> standard published scheme/portal rules; confirm latest cut-off dates & rules on official portal
 */
export const GUIDE_CURATED: Record<string, CuratedGuideFacts> = {
  "cm-kamal-yojana-apply-status-guide": {
    verifiedDirect: true,
    eligibilityHi: [
      "उत्तर प्रदेश की निवासी महिला होनी चाहिए और उसका नाम उत्तर प्रदेश की विधानसभा की वोटर लिस्ट में अंकित होना चाहिए (पोर्टल फॉर्म की अनिवार्य स्व-घोषणा)।",
      "आवेदक महिला या उसके पति इनकम टैक्स दाता नहीं होने चाहिए (पोर्टल फॉर्म की अनिवार्य स्व-घोषणा)।",
      "आवेदक स्वयं अथवा उसके परिवार का कोई सदस्य किसी सरकारी सेवा (केंद्र/राज्य सरकार, उनके सार्वजनिक उपक्रम या स्थानीय निकाय) में नियमित कार्यरत नहीं होना चाहिए (पोर्टल फॉर्म की अनिवार्य स्व-घोषणा)।",
      "आवेदक स्वयं किसी सरकारी विभाग में संविदा / आउटसोर्सिंग / मानदेय के आधार पर कार्यरत नहीं होनी चाहिए (पोर्टल फॉर्म की अनिवार्य स्व-घोषणा)।",
      "पोर्टल फॉर्म में ग्रामीण/शहरी क्षेत्र, जनपद, तहसील, ब्लॉक, ग्राम पंचायत/ग्राम (या शहरी क्षेत्र का नाम), वैवाहिक स्थिति (विवाहित/अविवाहित/तलाकशुदा/विधवा), वर्ग (सामान्य/OBC/SC/ST/EWS) और काम करने के लिए सेक्टर/व्यवसाय चुनना होता है।",
      "वोटर पहचान के लिए फॉर्म में तीन विकल्प हैं: EPIC नंबर उपलब्ध है, फॉर्म-6 की पंजीकरण संख्या उपलब्ध है, या दोनों उपलब्ध नहीं हैं — पोर्टल की पहली स्क्रीन पर उपलब्ध विकल्प चुनें। निर्धारित पात्रता शर्तें विस्तार/बदलाव के लिए आधिकारिक निर्देश जारी होने पर पोर्टल पर अपडेट होते हैं।",
    ],
    eligibilityEn: [
      "The applicant must be a resident woman of Uttar Pradesh whose name is enrolled in the voter list of the Uttar Pradesh Legislative Assembly (mandatory self-declaration on the official portal form).",
      "Neither the applicant nor her husband should be an income-tax payer (mandatory self-declaration on the official portal form).",
      "Neither the applicant herself nor any family member should be in regular government service — Central/State Government, public undertakings (PSUs), or local bodies (mandatory self-declaration on the official portal form).",
      "The applicant must not herself be working in a government department on contract, outsourcing, or honorarium (मानदेय) basis (mandatory self-declaration on the official portal form).",
      "The portal form asks for area type (Rural/Urban), district, tehsil, block, gram panchayat/village (or urban locality name), marital status (married/unmarried/divorced/widow), category (General/OBC/SC/ST/EWS), and preferred sector/business to work in.",
      "For voter identification the form offers three options: EPIC number available, Form-6 registration number available, or neither available — choose the option applicable to you on the portal. Check the portal for any updated official guidelines on eligibility cut-offs.",
    ],
    documentsHi: [
      "आधार कार्ड (12 अंक का आधार नंबर) — पोर्टल पर UIDAI आधार eKYC की सहमति देनी होती है और मोबाइल OTP से सत्यापन होता है।",
      "वोटर ID कार्ड (EPIC नंबर) या वोटर पंजीकरण फॉर्म-6 की पंजीकरण संख्या / रसीद (उत्तर प्रदेश सरकार के प्रेस विज्ञप्ति में आधार व वोटर ID/फॉर्म-6 रसीद को मुख्य पहचान दस्तावेज़ बताया गया है)।",
      "आधार से लिंक/सक्रिय मोबाइल नंबर (OTP और आवेदन सूचनाओं के लिए)।",
      "बैंक खाते का विवरण (DBT द्वारा ₹10,000 + ₹10,000 किस्तें सीधे बैंक खाते में जमा होती हैं — खाता सक्रिय और आधार से लिंक होना चाहिए)।",
      "पोर्टल के 5-चरणीय ऑनलाइन आवेदन सूचना में फैमिली ID, पता विवरण और eSign का उल्लेख है — आवेदन के अगले चरणों में पोर्टल पर मांगे गए विवरण/दस्तावेज़ पूरे करें।",
    ],
    documentsEn: [
      "Aadhaar Card (12-digit Aadhaar number) — UIDAI Aadhaar eKYC consent and mobile OTP verification are required on the portal.",
      "Voter ID card (EPIC number) OR Form-6 registration/receipt number (UP government press releases specify Aadhaar and Voter ID / Form-6 receipt as the primary identity documents).",
      "Active mobile number (linked to Aadhaar for OTP and application alerts).",
      "Bank account details (DBT instalments of ₹10,000 + ₹10,000 are credited directly to the beneficiary's bank account — keep account active and Aadhaar-seeded).",
      "The portal describes a 5-step online application mentioning Voter ID, Aadhaar eKYC, Family ID (परिवार पहचान पत्र), address and eSign — complete the exact fields/documents requested on each step of the portal.",
    ],
  },
  "ayushman-card-drive-vay-vandana-50-crore": {
    verifiedDirect: true,
    eligibilityHi: [
      "SECC 2011 के आधार पर ग्रामीण क्षेत्रों की निर्धारित पात्रता श्रेणियाँ (जैसे निर्धारित आवासीय/आर्थिक स्थिति वाले परिवार) और शहरी क्षेत्रों की 11 निर्धारित व्यवसायिक/श्रम श्रेणियाँ — यह करीब 12 करोड़ परिवारों (देश की निचली 40% आबादी) को कवर करता है (PIB 22 दिसंबर 2026)।",
      "अखिल भारतीय आवासीय आवंटन वाले समूह जो SECC में नहीं हैं लेकिन वर्तमान RSBY सूची में शामिल हैं।",
      "मार्च 2024 से: सक्रिय ASHA कार्यकर्ताओं, आंगनवाड़ी कार्यकर्ताओं (AWW) और आंगनवाड़ी सहायिकाओं (AWH) के परिवार (PIB)।",
      "अक्टूबर 2024 से Ayushman Vay Vandana (AB PM-JAY 70+): 70 वर्ष या उससे अधिक आयु के सभी वरिष्ठ नागरिक — आय या सामाजिक-आर्थिक स्थिति की परवाह किए बिना — पात्र हैं (PIB 6 दिसंबर 2026)।",
      "यदि 70+ वरिष्ठ नागरिक पहले से किसी AB-PMJAY कवर वाले परिवार में है, तो उसे प्रति वर्ष अतिरिक्त ₹5 लाख तक का साझा टॉप-अप कवर मिलता है। यदि परिवार के अन्य सदस्य मूल पारिवारिक कवर का उपयोग कर लें, तब भी वरिष्ठ नागरिक का टॉप-अप उपलब्ध रहता है (PIB 29 दिसंबर 2026)।",
      "जो 70+ वरिष्ठ नागरिक पहले से PM-JAY में शामिल नहीं हैं, वे अपना अलग Vay Vandana आयुष्मान कार्ड बनवा सकते हैं। इसके लिए आयु प्रमाण और पहचान सत्यापन (eKYC) आवश्यक है।",
    ],
    eligibilityEn: [
      "Families covered under SECC 2011 rural deprivation criteria and 11 identified urban occupational categories — covering around 12 crore families (bottom 40% of India's population) as stated by PIB on 22 December 2026.",
      "Families enrolled under RSBY who are not captured in SECC (as per PM-JAY inclusion provisions).",
      "From March 2024: families of active ASHA workers, Anganwadi Workers (AWW) and Anganwadi Helpers (AWH) (per PIB).",
      "From October 2024 — Ayushman Vay Vandana (AB PM-JAY for 70+): all senior citizens aged 70 years and above, irrespective of socio-economic status or income (PIB, 6 December 2026).",
      "For seniors aged 70+ in existing AB-PMJAY-covered families, an additional top-up cover of up to ₹5 lakh per year is provided on a family basis — and remains available for seniors' treatment even if other family members use up the base family wallet (PIB, 29 December 2026).",
      "Seniors aged 70+ who are not already PM-JAY beneficiaries can get a separate Vay Vandana Ayushman Card; age proof and eKYC verification are required during enrolment.",
    ],
    documentsHi: [
      "आधार कार्ड / पहचान प्रमाण (आयु और पहचान सत्यापन के लिए — Vay Vandana के लिए 70+ आयु सिद्ध करना आवश्यक)।",
      "राशन कार्ड / परिवार पहचान संख्या / परिवार ID (परिवार सदस्यों को खोजने और जोड़ने के लिए, जहाँ लागू हो)।",
      "पंजीकृत मोबाइल नंबर (लॉगिन OTP और eKYC सत्यापन के लिए)।",
      "eKYC हेतु Aadhaar OTP / बायोमेट्रिक सत्यापन और पासपोर्ट साइज फोटो (पोर्टल/App पर eKYC प्रक्रिया के अनुसार)।",
      "70+ वरिष्ठ नागरिकों के लिए आयु का प्रमाण (आधार पर जन्म तिथि या मान्य आयु दस्तावेज़ — पोर्टल/Ayushman App के eKYC चरण के अनुसार)।",
    ],
    documentsEn: [
      "Aadhaar card / valid identity proof (for identity and age verification — proof of 70+ age is required for Vay Vandana).",
      "Ration card / Family ID / family identification number (to search and add family members, wherever applicable).",
      "Registered mobile number (for login OTP and eKYC verification).",
      "eKYC verification (Aadhaar OTP / biometric authentication as available on the portal or Ayushman App) and beneficiary photograph.",
      "Age proof for 70+ senior citizens (date of birth on Aadhaar or valid age document as required during the portal/Ayushman App eKYC step).",
    ],
  },
  "ayushman-bharat-pmjay-card-guide": {
    verifiedDirect: true,
    eligibilityHi: [
      "SECC 2011 के अनुसार ग्रामीण एवं शहरी पात्र परिवार (निचली 40% आबादी / लगभग 12 करोड़ परिवार — PIB)।",
      "70 वर्ष या अधिक आयु के सभी वरिष्ठ नागरिक (Vay Vandana — आय से असंबंधित)।",
      "अक्टूबर 2024 से पहले पंजीकृत RSBY लाभार्थी परिवार, और PIB द्वारा उल्लिखित अन्य विशेष श्रेणियाँ (ASHA/AWW/AWH परिवार)।",
      "परिवार में किसी सदस्य की आयु की ऊपरी सीमा या परिवार के आकार की सीमा PM-JAY में नहीं है (परिवार वृद्धि परिवार के सदस्यों पर लागू — मुख्य परिवार सूची में नाम होना चाहिए या पात्र नए श्रेणी में पंजीकरण कराना हो)।",
    ],
    eligibilityEn: [
      "Eligible families from SECC 2011 rural and urban criteria (bottom 40% of population / ~12 crore families — PIB).",
      "All senior citizens aged 70 years and above under Ayushman Vay Vandana, irrespective of income.",
      "Pre-existing RSBY beneficiary families enrolled prior to SECC transition, and notified special categories (such as families of ASHA/AWW/AWH workers per PIB).",
      "PM-JAY has no cap on family size or age of family members once covered; beneficiaries must be found in the official PM-JAY beneficiary database or enrolled under an active eligible category (such as 70+ Vay Vandana).",
    ],
    documentsHi: [
      "आधार कार्ड (eKYC और पहचान सत्यापन के लिए)।",
      "राशन कार्ड / Family ID (परिवार खोजने के लिए)।",
      "पंजीकृत मोबाइल नंबर (OTP लॉगिन के लिए)।",
      "eKYC हेतु बायोमेट्रिक/OTP सत्यापन और फोटो।",
      "70+ वरिष्ठ नागरिकों के लिए आयु प्रमाण (Vay Vandana कार्ड के लिए)।",
    ],
    documentsEn: [
      "Aadhaar card (for eKYC and identity verification).",
      "Ration card / Family ID (to locate family in beneficiary search).",
      "Registered mobile number (for OTP login).",
      "Biometric/OTP eKYC authentication and beneficiary photograph.",
      "Age proof for senior citizens aged 70+ (for Vay Vandana card).",
    ],
  },
  "pm-kisan-samman-nidhi-guide": {
    verifiedDirect: false,
    eligibilityHi: [
      "भारतीय नागरिक किसान परिवार जिसके नाम पर कृषि योग्य भूमि का रिकॉर्ड (landholding record) हो।",
      "परिवार के सदस्य (पति, पत्नी और अविवाहित बच्चे) स्वयं और मिलकर केवल एक बार ₹6,000 वार्षिक सहायता ले सकते हैं।",
      "लाभार्थी का नाम राज्य/केंद्र शासित प्रदेश के भूमि रिकॉर्ड (Land Records) में दर्ज होना चाहिए और eKYC पूरी होनी चाहिए।",
      "सामान्यतः असमर्थ परिवार — आयकर दाता, सरकारी कर्मचारी/पदाधिकारी (निर्धारित पदों को छोड़कर), पेंशनधारी (निर्धारित श्रेणियों को छोड़कर) — पात्र नहीं होते; सटीक अपवर्जन सूची आधिकारिक दिशा-निर्देशों में देखें।",
    ],
    eligibilityEn: [
      "Farmer families with cultivable land records in their name in the land records of the State/UT.",
      "A family (husband, wife and minor/unmarried children as per scheme definition) can receive only one benefit of ₹6,000 per year.",
      "Beneficiary name must be in land records and mandatory eKYC must be completed.",
      "Certain categories — such as income-tax payers and specified serving/retired government officials — are generally excluded under scheme rules; verify exact exclusions on pmkisan.gov.in.",
    ],
    documentsHi: ["आधार कार्ड", "भूमि रिकॉर्ड (खतौनी/भू-राजस्व रसीद)", "बैंक पासबुक (आधार से लिंक खाता)", "मोबाइल नंबर (OTP/eKYC के लिए)"],
    documentsEn: ["Aadhaar Card", "Land ownership/land record document (Khatauni)", "Bank passbook (Aadhaar-linked account for DBT)", "Mobile number for OTP/eKYC"],
  },
  "pm-awas-yojana-urban-guide": {
    verifiedDirect: false,
    eligibilityHi: [
      "शहरी क्षेत्रों में EWS / LIG / MIG श्रेणी के आवासहीन परिवार (निर्धारित वार्षिक पारिवारिक आय सीमा के भीतर)।",
      "आवेदक के परिवार के नाम पर पूरे देश में कोई पक्का मकान नहीं होना चाहिए।",
      "पात्रता के लिए आय प्रमाण और निवास प्रमाण आवश्यक होते हैं; आधार कार्ड आवश्यक पहचान है।",
    ],
    eligibilityEn: [
      "Urban households in EWS, LIG and MIG income categories within notified annual family income limits.",
      "The beneficiary family must not own a pucca house anywhere in India.",
      "Aadhaar-based identification, income proof and residence proof are generally required.",
    ],
    documentsHi: ["आधार कार्ड", "आय प्रमाण पत्र", "निवास/स्थानीय पता प्रमाण", "बैंक पासबुक", "पासपोर्ट फोटो"],
    documentsEn: ["Aadhaar Card", "Income Certificate", "Residence/Domicile proof", "Bank passbook", "Passport-size photograph"],
  },
  "pm-ujjwala-yojana-guide": {
    verifiedDirect: false,
    eligibilityHi: [
      "18 वर्ष या उससे अधिक आयु की महिला (परिवार की महिला सदस्य के नाम पर पंजीकरण)।",
      "गरीबी रेखा से नीचे (SECC/AAY या राज्य द्वारा सूचीबद्ध) परिवार या निर्धारित पात्र श्रेणियों से संबंधित परिवार।",
      "परिवार के नाम पर पहले से कोई LPG कनेक्शन नहीं होना चाहिए।",
    ],
    eligibilityEn: [
      "Adult woman (18 years or above) belonging to the household — connection is issued in her name.",
      "Families belonging to notified beneficiary categories (BPL/SECC/AAY/PM-JAY etc. as notified by MoPNG).",
      "No existing LPG connection in the name of any household member.",
    ],
    documentsHi: ["आधार कार्ड", "राशन कार्ड (यदि मांगा जाए)", "पासपोर्ट साइज फोटो", "बैंक पासबुक (सब्सिडी/DBT के लिए)", "पहचान व निवास प्रमाण"],
    documentsEn: ["Aadhaar Card", "Ration Card (where required)", "Passport-size photograph", "Bank passbook (for DBT)", "Address/ID proof"],
  },
  "atal-pension-yojana-guide": {
    verifiedDirect: false,
    eligibilityHi: [
      "18 से 40 वर्ष की आयु के बीच के भारतीय नागरिक (निर्धारित नियमों के अनुसार)।",
      "60 वर्ष की आयु पूरी होने तक निरंतर योगदान करने हेतु सक्रिय बचत बैंक खाता आवश्यक।",
    ],
    eligibilityEn: [
      "Indian citizens aged between 18 and 40 years (as per scheme rules).",
      "A savings bank/post-office bank account to make regular contributions until age 60.",
    ],
    documentsHi: ["आधार कार्ड", "बैंक पासबुक", "मोबाइल नंबर", "पासपोर्ट साइज फोटो (बैंक स्लिप भरते समय)"],
    documentsEn: ["Aadhaar Card", "Bank passbook", "Mobile number", "Passport-size photo (for enrolment slip)"],
  },
  "pradhan-mantri-mudra-yojana-guide": {
    verifiedDirect: false,
    eligibilityHi: [
      "गैर-कृषि लघु/सूक्ष्म उद्यम — निर्माण, विनिर्माण, व्यापार या सेवा क्षेत्र में व्यवसाय शुरू करने या बढ़ाने वाले उद्यमी।",
      "शिशु, किशोर, तरुण (और योग्यता अनुसार तरुण प्लस) श्रेणी के अनुसार ऋण सीमा बैंक/MFI की मूल्यांकन प्रक्रिया पर निर्भर करती है।",
      "ऋण सरकारी सब्सिडी राशि नहीं है — यह बैंक/वित्तीय संस्थान द्वारा वापस करने योग्य ऋण है।",
    ],
    eligibilityEn: [
      "Micro/small non-farm business enterprises in manufacturing, trading or service sector starting or expanding operations.",
      "Loan sanction under Shishu / Kishore / Tarun categories is subject to bank/MFI appraisal of business plan and repayment capacity.",
      "MUDRA loan is a repayable loan from banks/NBFCs/MFIs, not a subsidy grant.",
    ],
    documentsHi: ["आधार / पहचान प्रमाण", "पता प्रमाण", "बैंक स्टेटमेंट (पिछले 6 माह, यदि खाता है)", "व्यवसाय योजना / उद्यम विवरण", "जाति/श्रेणी प्रमाण (यदि छूट हेतु लागू)"],
    documentsEn: ["Aadhaar / ID proof", "Address proof", "Bank statement (if account exists)", "Business plan / enterprise details", "Category certificate (if applicable)"],
  },
  "national-scholarship-portal-guide": {
    verifiedDirect: false,
    eligibilityHi: [
      "मान्यता प्राप्त स्कूल/कॉलेज/विश्वविद्यालय में नियमित पढ़ाई कर रहे छात्र (विदेश में अध्ययन हेतु अलग योजनाओं की शर्तें लागू)।",
      "प्रत्येक छात्रवृत्ति योजना की अपनी शैक्षणिक योग्यता (कक्षा/कोर्स), न्यूनतम अंक, पारिवारिक वार्षिक आय सीमा और श्रेणी नियम होते हैं।",
      "पंजीकरण के लिए One Time Registration (OTR) और Aadhaar/eKYC व संस्था सत्यापन अनिवार्य है।",
    ],
    eligibilityEn: [
      "Students enrolled in recognised schools/colleges/universities in India (scheme-specific provisions apply).",
      "Each scholarship scheme under NSP has its own class/course requirement, minimum marks, annual family income ceiling and category rules.",
      "One-Time Registration (OTR), Aadhaar/eKYC and institution verification are required.",
    ],
    documentsHi: ["आधार कार्ड / आधार Enrollment नंबर (नियमानुसार)", "पिछली कक्षा की मार्कशीट", "आय प्रमाण पत्र", "जाति/श्रेणी प्रमाण पत्र (यदि लागू)", "बैंक पासबुक (छात्र के नाम से, IFSC सहित)", "निवास प्रमाण पत्र (यदि मांगा जाए)"],
    documentsEn: ["Aadhaar card (as per scheme rules)", "Previous year's mark sheet", "Income certificate", "Caste/category certificate (if applicable)", "Bank passbook in student's name with IFSC", "Domicile certificate (if required)"],
  },
  "e-shram-card-registration-guide": {
    verifiedDirect: false,
    eligibilityHi: [
      "अनौपचारिक क्षेत्र में काम करने वाले श्रमिक — घरेलू श्रमिक, स्व-रोजगार, मज़दूर, ठेका श्रमिक आदि (सामान्यतः आयु 16–59 वर्ष)।",
      "जो व्यक्ति EPFO/ESIC जैसी संगठित क्षेत्र की योजनाओं के सदस्य नहीं हैं (पोर्टल पर पात्रता जांच का उल्लेख है)।",
    ],
    eligibilityEn: [
      "Workers in the unorganised sector — home-based workers, self-employed persons, daily wage workers, contract workers etc. (generally age 16–59).",
      "Not a member of EPFO/ESIC as per the e-Shram self-declaration criteria.",
    ],
    documentsHi: ["आधार कार्ड", "आधार से लिंक मोबाइल नंबर", "बैंक खाता (पासबुक / IFSC विवरण)", "राशन कार्ड (वैकल्पिक/परिवार विवरण हेतु)"],
    documentsEn: ["Aadhaar Card", "Mobile number linked with Aadhaar", "Bank account details / passbook", "Ration card (optional family detail)"],
  },
  "mgnrega-job-card-guide": {
    verifiedDirect: false,
    eligibilityHi: [
      "ग्रामीण क्षेत्र के परिवार जो अकुशल भौतिक श्रम के लिए स्वेच्छा से मांग करते हैं।",
      "वयस्क (18 वर्ष या अधिक) परिवार के सदस्य मनरेगा रोजगार कार्ड हेतु पंजीकरण करा सकते हैं।",
    ],
    eligibilityEn: [
      "Adult members (18 years and above) of rural households willing to do unskilled manual labour.",
      "Job card is issued by the Gram Panchayat after verification under MGNREGA.",
    ],
    documentsHi: ["पहचान प्रमाण (आधार/वोटर ID)", "निवास प्रमाण", "जाति प्रमाण (यदि लागू)", "पासपोर्ट फोटो (परिवार के वयस्क सदस्यों के)"],
    documentsEn: ["Photo ID (Aadhaar/Voter ID)", "Residence proof", "Caste certificate (if applicable)", "Passport photographs of adult household members"],
  },
  "pm-surya-ghar-muft-bijli-guide": {
    verifiedDirect: false,
    eligibilityHi: [
      "भारतीय नागरिक जिसके नाम पर बिजली कनेक्शन हो और जिसकी छत सूर्य ऊर्जा पैनल लगाने के योग्य हो।",
      "उपयुक्त बिजली उपभोक्ता (सरकारी/सहायता वाले अन्य सौर संबंधी कनेक्शन पर निर्धारित नियम लागू)।",
    ],
    eligibilityEn: [
      "Indian citizen in whose name the electricity connection is registered, with a rooftop suitable for solar panel installation.",
      "Must apply on the official National Portal for Rooftop Solar (pmsuryaghar.gov.in) and select empanelled vendor only through official channels.",
    ],
    documentsHi: ["आधार कार्ड", "बिजली बिल (उपभोक्ता संख्या)", "बैंक पासबुक / रद्द चेक", "मोबाइल नंबर व ईमेल"],
    documentsEn: ["Aadhaar Card", "Electricity bill (consumer account number)", "Bank passbook / cancelled cheque", "Mobile number and email ID"],
  },
  "pm-vishwakarma-yojana-guide": {
    verifiedDirect: false,
    eligibilityHi: [
      "पोर्टल पर सूचीबद्ध पारंपरिक शिल्प/हस्तकला (जैसे बढ़ई, बढ़ईगीरी, कुम्हार, लोहार, सुनार, दर्ज़ी, नाई, मोची आदि) में काम करने वाले शिल्पकार और कारीगर।",
      "सामान्यतः 18 वर्ष या अधिक आयु के व्यक्ति, जो परिवार में एक ही सदस्य के रूप में पंजीकरण करता हो।",
    ],
    eligibilityEn: [
      "Artisans and craftspeople working with hands/tools in the 18 traditional trades listed on pmvishwakarma.gov.in.",
      "Generally applicants aged 18+ with one registration per family, subject to official eligibility rules.",
    ],
    documentsHi: ["आधार कार्ड", "राशन कार्ड (परिवार विवरण हेतु)", "बैंक पासबुक", "मोबाइल नंबर", "व्यवसाय/वृत्ति का विवरण"],
    documentsEn: ["Aadhaar Card", "Ration card (family details)", "Bank passbook", "Mobile number", "Details of trade/craft practised"],
  },
  "pm-jan-dhan-yojana-guide": {
    verifiedDirect: false,
    eligibilityHi: [
      "भारतीय नागरिक जिनके पास कोई बैंक खाता नहीं है (बाल खातों और नाबालिग नियमों के लिए बैंक नियम देखें)।",
      "न्यूनतम शेष राशि शून्य (Zero Balance) खाता खुलवाने की सुविधा।",
    ],
    eligibilityEn: [
      "Indian citizens without an existing bank account (minor account rules apply per bank KYC guidelines).",
      "Accounts can be opened with zero balance under financial inclusion norms.",
    ],
    documentsHi: ["आधार कार्ड (या निर्धारित पहचान प्रमाण)", "पासपोर्ट साइज फोटो", "पता प्रमाण (यदि आधार से अलग पता हो)", "मोबाइल नंबर (यदि उपलब्ध)"],
    documentsEn: ["Aadhaar card or officially permitted KYC document", "Passport-size photograph", "Address proof (if different from Aadhaar)", "Mobile number (if available)"],
  },
  "myscheme-official-portal-guide": {
    verifiedDirect: false,
    eligibilityHi: [
      "myScheme एक खोज व खोज-इंजन पोर्टल है — यह केंद्र और राज्य सरकार की सैकड़ों योजनाओं के आधिकारिक लिंक व सारांश दिखाता है।",
      "किसी विशिष्ट योजना की पात्रता उस योजना के संबंधित मंत्रालय/विभाग के नियमों पर निर्भर करती है — myScheme पर 'Scheme Details' व 'Eligibility' टैब देखें और अंतिम आवेदन उस योजने के आधिकारिक पोर्टल पर करें।",
    ],
    eligibilityEn: [
      "myScheme is a discovery portal listing hundreds of Central and State schemes with eligibility tags and official application links.",
      "Eligibility for any specific scheme depends on that scheme's nodal Ministry/Department rules — check the Eligibility tab on myScheme and verify on the scheme's own official portal before applying.",
    ],
    documentsHi: ["सामान्यतः आधार कार्ड", "बैंक पासबुक (DBT योजनाओं के लिए)", "आय/जाति/निवास प्रमाण पत्र (योजना के अनुसार)", "शैक्षणिक या भूमि दस्तावेज़ (योजना के अनुसार)"],
    documentsEn: ["Aadhaar card (commonly)", "Bank passbook (for DBT schemes)", "Income/caste/domicile certificates (as per scheme)", "Educational or land records (as per scheme)"],
  },
  "india-post-sukanya-samriddhi-guide": {
    verifiedDirect: false,
    eligibilityHi: [
      "10 वर्ष से कम आयु की बालिका के नाम से उसके माता-पिता या कानूनी अभिभावक द्वारा खाता खोला जा सकता है।",
      "एक बालिका के नाम पर केवल एक खाता और एक परिवार में अधिकतम दो बालिकाओं के खाते (जुड़वाँ बच्चों के नियमों के अधीन) खोले जा सकते हैं।",
    ],
    eligibilityEn: [
      "Account can be opened in the name of a girl child below 10 years of age by parents or legal guardian.",
      "Only one account per girl child, and up to two accounts per family (subject to twin/multiple birth provisions under rules).",
    ],
    documentsHi: ["बालिका का जन्म प्रमाण पत्र", "माता-पिता/अभिभावक का आधार या पहचान प्रमाण", "पता प्रमाण", "फोटो (पोस्ट ऑफिस फॉर्म के अनुसार)"],
    documentsEn: ["Birth certificate of the girl child", "Parent/guardian Aadhaar or photo ID", "Address proof", "Photographs as required by India Post form"],
  },
  "upsc-official-application-portal-guide": {
    verifiedDirect: false,
    eligibilityHi: [
      "परीक्षा के अनुसार पात्रता अलग है — जैसे सिविल सेवा (IAS/IPS) में स्नातक, CDS/NDA में निर्धारित शैक्षणिक योग्यता और आयु/लिंग/वैवाहिक स्थिति नियम।",
      "आयु सीमा, प्रयासों की संख्या और छूट (OBC/SC/ST/PwD/Ex-Servicemen) केवल संबंधित UPSC परीक्षा की आधिकारिक सूचना में दिए गए नियमों से तय होती है।",
      "पंजीकरण के लिए UPSC OTR (One Time Registration) और निर्धारित विंडो में विस्तृत आवेदन फॉर्म भरना आवश्यक है।",
    ],
    eligibilityEn: [
      "Eligibility varies by examination — e.g. graduation for Civil Services, specific degree/age/marital-status rules for CDS/NDA and Engineering Services.",
      "Age limits, number of attempts and relaxations (OBC/SC/ST/PwD/Ex-Servicemen) are governed strictly by that examination's official UPSC notification.",
      "UPSC One-Time Registration (OTR) on upsconline.nic.in and detailed application within the notified window are required.",
    ],
    documentsHi: ["पहचान प्रमाण (आधार/पैन/पासपोर्ट/वोटर ID आदि निर्धारित ID)", "स्नातक/शैक्षणिक प्रमाण पत्र (पात्रता तिथि अनुसार)", "स्कैन किया फोटो व हस्ताक्षर", "आयु प्रमाण (10वीं प्रमाण पत्र)", "श्रेणी/EWS/PwD प्रमाण पत्र (यदि लागू)"],
    documentsEn: ["Valid photo ID (as specified in UPSC notice)", "Degree/educational certificates (qualification by crucial date)", "Scanned photograph & signature", "Date of birth proof (Class 10 certificate)", "Caste/EWS/PwD certificates (if claiming relaxation)"],
  },
  "how-to-download-nta-admit-card": {
    verifiedDirect: false,
    eligibilityHi: [
      "जिन अभ्यर्थियों ने संबंधित NTA परीक्षा (CUET, JEE, NEET, UGC NET, CMAT आदि) के लिए सफल आवेदन और शुल्क भुगतान किया है।",
      "प्रवेश पत्र डाउनलोड करने के लिए आवेदन संख्या (Application Number) और पासवर्ड/जन्म तिथि आवश्यक होती है।",
      "कई परीक्षाओं में पहले Exam City Intimation Slip जारी होती है और उसके बाद Admit Card — दोनों को भ्रमित न करें।",
    ],
    eligibilityEn: [
      "Candidates who successfully submitted the application form and paid the required fee for the respective NTA examination.",
      "Application Number and Password/Date of Birth are required to log in and download.",
      "For several NTA exams an Advance Exam City Intimation Slip is released before the actual Admit Card — both are different documents.",
    ],
    documentsHi: ["Application Number", "Password / Date of Birth", "परीक्षा केंद्र पर: मुद्रित Admit Card + मूल फोटो पहचान पत्र + निर्धारित फोटो"],
    documentsEn: ["Application Number", "Password / Date of Birth", "For exam day: printed Admit Card + original photo ID + photographs as instructed"],
  },
  "ibps-official-recruitment-guide": {
    verifiedDirect: false,
    eligibilityHi: [
      "IBPS भर्ती (PO/MT, Clerk/CSA, SO, RRB) के लिए आवेदक के पास पात्रता तिथि तक मान्यता प्राप्त विश्वविद्यालय से स्नातक (या विज्ञापित पोस्ट की योग्यता) होनी चाहिए।",
      "आयु सीमा, कंप्यूटर जानकारी/भाषा दक्षता और स्थानीय भाषा की शर्तें पद के अनुसार अलग होती हैं — संबंधित वर्ष के IBPS विज्ञापन (CRP नंबर) में देखें।",
      "ऑनलाइन आवेदन, आयोग/बैंक द्वारा निर्धारित शुल्क और Preliminary + Mains चरण होते हैं।",
    ],
    eligibilityEn: [
      "Degree from a recognised university as on the crucial date specified in the respective IBPS CRP notification (or post-specific qualification).",
      "Age limits, computer literacy and local language proficiency requirements differ by post (PO, CSA/Clerk, SO, RRB) — verify in the official advertisement.",
      "Online application within the registration window with fee payment is mandatory to appear in Prelims/Mains.",
    ],
    documentsHi: ["स्कैन फोटो व हस्ताक्षर (IBPS निर्धारित आकार)", "बायां अंगूठा चिह्न व हाथ से लिखा शपथ पत्र (IBPS निर्देशानुसार)", "स्नातक मार्कशीट/डिग्री प्रमाण", "श्रेणी/EWS/PwD प्रमाण (यदि लागू)", "शुल्क भुगतान हेतु UPI/Debit Card/Net Banking"],
    documentsEn: ["Scanned photo & signature (IBPS specified dimensions)", "Left thumb impression & handwritten declaration (as per IBPS format)", "Graduation marksheet/degree certificate", "Category/EWS/PwD certificates (if applicable)", "UPI/Debit Card/Net Banking for fee payment"],
  },
  "national-career-service-portal-guide": {
    verifiedDirect: false,
    eligibilityHi: [
      "रोजगार की तलाश करने वाले भारतीय नागरिक (नौकरी चाहने वाले) और नियोक्ता (नौकरी देने वाले संगठन)।",
      "पोर्टल पर सूचीबद्ध प्रत्येक नौकरी/जॉब फेयर की अपनी शैक्षणिक योग्यता, आयु, अनुभव और आवेदन समय सीमा होती है — नियोक्ता के विवरण को सत्यापित करें।",
    ],
    eligibilityEn: [
      "Indian citizens seeking employment, and employers looking to register vacancies or participate in job fairs.",
      "Each vacancy listed on NCS has employer-specific qualification, age, experience and application-deadline requirements — read employer details carefully.",
    ],
    documentsHi: ["बायोडेटा / सीवी (Resume)", "शैक्षणिक प्रमाण पत्र व अनुभव प्रमाण", "आधार / पहचान प्रमाण", "मोबाइल नंबर व ईमेल ID"],
    documentsEn: ["Updated Resume / CV", "Educational and experience certificates", "Aadhaar / photo ID", "Mobile number and email ID"],
  },
  "nta-official-results-guide": {
    verifiedDirect: false,
    eligibilityHi: [
      "जिन अभ्यर्थियों ने संबंधित NTA परीक्षा के उस चरण (परीक्षा तिथि/शिफ्ट) में प्रतिभाग किया था।",
      "स्कोरकार्ड/परिणाम देखने के लिए Application Number और Password / DOB आवश्यक होता है।",
      "NTA Score, Percentile और Rank अलग-अलग होते हैं — अपने परिणाम PDF में सूचित निर्देश पढ़ें।",
    ],
    eligibilityEn: [
      "Candidates who appeared in the respective examination shift/session conducted by NTA.",
      "Application Number and Password/Date of Birth are generally required to view individual scorecards.",
      "NTA Score, Percentile and Rank are distinct — read the official result information brochure for exact normalization/marks meaning.",
    ],
    documentsHi: ["Application Number", "Password या Date of Birth", "परिणाम घोषित होने पर स्कोरकार्ड PDF सुरक्षित करें"],
    documentsEn: ["Application Number", "Password or Date of Birth", "Save/download the official scorecard PDF once declared"],
  },
};

export interface PdfBucketView {
  title: string;
  items: string[];
  note?: string;
}

export interface DateRow {
  label: string;
  value: string;
  highlight?: "amber" | "red" | "default";
}

export interface DetailContent {
  lang: Lang;
  overviewContext: string;
  overviewExtra: string[];
  officialBodyParagraphs: string[];
  officialBodyNote?: string;
  eligibilityOfficial: string[];
  eligibilityOfficialSource: string;
  eligibilityGeneral: string[];
  eligibilityGeneralNote: string;
  documentsOfficial: string[];
  documentsOfficialNote?: string;
  documentsGeneral: string[];
  documentsGeneralNote: string;
  processSteps: string[];
  processIsGeneral: boolean;
  processNotes: string[];
  pdfProcessAndHelp: PdfBucketView[];
  datesRows: DateRow[];
  feeLines: string[];
  stagesFlow: string[];
  stagesNote: string;
  connectedGuides: UpdateItem[];
}

function norm(s: string): string {
  return s.replace(/\s+/g, " ").trim().toLowerCase();
}

function dedupeStrings(arr: string[]): string[] {
  const seen = new Set<string>();
  const out: string[] = [];
  for (const raw of arr) {
    const s = (raw || "").replace(/\s+/g, " ").trim();
    if (!s) continue;
    const key = norm(s).slice(0, 90);
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(s);
  }
  return out;
}

export function buildDetailContent(item: UpdateItem, lang: Lang): DetailContent {
  const hi = lang === "hi";
  const domain = hostOf(item.sourceUrl) || hostOf(item.noticeUrl) || hostOf(item.applyUrl) || "official portal";
  const applyHost = hostOf(item.applyUrl) || domain;
  const noticeHost = hostOf(item.noticeUrl) || domain;
  const hay = (item.titleEn + " " + item.originalTitle + " " + (item.titleHi || "")).toLowerCase();

  const isSchemeKw = /scheme|yojana|yojna|pmjay|ayushman|kisan|yojana|पेंशन|योजना|किसान|छात्रवृत्ति|scholarship|pension|udaan|mudra|awas|ujjwala/i.test(hay);

  // ---------- Overview context ----------
  const overviewContextHiMap: Record<CategoryId, string> = {
    jobs: `यह अपडेट ${item.organization} द्वारा जारी भर्ती/रिक्ति संबंधी सूचना है। अभ्यर्थियों को आवेदन करने से पहले आधिकारिक विज्ञप्ति में निर्धारित पदों की संख्या, शैक्षणिक योग्यता, आयु सीमा, शुल्क और चयन प्रक्रिया पढ़ लेनी चाहिए। इस पेज पर दिए गए सभी लिंक सीधे ${domain} जैसे आधिकारिक स्रोत पर जाते हैं।`,
    results: `यह अपडेट ${item.organization} द्वारा घोषित परिणाम संबंधी सूचना है। अभ्यर्थी अपना परिणाम/स्कोरकार्ड या चयन सूची केवल आधिकारिक पोर्टल (${domain}) से देखें। कृपया स्कोरकार्ड PDF सुरक्षित कर लें और अगली प्रक्रिया (दस्तावेज़ सत्यापन/साक्षात्कार/काउंसलिंग) की तारीखों पर नज़र रखें।`,
    "admit-cards": `यह अपडेट ${item.organization} द्वारा जारी प्रवेश पत्र (Admit Card) या परीक्षा सूचना संबंधी अपडेट है। अभ्यर्थी आधिकारिक पोर्टल (${domain}) से अपना प्रवेश पत्र डाउनलोड करें और उस पर अंकित नाम, फोटो, परीक्षा केंद्र, तारीख, शिफ्ट और रिपोर्टिंग समय को ध्यान से जांचें।`,
    schemes: `यह अपडेट ${item.organization} / ${item.sourceName} से जुड़ी सरकारी योजना या कल्याणकारी कार्यक्रम की जानकारी है। किसी भी योजना का लाभ उठाने के लिए पात्रता, आवेदन पद्धति और अंतिम तिथि की पुष्टि केवल संबंधित सरकारी पोर्टल/विज्ञप्ति (${domain}) से करें। आवेदन के दौरान किसी बिचौलिए को अनधिकृत रिश्वत या अतिरिक्त शुल्क कभी न दें।`,
    exams: `यह अपडेट ${item.organization} द्वारा जारी परीक्षा सूचना, समय-सारणी, उत्तर कुंजी या संशोधन (Corrigendum) संबंधी अपडेट है। परीक्षा से जुड़े अंतिम समय और निर्देश आधिकारिक स्रोत (${domain}) पर उपलब्ध मूल PDF और उसके शुद्धिपत्रों में दिए गए होते हैं।`,
    notifications: `यह अपडेट ${item.organization} / ${item.sourceName} द्वारा जारी आधिकारिक प्रेस विज्ञप्ति या सार्वजनिक सूचना है। इसका मूल स्रोत ${domain} है। नीचे दिए गए बिंदुओं को पढ़ें और निर्धारित कार्रवाई (आवेदन, सुधार, दस्तावेज़ सत्यापन या जानकारी डाउनलोड) के लिए आधिकारिक लिंक का ही उपयोग करें।`,
  };
  const overviewContextEnMap: Record<CategoryId, string> = {
    jobs: `This is an official recruitment/vacancy update issued by ${item.organization}. Candidates should read the full official notification for post-wise vacancies, educational qualification, age limits, application fee and selection procedure before applying. All official action links on this page lead directly to ${domain} and other official domains.`,
    results: `This is an official result notice published by ${item.organization}. Candidates should check and download their result or scorecard only from the official portal (${domain}). Save your official PDF scorecard and track upcoming dates for document verification, interview or counselling.`,
    "admit-cards": `This is an official admit card / examination notice update from ${item.organization}. Download your admit card only from the official portal (${domain}) and verify your name, photo, exam centre, date, shift and reporting time carefully.`,
    schemes: `This update relates to a government welfare scheme or public programme from ${item.organization} / ${item.sourceName}. Always confirm eligibility, application mode and any closing date on the official government portal or release (${domain}). Never pay unauthorised bribes or extra charges to middlemen.`,
    exams: `This is an official examination update from ${item.organization} (exam schedule, notice, answer key or corrigendum). Final timings and rules are published in the original PDF notice and corrigenda on ${domain}.`,
    notifications: `This is an official press release or public notice issued via ${item.sourceName} (${item.organization}). Always verify on the official source (${domain}) and complete the relevant action — applying, correcting details, submitting objections or downloading documents — only through official links.`,
  };

  // ---------- Curated guide facts or PDF/importantInfo official facts ----------
  const curated = item.isGuide ? GUIDE_CURATED[item.slug] : undefined;
  const infoElig = (item.importantInfo || [])
    .filter((kv) => /eligib|qualification|age limit|age criteria|पात्रता|योग्यता|आयु सीमा/i.test(kv.labelEn + " " + kv.labelHi))
    .map((kv) => `${hi ? kv.labelHi : kv.labelEn}: ${kv.value}`);

  const pdfElig = (item.pdfFacts?.eligibility || []).slice(0, 5);
  const pdfDocs = (item.pdfFacts?.documents || []).slice(0, 5);
  const pdfProcess = (item.pdfFacts?.process || []).slice(0, 5);
  const pdfContacts = (item.pdfFacts?.contacts || []).slice(0, 4);

  const eligibilityOfficial = curated
    ? hi
      ? curated.eligibilityHi
      : curated.eligibilityEn
    : dedupeStrings([...pdfElig, ...infoElig]).slice(0, 6);

  const eligibilityOfficialSource = curated
    ? curated.verifiedDirect
      ? hi
        ? "सीधे आधिकारिक पोर्टल फॉर्म / PIB विज्ञप्ति से सत्यापित शर्तें"
        : "Verified directly from the official portal form / PIB releases"
      : hi
        ? "योजना/पोर्टल के प्रकाशित नियमों के अनुसार मुख्य पात्रता बिंदु (नवीनतम सूचना से पुष्टि करें)"
        : "Key eligibility points under published scheme/portal rules (confirm latest cut-offs on official notice)"
    : hi
      ? `आधिकारिक PDF / सूचना से सीधे निकाली गई मूल पंक्तियाँ (${noticeHost})`
      : `Verbatim lines from the official notice / PDF (${noticeHost})`;

  const documentsOfficial = curated
    ? hi
      ? curated.documentsHi
      : curated.documentsEn
    : pdfDocs;
  const documentsOfficialNote = curated
    ? undefined
    : pdfDocs.length
      ? hi
        ? "ऊपर की पंक्तियाँ आधिकारिक PDF से मूल अंग्रेज़ी में हैं — दस्तावेज़ के सटीक प्रारूप व साइज़ के लिए संबंधित PDF पढ़ें।"
        : "Lines above are verbatim from the official PDF — read the PDF for exact format and size specifications."
      : undefined;

  // ---------- General (clearly labelled) eligibility & documents ----------
  const eligibilityGeneralHi: Record<CategoryId, string[]> = {
    jobs: [
      "शैक्षणिक योग्यता: पद के अनुसार (जैसे 10वीं/12वीं, ITI, डिप्लोमा, स्नातक, स्नातकोत्तर या तकनीकी/व्यावसायिक डिग्री) — निर्धारित अंतिम तिथि तक योग्यता पूरी होना जरूरी।",
      "आयु सीमा: न्यूनतम व अधिकतम आयु पद और संगठन के अनुसार अलग होती है; SC/ST/OBC/EWS/PwD और पूर्व सैन्यकर्मियों को केंद्र/राज्य नियमानुसार आयु छूट।",
      "नागरिकता/निवास: भारतीय नागरिकता (या विज्ञप्ति में निर्धारित अन्य नागरिकता) और राज्य स्तर की भर्ती में अधिवास (Domicile) की शर्त।",
      "विशेष योग्यता: पद के अनुसार अनुभव प्रमाण पत्र, टंकण/कंप्यूटर दक्षता, ड्राइविंग लाइसेंस या शारीरिक मानक (Physical/PET) लागू हो सकते हैं।",
    ],
    results: [
      "जिन अभ्यर्थियों ने उस परीक्षा/भर्ती के संबंधित चरण (Pre/Mains/Interview) में पंजीकृत होकर सम्मिलित हुए हैं।",
      "परिणाम के प्रकार की पहचान करें: व्यक्तिगत स्कोरकार्ड, चयन/मेरिट सूची (Roll No PDF), कटऑफ अंक या अगले चरण के लिए शॉर्टलिस्ट।",
      "अर्हता प्राप्त अंक (Qualifying marks) और टाई-ब्रेकिंग नियम विज्ञापन के अनुसार लागू होते हैं — अंतिम सूची में आधिकारिक कटऑफ ही मान्य है।",
    ],
    "admit-cards": [
      "जिन अभ्यर्थियों ने निर्धारित समय में सफल ऑनलाइन पंजीकरण किया और लागू शुल्क का भुगतान पूरा किया है।",
      "आवेदन में दर्ज नाम और जन्म तिथि ठीक होनी चाहिए — विवाद होने पर आवेदन संख्या और जन्म तिथि से ही लॉगिन होता है।",
      "ध्यान रखें: Exam City Intimation Slip केवल परीक्षा शहर की जानकारी है, वह प्रवेश पत्र नहीं है — परीक्षा के लिए मूल Admit Card चाहिए।",
    ],
    schemes: [
      "निवास व नागरिकता: भारत या निर्धारित राज्य/UT का निवासी होना (राज्य योजनाओं में स्थानीय अधिवास नियम लागू)।",
      "परिवार की वार्षिक आय, परिवार का आकार/संरचना और आवासीय/सामाजिक श्रेणी (जैसे EWS, BPL, SECC, SC/ST/OBC) से जुड़ी शर्तें।",
      "योजना का लक्षित समूह: किसान, अनौपचारिक श्रमिक, महिला, वरिष्ठ नागरिक, छात्र, उद्यमी या बेरोजगार युवा — पोर्टल पर लक्षित श्रेणी मिलान करें।",
      "पूर्व लाभ व अपवर्जन नियम: एक ही परिवार में एक लाभ, पहले से सरकारी लाभ लेने की स्थिति या सरकारी नौकरी/आयकर श्रेणी में होने पर बाहरी नियम — मूल योजना दिशा-निर्देश पढ़ें।",
    ],
    exams: [
      "शैक्षणिक योग्यता (परीक्षा के निर्धारित crucial date तक) और उसमें अनिवार्य विषय/प्रतिशत का प्रावधान (यदि हो)।",
      "आयु सीमा और अधिकतम प्रयासों (Attempts) की संख्या — श्रेणी अनुसार छूट नियम विज्ञप्ति के अनुसार।",
      "आरक्षण या आयु छूट के लिए सही प्रारूप में और निर्धारित तिथि तक मान्य प्रमाण पत्र होना चाहिए।",
    ],
    notifications: [
      "सूचना किस वर्ग के लिए है: अभ्यर्थी, पंजीकृत लाभार्थी, संस्थान, कर्मचारी या सामान्य जन — पहले अपनी संबंधित श्रेणी पहचानें।",
      "यदि यह शुद्धिपत्र (Corrigendum) या संशोधन है, तो मूल सूचना के कौन-से अनुच्छेद बदले गए हैं और कब से प्रभावी हैं यह देखें।",
      "आपत्ति, प्रतिक्रिया (feedback) या सुधार प्रस्तुत करने की निर्धारित समय-सीमा और प्रक्रिया को सूचना में देखें।",
    ],
  };
  const eligibilityGeneralEn: Record<CategoryId, string[]> = {
    jobs: [
      "Educational qualification matching the post (Class 10/12, ITI, Diploma, Bachelor's, Master's or professional degree) completed on or before the crucial date in the notice.",
      "Minimum and maximum age limits (vary by post and organisation), plus age relaxation for SC/ST/OBC/EWS/PwD/Ex-Servicemen as per rules.",
      "Nationality / residency conditions (Indian citizenship or other nationalities permitted in the notice; state domicile rules for state recruitments).",
      "Post-specific requirements such as work experience, typing/computer proficiency, driving licence or physical/medical standards where applicable.",
    ],
    results: [
      "Candidates who registered for and appeared in the concerned examination stage (Prelims/Mains/Interview or exam shift).",
      "Identify the type of result: individual scorecard, merit/roll-number list PDF, cut-off marks notice or shortlist for the next stage.",
      "Qualifying marks, normalization and tie-breaking rules are governed by the official recruitment/exam rules.",
    ],
    "admit-cards": [
      "Candidates who successfully registered online and completed fee payment within the notified application window.",
      "Name and date of birth matching the submitted application record (used to log in with Application/Roll Number).",
      "Exam City Intimation Slip (where issued) only tells your exam city — it is NOT an admit card for entry into the exam hall.",
    ],
    schemes: [
      "Nationality and residence: domicile of India or of the specified State/UT (local residency rules apply for state schemes).",
      "Annual family income, family composition and category criteria (such as EWS, BPL/SECC, SC/ST/OBC) as defined by the scheme.",
      "Target group match: farmer, unorganised worker, woman, senior citizen, student, entrepreneur or unemployed youth — confirm you belong to the notified target group.",
      "Exclusion and prior-benefit rules: one benefit per family, exclusion of government employees/income-tax payers or overlap with similar subsidies — verify in official guidelines.",
    ],
    exams: [
      "Educational qualification completed as on the crucial date specified for the examination.",
      "Age limits and maximum number of attempts, with category-wise relaxations as notified.",
      "Valid category/relaxation certificates in the prescribed format, valid as on the closing date of application.",
    ],
    notifications: [
      "Identify who is addressed by the notice — candidates, registered beneficiaries, institutions, employees or the general public.",
      "If this is a corrigendum or amendment, read which clauses of the original notification have been modified and from when they apply.",
      "Check any deadline and procedure for submitting objections, representations, feedback or corrections.",
    ],
  };

  const documentsGeneralHi: Record<CategoryId, string[]> = {
    jobs: [
      "पहचान प्रमाण: आधार कार्ड या निर्धारित अन्य वैध फोटो पहचान पत्र (वोटर ID / पैन / पासपोर्ट / ड्राइविंग लाइसेंस)।",
      "ऑनलाइन अपलोड: हालिया पासपोर्ट साइज रंगीन फोटो, स्कैन किया हस्ताक्षर (और निर्धारित होने पर अंगूठे का निशान व हस्तलिखित घोषणा) — विज्ञप्ति में दिए गए KB/Pixel आकार में।",
      "शैक्षणिक दस्तावेज़: 10वीं प्रमाण पत्र (जन्म तिथि प्रमाण के लिए), 12वीं/डिप्लोमा/डिग्री व संबंधित वर्षों की मार्कशीट।",
      "श्रेणी व छूट प्रमाण (यदि लागू): जाति प्रमाण पत्र (नवीनतम निर्धारित प्रारूप), आय/EWS प्रमाण पत्र, PwD/UDID प्रमाण पत्र, पूर्व सैन्य नियोक्ता/डिस्चार्ज प्रमाण, अधिवास प्रमाण।",
      "अनुभव व अन्य: अनुभव प्रमाण पत्र, पंजीकरण/काउंसलिंग दस्तावेज़ (तकनीकी पदों के लिए) और शुल्क भुगतान हेतु UPI / Debit Card / Credit Card / Net Banking।",
    ],
    results: [
      "Roll Number / Registration Number या Application Number और जन्म तिथि (या पासवर्ड)।",
      "परीक्षा का Admit Card (Roll Number और परीक्षा तिथि/शिफ्ट सत्यापित करने के लिए)।",
      "परिणाम घोषित होने पर: डाउनलोड किया मूल स्कोरकार्ड PDF व उसकी प्रिंट।",
      "अगले चरण (DV/काउंसलिंग) के लिए: सभी मूल शैक्षणिक, जाति/आय/निवास प्रमाण पत्र और उनकी सेल्फ-अटेस्टेड फोटोकॉपी, साथ में 2–4 पासपोर्ट फोटो।",
    ],
    "admit-cards": [
      "डाउनलोड लॉगिन के लिए: Application Number / Roll Number, Password या जन्म तिथि और Security PIN / Captcha।",
      "परीक्षा केंद्र के लिए: साफ प्रिंट किया हुआ Admit Card (बारकोड/फोटो भाग मुड़े नहीं, वहां गंदगी न करें)।",
      "मूल वैध फोटो पहचान पत्र: आधार (फोटो वाला) / वोटर ID / पैन कार्ड / पासपोर्ट / ड्राइविंग लाइसेंस — प्रवेश पत्र में जो स्वीकार्य लिखा हो।",
      "अतिरिक्त 1–2 पासपोर्ट साइज फोटो (आवेदन में अपलोड की गई फोटो जैसी) और केवल अनुमत स्टेशनरी (जैसे बॉलपॉइंट पेन, यदि विज्ञप्ति में अनुमति हो)।",
    ],
    schemes: [
      "आधार कार्ड (लाभार्थी का) और मोबाइल नंबर (OTP व eKYC के लिए)।",
      "बैंक पासबुक / खाता विवरण (IFSC सहित) — DBT योजनाओं के लिए खाता सक्रिय व आधार से सीडेड होना चाहिए।",
      "परिवार/निवास दस्तावेज़: राशन कार्ड, Family ID / परिवार पहचान पत्र, निवास प्रमाण पत्र (योजना के अनुसार)।",
      "पात्रता प्रमाण (जहां लागू): आय प्रमाण पत्र, जाति प्रमाण पत्र, वरिष्ठ नागरिक/आयु प्रमाण, दिव्यांगता प्रमाण पत्र, भूमि रिकॉर्ड/खतौनी (किसान योजनाओं हेतु) या छात्रता/नामांकन प्रमाण (छात्रवृत्ति हेतु)।",
      "हालिया पासपोर्ट साइज फोटो और केंद्र पर आवेदन करने पर स्टाफ द्वारा मांगा गया पंजीकरण/पंचायत सत्यापन फॉर्म।",
    ],
    exams: [
      "स्टैंडर्ड अपलोड दस्तावेज़: पासपोर्ट साइज फोटो, हस्ताक्षर, आयु प्रमाण पत्र (10वीं) और स्नातक/योग्यता मार्कशीट।",
      "श्रेणी/छूट प्रमाण पत्र (OBC-NCL/SC/ST/EWS/PwD) निर्धारित प्रारूप में।",
      "परीक्षा दिवस किट: मुद्रित Admit Card, मूल फोटो पहचान पत्र, 2 अतिरिक्त फोटो (यदि मांगी जाएं)।",
      "प्रतिबंधित सामान: मोबाइल फोन, स्मार्टवॉच, ब्लूटूथ डिवाइस, कैलकुलेटर (जब तक अनुमति न हो) और बैग परीक्षा हॉल में प्रतिबंधित हैं — Admit Card के निर्देश पढ़ें।",
    ],
    notifications: [
      "आधिकारिक विज्ञप्ति/प्रेस नोट की PDF या संबंधित विभाग का आदेश (Office Order)।",
      "यदि सूचना में कोई सुधार, अपील या आपत्ति दर्ज करनी हो: संबंधित पंजीकरण संख्या/आवेदन संख्या, पहचान प्रमाण और सूचना में मांगे गए प्रमाण।",
      "किसी पोर्टल पर विवरण अपडेट करने के लिए पंजीकृत मोबाइल नंबर/ईमेल (OTP लॉगिन हेतु)।",
    ],
  };
  const documentsGeneralEn: Record<CategoryId, string[]> = {
    jobs: [
      "Identity proof: Aadhaar Card or other permitted photo ID (Voter ID / PAN / Passport / Driving Licence).",
      "Online uploads: recent colour passport-size photograph, scanned signature (and thumb impression / handwritten declaration if specified) within the exact KB & dimension limits in the notice.",
      "Educational documents: Class 10 certificate (date of birth proof), Class 12/Diploma/Degree certificates and semester/year-wise mark sheets.",
      "Category/relaxation proofs (if applicable): Caste certificate (latest prescribed format for SC/ST/OBC-NCL), EWS/Income certificate, PwD/UDID card, Ex-Servicemen discharge papers, domicile certificate.",
      "Experience & fee: work experience certificates or registration proofs for technical posts, and UPI / Debit / Credit Card / Net Banking for fee payment.",
    ],
    results: [
      "Roll Number / Registration Number or Application Number, plus Date of Birth (or password).",
      "Your exam Admit Card (to cross-check roll number, exam date and shift).",
      "After checking: save the original scorecard PDF and print a physical copy for your records.",
      "For the next stage (Document Verification / Counselling): all original educational, category/income/domicile certificates, self-attested photocopies, and 2–4 passport-size photos.",
    ],
    "admit-cards": [
      "Download login details: Application Number / Roll Number, Password or Date of Birth, and the Security PIN / Captcha shown on screen.",
      "For the exam centre: a clean printout of the Admit Card (do not fold or damage the barcode/photo area or write on it).",
      "Original valid photo ID: Aadhaar (with photo) / Voter ID / PAN Card / Passport / Driving Licence — as permitted on your admit card.",
      "1–2 extra passport-size photographs (same as uploaded in application) and only permitted stationery (e.g. ballpoint pen, where allowed).",
    ],
    schemes: [
      "Beneficiary Aadhaar card and an active mobile number (for OTP / eKYC).",
      "Bank passbook / account details (with IFSC) — for DBT schemes the account should be active and Aadhaar-seeded.",
      "Family/residence documents: ration card, Family ID / Parivar Pehchan Patra, domicile certificate (as applicable to the scheme).",
      "Eligibility proofs where applicable: income certificate, caste certificate, age/senior citizen proof, disability certificate, land records/khatauni (farmer schemes) or enrolment/student certificate (scholarships).",
      "Recent passport-size photographs, and application/verification slips provided by the centre or panchayat office.",
    ],
    exams: [
      "Standard uploads: passport-size photograph, scanned signature, date-of-birth proof (Class 10) and qualification mark sheets.",
      "Category/relaxation certificates (OBC-NCL/SC/ST/EWS/PwD) in the prescribed format.",
      "Exam-day kit: printed Admit Card, original photo ID and 2 extra passport photographs (if instructed).",
      "Prohibited items: mobile phones, smartwatches, Bluetooth devices, calculators (unless expressly allowed) and bags are usually barred — read your Admit Card instructions.",
    ],
    notifications: [
      "The official PDF notice / press release or departmental order.",
      "If the notice invites corrections, appeals or objections: your registration/application number, ID proof and the specific supporting documents asked for.",
      "Registered mobile number/email linked to the portal for OTP login when updating details online.",
    ],
  };

  // ---------- Process steps ----------
  const stepsFromGuide = lang === "hi" ? item.stepsHi : item.stepsEn;
  let processSteps: string[];
  let processIsGeneral = false;

  if (stepsFromGuide && stepsFromGuide.length) {
    processSteps = stepsFromGuide;
  } else {
    processIsGeneral = true;
    const lastDateTxt = item.lastDate
      ? hi
        ? ` (विज्ञप्ति में अंतिम तिथि: ${item.lastDate})`
        : ` (last date stated in source: ${item.lastDate})`
      : hi
        ? " (सटीक अंतिम तिथि और समय PDF में देखें)"
        : " (check exact closing date and time in the PDF)";

    if (item.category === "jobs") {
      processSteps = hi
        ? [
            `ऊपर 'महत्वपूर्ण आधिकारिक लिंक' से आधिकारिक विज्ञप्ति / PDF (${noticeHost}) डाउनलोड करें और पद, पात्रता, आयु सीमा, शुल्क व चयन प्रक्रिया पूरी पढ़ें।`,
            `आधिकारिक आवेदन पोर्टल (${applyHost}) खोलें और संबंधित भर्ती लिंक पर क्लिक करें — नया अभ्यर्थी होने पर सक्रिय ईमेल और मोबाइल नंबर से Registration/One-Time Registration पूरा करें।`,
            "पर्सनल जानकारी, शैक्षणिक योग्यता, पता और श्रेणी विवरण सावधानी से भरें — नाम व जन्म तिथि प्रमाण पत्र के अनुसार ही लिखें।",
            "निर्धारित प्रारूप और आकार में स्कैन किया फोटो, हस्ताक्षर और मांगे गए दस्तावेज़ अपलोड करें।",
            `लागू आवेदन शुल्क ऑनलाइन (UPI/कार्ड/नेट बैंकिंग) भरें और निर्धारित अंतिम तिथि से पहले फॉर्म सबमिट करें${lastDateTxt}।`,
            "सबमिट होने के बाद Application Confirmation Page / Fee Receipt डाउनलोड व प्रिंट कर लें और लॉगिन ID व पासवर्ड सुरक्षित रखें।",
          ]
        : [
            `Open the official notification / PDF (${noticeHost}) from Important Official Links above and read post details, eligibility, age limit, fee and selection process fully.`,
            `Visit the official application portal (${applyHost}) and open the recruitment link — new applicants must register using an active email ID and mobile number (or complete One-Time Registration where required).`,
            "Fill in personal details, educational qualifications, address and category carefully — name and date of birth must match your certificates exactly.",
            "Upload scanned photograph, signature and required certificates in the exact format and size specified in the notice.",
            `Pay the application fee online (UPI/Card/Net Banking) where applicable and submit the form before the closing date${lastDateTxt}.`,
            "Download and print the Application Confirmation Page / Fee Receipt and keep your login credentials safe for admit card and result stages.",
          ];
    } else if (item.category === "admit-cards") {
      processSteps = hi
        ? [
            `ऊपर 'महत्वपूर्ण आधिकारिक लिंक' में दिए गए Admit Card / Official Website बटन (${applyHost}) से आधिकारिक पोर्टल खोलें।`,
            "संबंधित परीक्षा का 'Download Admit Card' लिंक चुनें (कई बार परीक्षा नाम और वर्ष अलग से दिया होता है)।",
            "Application Number / Roll Number, Password या Date of Birth और दिख रहा Security PIN / Captcha सही-सही भरकर Submit करें।",
            "खुलने वाली Admit Card PDF को जांचें: नाम, फोटो, हस्ताक्षर, परीक्षा तिथि, शिफ्ट, रिपोर्टिंग समय, परीक्षा केंद्र का पता और परीक्षा हॉल के नियम।",
            "Admit Card की स्पष्ट प्रिंट निकालें और परीक्षा दिवस मूल फोटो पहचान पत्र व निर्धारित दस्तावेज़ साथ लें। यदि फोटो/नाम/केंद्र में गलती हो तो तुरंत PDF में दिए helpdesk पर संपर्क करें।",
          ]
        : [
            `Open the official Admit Card / portal link (${applyHost}) from Important Official Links above.`,
            "Select 'Download Admit Card' for your specific examination (check exam name and year carefully).",
            "Enter Application Number / Roll Number, Password or Date of Birth, and the on-screen Security PIN / Captcha, then click Submit.",
            "Open the downloaded PDF and verify name, photo, signature, exam date, shift, reporting time, exam centre address and exam-day instructions.",
            "Take a clear printout and carry your original photo ID on exam day. If photo, name or centre details have errors, contact the helpdesk mentioned on the admit card/website immediately.",
          ];
    } else if (item.category === "results") {
      processSteps = hi
        ? [
            `ऊपर दिए गए आधिकारिक लिंक (${applyHost}) से संबंधित परीक्षा/भर्ती का Result Portal खोलें।`,
            "Result, Scorecard या Merit List / Shortlist PDF में से अपने पोस्ट/परीक्षा के लिए सही लिंक चुनें।",
            "स्कोरकार्ड के लिए Roll/Application Number और DOB/Password व Captcha भरें — Merit List PDF के लिए PDF खोलकर Ctrl+F (Mac पर Cmd+F) से अपना Roll Number खोजें।",
            "परिणाम स्टेटस (Qualified / Not Qualified), अंक/कटऑफ और अगली प्रक्रिया (Document Verification / Interview / Counselling) की तिथियां और निर्देश ध्यान से पढ़ें।",
            "आधिकारिक स्कोरकार्ड या मेरिट सूची का PDF सेव करें और भविष्य की प्रक्रिया के लिए प्रिंट प्रति सुरक्षित रखें।",
          ]
        : [
            `Open the official Result / exam portal (${applyHost}) using the official links above.`,
            "Choose the correct link for Scorecard, Result or Merit List / Shortlist PDF for your post or examination.",
            "For individual scorecards enter Roll/Application Number and DOB/Password with Captcha — for merit list PDFs open the PDF and use Ctrl+F (Cmd+F on Mac) to search your roll number.",
            "Read qualification status, marks/cut-offs and instructions for the next stage (Document Verification / Interview / Counselling) along with its schedule.",
            "Save the official scorecard or merit list PDF and print a copy for use in future stages.",
          ];
    } else if (item.category === "schemes" || (item.category === "notifications" && isSchemeKw)) {
      processSteps = hi
        ? [
            `ऊपर दिए गए आधिकारिक स्रोत लिंक (${domain}) से योजना का आधिकारिक पेज या विज्ञप्ति खोलें।`,
            "आधिकारिक योजना विवरण में पात्रता शर्तें, लाभ की राशि/प्रकार और आवेदन की समय सीमा ध्यान से पढ़ें। यदि लाभार्थी सूची का उल्लेख हो तो पहले अपना नाम जांचें।",
            "पोर्टल पर दिए गए पंजीकरण / लॉगिन विकल्प का उपयोग करें — अक्सर मोबाइल OTP, आधार eKYC या रजिस्ट्रेशन नंबर से लॉगिन होता है।",
            "यदि ऑनलाइन स्व-आवेदन न कर सकें तो नज़दीकी Common Service Centre (CSC), ग्राम पंचायत कार्यालय या संबंधित विभागीय केंद्र से सहायता लें (केवल निर्धारित सेवा शुल्क दें)।",
            "फॉर्म सही से भरें, मांगे गए दस्तावेज़ जोड़ें और सबमिट करने के बाद मिलने वाला Application / Reference Number नोट कर लें।",
            "आधिकारिक पोर्टल पर 'Track Application Status' से आवेदन की स्थिति देखें — स्वीकृति के बाद लाभ DBT से सीधे बैंक खाते में या निर्धारित सेवा के रूप में मिलता है।",
          ]
        : [
            `Open the official scheme page or notice (${domain}) from the official links above.`,
            "Read eligibility conditions, benefit amount/type and application window in the official guidelines. If a beneficiary list is mentioned, check your name first.",
            "Use the portal's official registration/login option — typically via mobile OTP, Aadhaar eKYC or registration number.",
            "If you cannot apply online yourself, take assistance from a nearby Common Service Centre (CSC), Gram Panchayat office or department helpdesk (pay only officially prescribed service charges).",
            "Fill the form accurately, attach the required documents, submit, and note down the Application / Reference Number.",
            "Track your application on the portal's 'Track Application Status' page — after approval, benefits are delivered via DBT to your bank account or scheme service as prescribed.",
          ];
    } else if (item.category === "exams") {
      processSteps = hi
        ? [
            `आधिकारिक सूचना / PDF (${noticeHost}) खोलें और परीक्षा की तारीख, समय, शिफ्ट, पैटर्न और अनिवार्य निर्देश देखें।`,
            "यदि यह आवेदन/सुधार (Correction Window) सूचना है, तो आधिकारिक पोर्टल पर लॉगिन करके निर्धारित विंडो में ही विवरण भरें या सुधार करें।",
            "यदि यह Admit Card या Exam City Slip सूचना है, तो दिए गए लॉगिन लिंक से अपना दस्तावेज़ डाउनलोड कर प्रिंट कर लें।",
            "यदि यह उत्तर कुंजी (Answer Key) सूचना है, तो दी गई गैर-चुनौती अवधि में ही ऑब्जेक्शन दर्ज करें और निर्धारित प्रति प्रश्न फीस (यदि हो) देखें।",
            "परीक्षा दिवस Admit Card पर दिए गए Reporting Time और नियमों का पालन करें; परिणाम के लिए आधिकारिक वेबसाइट के Result सेक्शन को देखते रहें।",
          ]
        : [
            `Open the official notice / PDF (${noticeHost}) and check exam date, timings, shifts, pattern and mandatory instructions.`,
            "If this is an application or correction-window notice, log in on the official portal and submit or edit details within the stated window only.",
            "If this is an admit card or exam-city slip notice, download and print your document using the official login link.",
            "If this is an answer key notice, submit objections only within the allowed challenge window and check the per-question challenge fee (if any).",
            "On exam day follow the reporting time and rules on your Admit Card, and monitor the official website's Result section for results.",
          ];
    } else {
      processSteps = hi
        ? [
            `ऊपर दिए गए 'Official Notice / PDF' या 'Visit Official Website' बटन (${domain}) से मूल विज्ञप्ति खोलें।`,
            "पूरा आधिकारिक दस्तावेज़ पढ़ें — किसे लागू करना है, क्या निर्णय/सूचना हुई और किस तिथि से प्रभावी है।",
            "यदि किसी तालिका, PDF अटैचमेंट या संक्षिप्त आवेदन लिंक का उल्लेख हो तो उसे वहीं से डाउनलोड करें।",
            "यदि अभ्यर्थियों/लाभार्थियों के लिए कोई कार्रवाई (जैसे तारीख सुधार, आपत्ति, दस्तावेज़ अपलोड या पंजीकरण) बताई गई है तो उसे सूचना में लिखी अंतिम तिथि से पहले पूरी करें।",
            `नवीनतम शुद्धिपत्र और आगे के अपडेट के लिए ${domain} के नोटिस बोर्ड को नियमित जांचें।`,
          ]
        : [
            `Open the original official notice using the 'Official Notice / PDF' or 'Visit Official Website' button above (${domain}).`,
            "Read the full official document — who it applies to, what has been announced and from what date it takes effect.",
            "Download any linked tables, annexures, PDF attachments or application links mentioned directly inside the official release.",
            "If an action is prescribed for candidates/beneficiaries (such as date correction, objection, document upload or registration), complete it before the deadline stated in the notice.",
            `Check the notice board on ${domain} regularly for corrigenda and further official updates.`,
          ];
    }
  }

  const processNotesHi = [
    `केवल इस पेज पर दिए गए आधिकारिक डोमेन लिंक (${domain} आदि) का उपयोग करें — किसी नकली या लुक-अलाइक वेबसाइट पर पैसा या OTP साझा न करें।`,
    "पात्रता, आयु सीमा, शुल्क और दस्तावेज़ों के सटीक आकार के लिए ऊपर दिया गया मूल आधिकारिक PDF / विज्ञप्ति ही अंतिम स्रोत है।",
  ];
  const processNotesEn = [
    `Use only the official domain links provided on this page (${domain} etc.) — never share money, passwords or OTPs on unofficial or look-alike websites.`,
    "For exact eligibility, age limits, fee amounts and file-size requirements, the original official PDF / notice linked above is the final authority.",
  ];

  // ---------- Dates & fee (real only) ----------
  const datesRows: DateRow[] = [];
  if (item.publishedAt) {
    datesRows.push({
      label: hi ? "प्रकाशन / जारी तिथि" : "Published / Release Date",
      value: formatDate(item.publishedAt, lang) || item.publishedAt,
      highlight: "default",
    });
  }
  if (item.lastDate) {
    datesRows.push({
      label: hi ? "अंतिम तिथि (Last Date)" : "Last Date to Apply",
      value: item.lastDate,
      highlight: "amber",
    });
  }
  if (item.urgentDate && item.urgentDate.iso) {
    datesRows.push({
      label: hi ? item.urgentDate.labelHi : item.urgentDate.labelEn,
      value: formatDate(item.urgentDate.iso, lang) || item.urgentDate.iso,
      highlight: "red",
    });
  }
  if (item.examDate && item.examDate !== "NA" && item.examDate !== "—") {
    datesRows.push({
      label: hi ? "परीक्षा तिथि (Exam Date)" : "Exam Date",
      value: item.examDate,
      highlight: "default",
    });
  }
  const extraInfoDates = (item.importantInfo || []).filter(
    (kv) =>
      /date|तिथि|schedule|timeline|window|opening|closing|release date|intimation/i.test(
        kv.labelEn + " " + kv.labelHi
      ) &&
      kv.value &&
      kv.value.length < 110
  );
  for (const kv of extraInfoDates.slice(0, 4)) {
    const val = kv.value.trim();
    if (!val || datesRows.some((r) => norm(r.value) === norm(val))) continue;
    datesRows.push({
      label: hi ? kv.labelHi : kv.labelEn,
      value: val,
      highlight: /last|closing|अंतिम/i.test(kv.labelEn + " " + kv.labelHi) ? "amber" : "default",
    });
  }

  const infoFee = (item.importantInfo || [])
    .filter((kv) => /fee|शुल्क|payment/i.test(kv.labelEn + " " + kv.labelHi))
    .map((kv) => `${hi ? kv.labelHi : kv.labelEn}: ${kv.value}`);
  const feeLines = dedupeStrings([...infoFee, ...(item.pdfFacts?.fee || []).slice(0, 4)]);

  // ---------- Stages flow (general process flow) ----------
  const stagesFlowMapHi: Record<CategoryId, string[]> = {
    jobs: ["आवेदन पंजीकरण", "प्रारंभिक / लिखित परीक्षा (CBT)", "मुख्य परीक्षा / साक्षात्कार", "कौशल / शारीरिक चरण (यदि लागू)", "दस्तावेज़ सत्यापन (DV)", "मेडिकल व अंतिम मेरिट"],
    results: ["उत्तर कुंजी व आपत्ति (यदि लागू)", "अंतिम उत्तर कुंजी", "परिणाम / स्कोरकार्ड", "कटऑफ व मेरिट सूची", "DV / साक्षात्कार / काउंसलिंग"],
    "admit-cards": ["विज्ञप्ति व पंजीकरण", "Exam City Intimation Slip (यदि लागू)", "Admit Card जारी होना", "परीक्षा केंद्र प्रवेश", "परीक्षा व उत्तर कुंजी"],
    schemes: ["पंजीकरण / आवेदन", "पात्रता व दस्तावेज़ सत्यापन", "विभागीय / जिला अनुमोदन", "लाभार्थी सूची में शामिल होना", "DBT राशि / सेवा प्राप्त करना"],
    exams: ["परीक्षा सूचना", "ऑनलाइन आवेदन", "Admit Card", "परीक्षा आयोजन", "उत्तर कुंजी / आपत्ति", "परिणाम घोषणा"],
    notifications: ["सूचना जारी होना", "संबंधित पक्ष द्वारा समीक्षा", "निर्धारित कार्रवाई / प्रतिक्रिया", "शुद्धिपत्र (यदि हो)", "अगली सूचना"],
  };
  const stagesFlowMapEn: Record<CategoryId, string[]> = {
    jobs: ["Online Application", "Screening / Written Exam (CBT)", "Mains / Interview", "Skill / Physical Test (if applicable)", "Document Verification", "Medical & Final Merit List"],
    results: ["Answer Key & Challenges (if any)", "Final Answer Key", "Result / Scorecard", "Cut-offs & Merit List", "DV / Interview / Counselling"],
    "admit-cards": ["Notification & Registration", "Exam City Intimation Slip (if any)", "Admit Card Release", "Entry at Exam Centre", "Exam & Answer Key"],
    schemes: ["Registration / Application", "Eligibility & Document Verification", "Departmental / District Approval", "Inclusion in Beneficiary List", "DBT Transfer / Scheme Benefit"],
    exams: ["Exam Notification", "Online Application", "Admit Card Release", "Exam Conduct", "Answer Key / Objections", "Result Declaration"],
    notifications: ["Notice Issued", "Review by Stakeholders", "Prescribed Action / Response", "Corrigendum (if issued)", "Subsequent Updates"],
  };

  // ---------- Connected guides (non-repeating, category-aware) ----------
  const sameCatGuides = GUIDES.filter(
    (g) => g.slug !== item.slug && (g.category === item.category || (item.category === "exams" && g.category === "jobs"))
  );
  const fallbackGuides = GUIDES.filter((g) => g.slug !== item.slug);
  const pickedGuides: UpdateItem[] = [];
  const usedSlugs = new Set<string>();
  for (const pool of [sameCatGuides, fallbackGuides]) {
    for (const g of pool) {
      if (pickedGuides.length >= 3) break;
      if (!usedSlugs.has(g.slug)) {
        pickedGuides.push(g);
        usedSlugs.add(g.slug);
      }
    }
    if (pickedGuides.length >= 3) break;
  }

  const officialBodyRaw = hi ? item.officialBodyHi || [] : item.officialBodyEn || [];
  const officialBodyParagraphs = dedupeStrings(officialBodyRaw).slice(0, 10);
  const overviewExtra: string[] = [];
  if (item.pdfFacts?.overview?.length) {
    overviewExtra.push(...item.pdfFacts.overview.slice(0, 3));
  }

  const pdfProcessAndHelp: PdfBucketView[] = [];
  if (pdfProcess.length) {
    pdfProcessAndHelp.push({
      title: hi ? "PDF में उल्लिखित प्रक्रिया / निर्देश (मूल शब्दों में)" : "Process instructions stated in the PDF (verbatim)",
      items: pdfProcess,
    });
  }
  if (pdfContacts.length) {
    pdfProcessAndHelp.push({
      title: hi ? "आधिकारिक PDF में दिए गए संपर्क / सहायता विवरण" : "Helpdesk / contact details stated in the official PDF",
      items: pdfContacts,
    });
  }

  const stagesNote = item.isGuide
    ? hi
      ? "ऊपर दिए गए प्रक्रिया-चरण योजना/पोर्टल पर सामान्यतः होने वाली प्रक्रिया दिखाते हैं — सटीक चरण और समय आधिकारिक पोर्टल/निर्देशों के अनुसार होंगे।"
      : "Stages above show the typical workflow on the scheme/portal — exact steps and timelines follow the official portal and guidelines."
    : hi
      ? "सामान्य प्रक्रिया प्रवाह — सटीक चयन चरण और नियम किसी भी अंतिम स्थिति के लिए आधिकारिक विज्ञप्ति में दिए गए नियमावली नियमों के अधीन हैं।"
      : "General process flow — exact stages and rules are governed by the recruitment/exam rules in the official notification.";

  return {
    lang,
    overviewContext: hi ? overviewContextHiMap[item.category] : overviewContextEnMap[item.category],
    overviewExtra: dedupeStrings(overviewExtra),
    officialBodyParagraphs,
    officialBodyNote:
      officialBodyParagraphs.length > 0
        ? hi
          ? `नीचे के अनुच्छेद आधिकारिक स्रोत (${domain}) से सीधे लिए गए मूल अंश हैं।`
          : `The paragraphs below are taken directly from the official source (${domain}).`
        : undefined,
    eligibilityOfficial,
    eligibilityOfficialSource,
    eligibilityGeneral: hi ? eligibilityGeneralHi[item.category] : eligibilityGeneralEn[item.category],
    eligibilityGeneralNote: hi
      ? "यह सामान्य मार्गदर्शन है ताकि आप समझें किन बिंदुओं पर पात्रता तय होती है — सटीक आयु, प्रतिशत, आय सीमा और योग्यता के लिए ऊपर दिया गया आधिकारिक PDF/पोर्टल ही मान्य है।"
      : "This is general guidance on how eligibility is determined — exact age, marks, income ceilings and qualifications are governed only by the official PDF/portal linked above.",
    documentsOfficial,
    documentsOfficialNote,
    documentsGeneral: hi ? documentsGeneralHi[item.category] : documentsGeneralEn[item.category],
    documentsGeneralNote: hi
      ? "यह सामान्य दस्तावेज़ चेकलिस्ट है — आधिकारिक विज्ञप्ति में विशेष दस्तावेज़, प्रारूप या प्रमाण पत्र जारी करने की अंतिम तिथि अलग से बताई जा सकती है।"
      : "This is a general document checklist — the official notification may prescribe specific formats, certificates or issue dates.",
    processSteps,
    processIsGeneral,
    processNotes: hi ? processNotesHi : processNotesEn,
    pdfProcessAndHelp,
    datesRows,
    feeLines,
    stagesFlow: hi ? stagesFlowMapHi[item.category] : stagesFlowMapEn[item.category],
    stagesNote,
    connectedGuides: pickedGuides,
  };
}

function hostOf(url?: string): string {
  if (!url) return "";
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return "";
  }
}
