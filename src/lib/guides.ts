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
