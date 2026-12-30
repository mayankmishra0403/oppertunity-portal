import type { CategoryId, Lang, UpdateItem } from "./types";
import { formatDate } from "./i18n";
import { GUIDES } from "./guides";

export interface CuratedGuideFacts {
  verifiedDirect: boolean;
  eligibilityEn: string[];
  eligibilityHi: string[];
  documentsEn: string[];
  documentsHi: string[];
  overviewContextHi?: string;
  overviewContextEn?: string;
  eligibilityGeneralHi?: string[];
  eligibilityGeneralEn?: string[];
  documentsGeneralHi?: string[];
  documentsGeneralEn?: string[];
  stagesFlowHi?: string[];
  stagesFlowEn?: string[];
  stagesNoteHi?: string;
  stagesNoteEn?: string;
}

/**
 * Verified eligibility & document facts for curated guides.
 * - verifiedDirect: true  -> read directly from official portal form / PIB release in Dec 2026
 * - verifiedDirect: false -> standard published scheme/portal rules; confirm latest cut-off dates & rules on official portal
 */
export const GUIDE_CURATED: Record<string, CuratedGuideFacts> = {
  "mukhyamantri-kanya-sumangala-yojana-guide": {
    verifiedDirect: true,
    eligibilityHi: [
      "निवास: लाभार्थी का परिवार उत्तर प्रदेश का निवासी होना चाहिए और स्थायी निवास/पता प्रमाण पत्र होना चाहिए — राशन कार्ड, आधार कार्ड, वोटर पहचान पत्र, विद्युत (बिजली) बिल या टेलीफोन बिल मान्य हैं।",
      "पारिवारिक वार्षिक आय: परिवार की वार्षिक आय अधिकतम ₹3.00 लाख होनी चाहिए (पंजीकरण फॉर्म की आय घोषणा में 'परिवार की वार्षिक आय 3 लाख रुपये से कम है' लिखा है)। अब स्व-घोषणा के बजाय e-District से सत्यापित आय प्रमाण पत्र अनिवार्य है।",
      "आय प्रमाण पत्र का नाम: पोर्टल के Income Certificate मैनुअल के अनुसार केवल माता या पिता के नाम पर जारी आय प्रमाण पत्र स्वीकार होते हैं; प्रमाण पत्र की वैधता (जारी तिथि/समाप्ति तिथि) के भीतर होना चाहिए।",
      "बच्चों की संख्या की सीमा: परिवार में अधिकतम दो बच्चे हों और एक परिवार की अधिकतम दो बालिकाओं को योजना का लाभ मिले।",
      "जुड़वां बालिकाओं का अपवाद: यदि महिला की पहली डिलीवरी से बेटी हुई हो और दूसरी गर्भावस्था में जुड़वां बेटियाँ पैदा हों, तो केवल इस स्थिति में तीनों बेटियाँ लाभ की पात्र होंगी।",
      "गोद लिए जाने वाले बच्चे: यदि परिवार ने विधिक रूप से किसी अनाथ बालिका को गोद लिया है, तो जैविक संतानों और गोद ली गई संतानों को मिलाकर अधिकतम दो बालिकाएँ ही लाभार्थी होंगी।",
      "आवेदक कौन होगा: सामान्यतः माता या पिता (मोबाइल OTP और आधार प्रमाणीकरण से); अभिभावक तभी जब माता और पिता दोनों का देहांत हो चुका हो (मृत्यु प्रमाण-पत्र की प्रमाणीकरण/अपलोड शर्त लागू)। श्रेणी 6 की बालिग बालिका केवल स्वयं (Self) आवेदन करती है।",
      "श्रेणी 1 (जन्म पर) पात्रता: Citizen Process दस्तावेज़ के अनुसार जन्म 01/04/2019 या उसके बाद का होना चाहिए; पोर्टल पर फॉर्म के लिए आयु सीमा 16 दिसंबर 2025 GO से '01 वर्ष के भीतर' है। जन्म प्रमाण-पत्र की संख्या CRS से सत्यापित होती है।",
      "श्रेणी 2 (पूर्ण टीकाकरण) पात्रता: बालिका का पूर्ण टीकाकरण हो चुका हो और जन्म 01/04/2018 से पहले नहीं हुआ हो; पोर्टल फॉर्म आयु सीमा '01 से 02 वर्ष तक'। इस श्रेणी में दोहराव रोकने के लिए जन्म प्रमाण-पत्र संख्या विशिष्ट संख्या के रूप में प्रयोग होती है।",
      "श्रेणी 3, 4 और 5 (कक्षा 1, 6 और 9) पात्रता: चालू शैक्षणिक वर्ष में संबंधित कक्षा (कक्षा 1 / कक्षा 6 / कक्षा 9) में प्रवेश (नामांकन) लिया होना चाहिए। आयु सीमा क्रमशः: कक्षा 1 के लिए 05 से 08 वर्ष तक; कक्षा 6 के लिए 10 से 13 वर्ष तक; कक्षा 9 के लिए 14 से 15 वर्ष 364 दिन तक। स्कूल UDISE और बालिका Unique ID अनिवार्य हैं।",
      "श्रेणी 6 (उच्च शिक्षा) पात्रता: कक्षा 10 या 12 उत्तीर्ण कर चालू शैक्षणिक वर्ष में स्नातक (बैचलर डिग्री) अथवा कम-से-कम 2 वर्ष अवधि के प्रमाणित डिप्लोमा कोर्स में प्रवेश लिया होना चाहिए। आयु सीमा — कक्षा 10 पास कर डिप्लोमा मार्ग: 16 वर्ष अर्थात् 15 वर्ष 365 दिन से 17 वर्ष तक; कक्षा 12 पास कर स्नातक मार्ग: 18 से 20 वर्ष तक।",
      "फॉर्म सक्रिय होने का आधार (16 दिसंबर 2025 GO): पोर्टल पर बालिका की जन्म तिथि — जन्म प्रमाण-पत्र, आधार या बेसिक शिक्षा विभाग की यूनिक आईडी से प्राप्त — के अनुसार उस श्रेणी की निर्धारित आयु पूर्ण करने के बाद ही उस श्रेणी का फॉर्म इनेबिल (सक्रिय) होता है।",
    ],
    eligibilityEn: [
      "Residence: The beneficiary's family must be resident of Uttar Pradesh with proof of residence — Ration Card, Aadhaar Card, Voter ID, electricity bill or telephone bill are valid.",
      "Annual family income: Maximum ₹3.00 lakh per annum (the registration form's income checkbox text reads 'Annual income of family is below Rs 3 lacs'). An Income Certificate verified via e-District is now mandatory instead of income self-declaration.",
      "Income Certificate name: Per the portal's Income Certificate manual, only certificates issued in the name of the mother or father are accepted; the certificate must be within its validity period (issue date and expiry date are checked).",
      "Number of children cap: The family must have a maximum of 2 children and a maximum of 2 girls per family benefit.",
      "Twin girls exception: If a woman had a girl child in her first delivery and twin girls in her second delivery, then only in this condition all three girls are eligible for benefit.",
      "Adopted children: If a family has legally adopted an orphan girl, a maximum of two girls in total (biological and legally adopted children combined) benefit under the scheme.",
      "Who may apply: Normally the mother or father (with their mobile OTP and Aadhaar authentication). A guardian can apply only if both parents are deceased (death certificate verification/upload rule applies). An adult girl in Stage 6 applies only by herself ('Self').",
      "Stage 1 (Birth) eligibility: Per the Citizen Process document, born on or after 01/04/2019; per the GO dated 16 December 2025, the portal form age window is 'within 01 year'. Birth Registration Certificate number is verified through CRS.",
      "Stage 2 (Full Immunization) eligibility: Must have received full immunization and not been born before 01/04/2018; portal form age window is '01 to 02 years'. The birth certificate number is used as the unique number to prevent duplicate applications.",
      "Stages 3, 4 and 5 (Class 1, 6 and 9) eligibility: Enrolled in the respective class (Class 1 / Class 6 / Class 9) in the current academic year. Respective portal age windows: Class 1 — 05 to 08 years; Class 6 — 10 to 13 years; Class 9 — 14 to 15 years 364 days. School UDISE and girl's Unique ID are mandatory.",
      "Stage 6 (Higher Education) eligibility: Passed Class 10 or Class 12 and enrolled in the current academic year in a bachelor's degree course or a certified diploma course of at least 2 years duration. Age windows — Diploma route (Class 10 pass): 16 years i.e. 15 years 365 days to 17 years; Degree route (Class 12 pass): 18 to 20 years.",
      "Basis for form enabling (16 Dec 2025 GO): On the portal, a category form is enabled only after the girl completes the prescribed age for that category as per her date of birth obtained from the Birth Certificate, Aadhaar or Basic Shiksha Department Unique ID.",
    ],
    documentsHi: [
      "रजिस्ट्रेशन के समय तैयार जानकारी: आवेदक का मोबाइल नंबर (SMS OTP सत्यापन हेतु), आवेदक और पिता/पति का नाम, परिवार में कुल बच्चों की संख्या, लड़कियों व लड़कों की संख्या और दूसरी गर्भावस्था जुड़वां है या नहीं (Yes/No) की जानकारी।",
      "पता प्रमाण: राशन कार्ड / आधार कार्ड / वोटर ID / बिजली बिल / टेलीफोन बिल में से कोई (रजिस्ट्रेशन में चुने गए जिला, तहसील, ब्लॉक, ग्राम पंचायत/वार्ड, गाँव भौतिक सत्यापन के लिए दर्ज होता है)।",
      "अनिवार्य ID नंबर: परिवार आईडी (Parivaar ID — 24-08-2022 से अनिवार्य), CRS जन्म पंजीकरण संख्या (08-09-2022 से अनिवार्य) और आवेदक, पिता, माता व बालिका का आधार नंबर (10-10-2022 से अनिवार्य)।",
      "आय प्रमाण पत्र की दो संख्याएँ: आय प्रमाण पत्र का Application No और Certificate ID (आय प्रमाण पत्र माता या पिता के नाम का हो — MKSY पोर्टल पर स्कैन/फोटो अपलोड नहीं करना है, केवल ऑनलाइन Verify + Confirm करना है)।",
      "बैंक खाता विवरण (ABPS): भुगतान हेतु निर्धारित खाते का बैंक पासबुक/विवरण (खाता संख्या व IFSC) — पहले माता का Aadhaar-NPCI मैप खाता, न होने पर पिता का; बालिग बालिका श्रेणी 6 में अपना खाता। बैंक के प्रकार: राष्ट्रीयकृत बैंक, क्षेत्रीय ग्रामीण बैंक (RRB) या भारतीय पोस्टल बैंक (IPPB)।",
      "यदि माता या पिता में से किसी का निधन हो गया है: जीवित/मृत्यु स्थिति के अनुसार आवेदक को पोर्टल पर पिता व माता की स्थिति अपडेट करनी होती है; माता-पिता दोनों के निधन पर अभिभावक द्वारा आवेदन में मृत्यु प्रमाण-पत्र संबंधी सत्यापन/अपलोड (CRS API एकीकरण होने तक मृत्यु प्रमाण-पत्र की प्रति) आवश्यक है।",
      "सभी श्रेणियों के लिए साझा: बालिका का नवीनतम पासपोर्ट साइज़ फोटो (श्रेणीवार अपलोड सूची में सभी श्रेणियों में नवीनतम फोटो निर्धारित है)।",
      "श्रेणी 1 (जन्म पर) के अपलोड/सत्यापन: बालिका की नवीनतम फोटो। जन्म प्रमाण-पत्र अपलोड करने की ज़रूरत नहीं है — जन्म प्रमाण-पत्र संख्या और जन्म स्थान से CRS API द्वारा ऑनलाइन सत्यापन होता है।",
      "श्रेणी 2 (टीकाकरण) के दस्तावेज़: बालिका की नवीनतम फोटो और टीकाकरण कार्ड (Immunization Card — पूर्ण टीकाकरण सिद्ध करने के लिए)।",
      "श्रेणी 3 और 4 (कक्षा 1 और कक्षा 6) के दस्तावेज़: बालिका की नवीनतम फोटो। प्रवेश प्रमाण-पत्र केवल उन बालिकाओं का अपलोड करना होता है जो बेसिक शिक्षा परिषद से बाहर के स्कूलों (निजी/अन्य स्कूल) में पढ़ रही हैं — बेसिक शिक्षा परिषद के स्कूलों में छात्र की जानकारी Unique ID से ऑनलाइन सत्यापित हो जाती है।",
      "श्रेणी 3 से 6 के लिए अतिरिक्त अनिवार्य जानकारी: स्कूल का UDISE (यू-डायस) नंबर और बालिका का यूनिक ID (बेसिक शिक्षा विभाग से) अनिवार्य है; APAAR ID देना वैकल्पिक (ऐच्छिक) है।",
      "श्रेणी 5 (कक्षा 9) के दस्तावेज़: बालिका की नवीनतम फोटो और कक्षा 9 में प्रवेश/नामांकन प्रमाण-पत्र (Class 9 admission certificate)।",
      "श्रेणी 6 (स्नातक/डिप्लोमा) के दस्तावेज़: बालिका की नवीनतम फोटो, कक्षा 10 या 12 की अंकतालिका (marksheet — जिसमें उत्तीर्ण सिद्ध हो), संस्था की आईडी (Institution ID) और डिग्री/डिप्लोमा कोर्स में प्रवेश शुल्क जमा करने की रसीद (Admission fee receipt)।",
      "सबमिट करते समय घोषणा: स्कैन किए गए घोषणा-पत्र की जगह फॉर्म में दिए गए 6 बिंदुओं (जैसे आय, बच्चों की संख्या, बालिका की जन्म तिथि आदि) पर ऑनलाइन टिक (चेक) करके डिजिटल सबमिट करना है।",
      "ये दस्तावेज़ अब नहीं माँगे जाते (15.02.2024 GO): बालिका व आवेदक की संयुक्त फोटो, ₹10 के स्टाम्प पर शपथपत्र/हस्ताक्षरित घोषणा-पत्र की अपलोड प्रति, आवेदक या बालिका का अलग पहचान पत्र की हार्ड कॉपी अपलोड, और हर चरण में अलग Kanya Sumangala ID/पावती अपलोड (एक Login ID सभी चरणों के लिए है)।",
    ],
    documentsEn: [
      "Details needed at registration: Applicant's mobile number (for SMS OTP), applicant's name and father/husband name, total number of children in family, number of girls and boys, and whether the 2nd pregnancy was twins (Yes/No).",
      "Address proof: Ration Card / Aadhaar Card / Voter ID / electricity bill / telephone bill (the District, Tehsil, Block, Grampanchayat/Ward and Village selected in registration are used for physical verification).",
      "Mandatory ID numbers: Parivaar ID (mandatory from 24-08-2022), CRS Birth Registration Number (mandatory from 08-09-2022), and Aadhaar number of applicant, father, mother and girl (mandatory from 10-10-2022).",
      "Two numbers of the Income Certificate: The Income Certificate's Application No and Certificate ID (certificate must be in mother or father's name — no scan/photo is uploaded on the MKSY portal, only online Verify + Confirm).",
      "Bank account details (ABPS): Bank passbook/details (account number and IFSC) of the designated account — first mother's Aadhaar-NPCI mapped account, else father's; adult girl's own account in Stage 6. Permitted bank types: nationalized banks, Regional Rural Banks (RRBs) or India Post Payments Bank (IPPB).",
      "If either parent is deceased: Applicant must update the living status of father and mother on the portal; when both parents are deceased and a guardian applies, death certificate verification/upload (copy of death certificate until CRS API integration is active) is required.",
      "Common to all stages: Latest photograph of the girl (all six stages prescribe uploading her latest photo).",
      "Stage 1 (Birth) documents/verification: Latest photo of the girl. No birth certificate upload is needed — online verification is done via CRS API using the birth certificate number and place of birth.",
      "Stage 2 (Immunization) documents: Latest photo of the girl and Immunization Card (to show full immunization).",
      "Stages 3 and 4 (Class 1 and Class 6) documents: Latest photo of the girl. Admission certificate upload is only for girls studying in schools other than Basic Shiksha Parishad schools (private/other schools) — for Basic Shiksha Parishad schools student details are verified online via Unique ID.",
      "Additional mandatory info for Stages 3 to 6: School's UDISE number and the girl's Unique ID (from Basic Shiksha Department) are mandatory; APAAR ID is optional.",
      "Stage 5 (Class 9) documents: Latest photo of the girl and Class 9 admission/enrolment certificate.",
      "Stage 6 (Degree/Diploma) documents: Latest photo of the girl, Class 10 or Class 12 marksheet (showing pass result), Institution ID (संस्था की आईडी) and fee receipt for admission to the degree/diploma course.",
      "Declaration at submission: Instead of uploading a scanned declaration, tick the 6 prescribed points in the form (such as income, number of children, girl's date of birth, etc.) and submit digitally.",
      "Documents NO LONGER required (15.02.2024 GO): Joint photo of girl with applicant, scanned/hard-copy affidavit on ₹10 stamp paper or signed declaration, separate hard-copy upload of identity card of applicant/girl, and separate upload of Kanya Sumangala ID/receipt per stage (one Login ID is used for all stages).",
    ],
    overviewContextHi:
      "इस गाइड के तथ्य उत्तर प्रदेश महिला एवं बाल विकास विभाग के आधिकारिक पोर्टल mksy.up.gov.in (मुखपृष्ठ की पात्रता सूची, लॉगिन पेज सूचना पट्ट, Citizen Process दस्तावेज़, नागरिक रजिस्ट्रेशन मार्गदर्शिका और Income Certificate यूज़र मैनुअल) तथा 15 फरवरी 2024, 20 अगस्त 2022, 16 दिसंबर 2025, 23 फरवरी 2026 और 06 जुलाई 2024 के आधिकारिक आदेश/पत्रों से सीधे जाँचकर लिए गए हैं। आधिकारिक स्रोत ही अंतिम मान्य है — शासनादेश पढ़ते समय PDF के भीतर अंकित दिनांक व विषय देखें, क्योंकि पोर्टल की gov_orders.php सूची में कुछ पंक्तियों में अपलोड की तारीख या दोबारा लगा PDF दिखाई दे सकता है।",
    overviewContextEn:
      "Facts in this guide are taken directly from the official portal of the Uttar Pradesh Department of Women & Child Development, mksy.up.gov.in (homepage eligibility rules, login page notice board, Citizen Process document, citizen registration guide and Income Certificate user manual) and official orders/letters dated 15 Feb 2024, 20 Aug 2022, 16 Dec 2025, 23 Feb 2026 and 06 Jul 2024. The official source is final — when reading a GO PDF check the letter date and subject inside the PDF, because gov_orders.php lists some rows with an upload date or a duplicate PDF link.",
    eligibilityGeneralHi: [
      "आयु गणना का तरीका: किसी श्रेणी के लिए उम्र आज की तारीख में बालिका के जन्म दिनांक से जोड़कर निकालें — जैसे 1 साल पूरा होने का मतलब जन्म-तारीख वाले दिन पूरा होना है। पोर्टल खुद जन्म-तिथि से हिसाब लगाता है, इसलिए फॉर्म खुलने से पहले केवल अनुमान पर दूसरी श्रेणी में न आवेदन करें।",
      "घर बैठे खुद से पहले मिलान करें: आय प्रमाण पत्र में जो माता या पिता का नाम है, उसकी स्पेलिंग और आधार कार्ड/पोर्टल में डाले जाने वाले नाम से मेल खाता है या नहीं, यह पहले जांच लें — इसी से Name Mismatch की समस्या टलती है।",
      "पता सत्यापन से जुड़ी सलाह: जिला, तहसील, ब्लॉक/परगना और ग्राम पंचायत/वार्ड वही दर्ज करें जहाँ परिवार वास्तव में रहता है, क्योंकि सत्यापन इसी पते पर खण्ड विकास अधिकारी या उप जिलाधिकारी के माध्यम से होता है।",
      "दो बच्चों की शर्त में सुधार का ध्यान रखें: परिवार में कुल बच्चों की गिनती और लड़कियों की संख्या भरते समय दूसरी गर्भावस्था वाले जुड़वां अपवाद की ही शर्त लागू करें — सामान्य स्थिति में 2 से अधिक बच्चों या 2 से अधिक बेटियों पर योजना नियम लागू होता है।",
      "संबंध (Relation) गलत न चुनें: घर से माँ या पिता आवेदन कर रहे हैं तो Father/Mother चुनें; केवल 18 वर्ष या अधिक की बेटी स्वयं अपने श्रेणी 6 फॉर्म के लिए Self चुने।",
    ],
    eligibilityGeneralEn: [
      "How to count age: Calculate age from the girl's date of birth — e.g., completing 1 year means reaching the exact birthday. The portal computes this from date of birth itself, so do not apply in a second category on guesswork while another category's form is open.",
      "Match names at home first: Compare the spelling of the mother/father's name on the Income Certificate with Aadhaar/portal records before filling — this prevents the common Name Mismatch error.",
      "Address for field verification: Enter the District, Tehsil, Block/Pargana and Grampanchayat/Ward where the family actually lives, because physical verification is conducted by BDO or SDM for that area.",
      "Check the 2-child rule carefully: Count total children and girls accurately — apply the twin exception only if your family genuinely meets the prescribed first-delivery girl + second-delivery twin girls condition.",
      "Choose Relation correctly: Mother or father applying from home should select Father or Mother; only a girl aged 18 or above applying for her own Stage 6 selects 'Self'.",
    ],
    documentsGeneralHi: [
      "आय प्रमाण पत्र पहले बनवा लें: यदि माता या पिता के नाम का आय प्रमाण पत्र नहीं है, तो उत्तर प्रदेश e-District पोर्टल (edistrict.up.gov.in) या CSC/Jan Seva Kendra से पहले प्रमाण पत्र बनवाना समय बचाता है — तभी आपको Application No और Certificate ID मिलेंगे।",
      "परिवार ID और जन्म प्रमाण-पत्र हाथ में रखें: राशन कार्ड/परिवार ID और CRS वाला जन्म प्रमाण-पत्र (जिस पर जन्म पंजीकरण संख्या हो) सामने रखकर ही रजिस्ट्रेशन शुरू करें ताकि संख्या गलत न लिखें।",
      "बैंक खाते की जांच बैंक शाखा में करवा लें: बैंक खाता सक्रिय हो और उसमें Aadhaar-NPCI मैपिंग (ABPS के लिए) होने की पुष्टि अपनी बैंक शाखा से करवा लें। यदि खाता पासबुक से खुला नाम मेल खाए तो भुगतान में दिक्कत नहीं आती।",
      "स्कूल से UDISE और Unique ID पूछ लें: श्रेणी 3 से 6 में आवेदन करने से पहले स्कूल के प्रधानाचार्य/शिक्षक से स्कूल का UDISE कोड और बालिका का बेसिक शिक्षा Unique ID पूछकर लिख लें (APAAR ID भी हो तो साथ रखें)।",
      "फोटो और शुल्क रसीद साफ रखें: श्रेणी 6 के लिए संस्था की ID (संस्था से पूछें) और प्रवेश शुल्क की असली रसीद अलग से सुरक्षित रखें; सबसे स्पष्ट नवीनतम फोटो का JPG/PNG या PDF चयन पोर्टल पर दिखाए गए साइज़ सीमा के अनुसार रखें।",
    ],
    documentsGeneralEn: [
      "Get the Income Certificate ready first: If the family does not already have an income certificate in the mother's or father's name, apply first via the UP e-District portal (edistrict.up.gov.in) or a CSC/Jan Seva Kendra — you will need its Application No and Certificate ID.",
      "Keep Parivar ID and birth certificate handy: Keep the Ration Card / Parivar ID and CRS Birth Certificate (with birth registration number) open in front of you while registering so numbers are typed without mistakes.",
      "Confirm bank account readiness at your branch: Ask your bank branch to confirm the account is active and Aadhaar-NPCI mapped (ABPS) for Direct Benefit Transfer. Make sure the passbook name details match.",
      "Ask school for UDISE and Unique ID: Before applying in Stages 3 to 6, note down the school's UDISE code and the girl's Basic Shiksha Unique ID from the school teacher/principal (also keep APAAR ID if allotted).",
      "Keep photo and fee receipt clean: For Stage 6, get the Institution ID from the institution and keep the original admission fee receipt safe; choose a clear latest photograph within the file-size/format limit shown on the portal.",
    ],
    stagesFlowHi: [
      "पंजीकरण व Login ID प्राप्त करें",
      "लॉगिन → आधार व आय प्रमाण पत्र सत्यापन",
      "श्रेणी चुनें व फॉर्म डिजिटल सबमिट करें",
      "BDO/SDM भौतिक सत्यापन (30 दिन)",
      "DPO समीक्षा (पुनः सत्यापन में +45 दिन)",
      "DM समिति स्वीकृति → ABPS DBT भुगतान",
    ],
    stagesFlowEn: [
      "Register & Get Login ID",
      "Login → Verify Aadhaar & Income Certificate",
      "Select Category & Submit Digitally",
      "BDO/SDM Field Verification (30 Days)",
      "DPO Scrutiny (+45 Days if Re-verification)",
      "DM Committee Sanction → ABPS DBT Payment",
    ],
    stagesNoteHi:
      "ये चरण आधिकारिक प्रक्रिया व सत्यापन शृंखला दिखाते हैं — निर्धारित 30 दिन (और चयनित पुनः सत्यापन में 45 दिन अतिरिक्त) प्रशासनिक कार्रवाई की समय-सीमा हैं; अंतिम भुगतान सत्यापन सफल होने और जिला समिति की स्वीकृति मिलने के बाद ही होता है।",
    stagesNoteEn:
      "These steps show the official process and verification chain — the prescribed 30 days (and 45 additional days for selected re-verification) are administrative timelines; final payment happens only after successful verification and district committee sanction.",
  },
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
    jobs: `यह अपडेट ${item.organization} की भर्ती/रिक्ति संबंधी जानकारी है (स्रोत फ़ीड: ${item.sourceName})। आवेदन करने से पहले पदों की संख्या, शैक्षणिक योग्यता, आयु सीमा, शुल्क और चयन प्रक्रिया के लिए ऊपर दिए गए मुख्य विवरण, तिथि तालिका और नोटिफिकेशन/आवेदन लिंक देखें। लिंक मुख्य रूप से ${domain} और संबंधित पोर्टल पर खुलते हैं।`,
    results: `यह अपडेट ${item.organization} के परिणाम / मेरिट लिस्ट / स्कोरकार्ड से जुड़ा है (स्रोत फ़ीड: ${item.sourceName})। ऊपर दिए गए Result / Admit Card या वेबसाइट लिंक से परिणाम पोर्टल (${domain}) खोलकर Roll Number या Application Number से स्कोरकार्ड देखें। स्कोरकार्ड PDF सेव कर लें और अगली प्रक्रिया (DV/साक्षात्कार/काउंसलिंग) की तारीखों पर नज़र रखें।`,
    "admit-cards": `यह अपडेट ${item.organization} के प्रवेश पत्र (Admit Card / Hall Ticket) या परीक्षा सूचना से जुड़ा है (स्रोत फ़ीड: ${item.sourceName})। ऊपर दिए गए लिंक से पोर्टल (${domain}) खोलें, लॉगिन कर प्रवेश पत्र डाउनलोड करें और अपना नाम, फोटो, परीक्षा केंद्र, तारीख, शिफ्ट और रिपोर्टिंग समय जांच लें।`,
    schemes: `यह अपडेट ${item.organization} / ${item.sourceName} से जुड़ी सरकारी योजना या कल्याणकारी कार्यक्रम की जानकारी है। योजना की पात्रता, आवेदन प्रक्रिया और लागू अंतिम तिथि के लिए इस पेज के विवरण और दिए गए पोर्टल/विज्ञप्ति लिंक (${domain}) देखें।`,
    exams: `यह अपडेट ${item.organization} की परीक्षा सूचना, समय-सारणी, उत्तर कुंजी (Answer Key) या संशोधन (Corrigendum) से जुड़ा है (स्रोत फ़ीड: ${item.sourceName})। परीक्षा तिथि, आपत्ति विंडो और निर्देशों के लिए ऊपर दिए गए नोटिफिकेशन लिंक और संबंधित पोर्टल (${domain}) देखें।`,
    notifications: `यह अपडेट ${item.organization} / ${item.sourceName} द्वारा जारी सूचना या प्रेस विज्ञप्ति है। संबंधित विवरण, संलग्न दस्तावेज़ और निर्धारित कार्रवाई (आवेदन, सुधार, आपत्ति या दस्तावेज़ डाउनलोड) के लिए ऊपर दिए गए लिंक (${domain}) खोलें।`,
  };
  const overviewContextEnMap: Record<CategoryId, string> = {
    jobs: `This is a recruitment/vacancy update related to ${item.organization} (source feed: ${item.sourceName}). Review the Key Details cards, Important Dates and Fee tables above, then open the Notification PDF and Apply Online links to check post-wise vacancies, eligibility, age limits, fee and selection stages. Links open ${domain} and related portals.`,
    results: `This update covers a result, merit list or scorecard release related to ${item.organization} (source feed: ${item.sourceName}). Use the Result / Download links above to open the concerned portal (${domain}) and check your result with Roll Number or Application Number. Save your scorecard PDF and track upcoming DV, interview or counselling dates.`,
    "admit-cards": `This is an admit card / hall ticket / exam notice update from ${item.organization} (source feed: ${item.sourceName}). Open the admit card link above to reach the portal (${domain}), log in with your registration credentials and verify your name, photo, exam centre, date, shift and reporting time.`,
    schemes: `This update relates to a government welfare scheme or public programme from ${item.organization} (source feed: ${item.sourceName}). Check the eligibility, application process and key dates above and open the linked scheme page or guidelines (${domain}) for full terms.`,
    exams: `This update covers an exam schedule, answer key, syllabus or corrigendum related to ${item.organization} (source feed: ${item.sourceName}). Check the dates table above and open the notification links to view objection windows and exam instructions on ${domain} and linked pages.`,
    notifications: `This is a public notice / press release update via ${item.sourceName} (${item.organization}). Use the links above (${domain}) to read the full text, download attachments and complete any prescribed action such as applying, corrections, objections or registration.`,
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
    : item.referenceUrl && infoElig.length
      ? dedupeStrings(infoElig).slice(0, 6)
      : dedupeStrings([...pdfElig, ...infoElig]).slice(0, 6);

  const eligibilityOfficialSource = curated
    ? curated.verifiedDirect
      ? hi
        ? "सीधे आधिकारिक पोर्टल, शासनादेश और सरकारी विज्ञप्तियों से सत्यापित शर्तें"
        : "Verified directly from official portal, government orders and official releases"
      : hi
        ? "योजना/पोर्टल के प्रकाशित नियमों के अनुसार मुख्य पात्रता बिंदु"
        : "Key eligibility points under published scheme/portal rules"
    : item.referenceUrl
      ? hi
        ? `स्रोत विवरण तालिका से जानकारी (${item.referenceName || "Sarkari Result"} / ${noticeHost})`
        : `From source information tables (${item.referenceName || "Sarkari Result"} / ${noticeHost})`
      : hi
        ? `नोटिफिकेशन / PDF से निकाली गई मूल पंक्तियाँ (${noticeHost})`
        : `Lines extracted from notification / PDF (${noticeHost})`;

  const documentsOfficial = curated
    ? hi
      ? curated.documentsHi
      : curated.documentsEn
    : pdfDocs;
  const documentsOfficialNote = curated
    ? curated.verifiedDirect
      ? hi
        ? "सीधे आधिकारिक पोर्टल, शासनादेश और मैनुअल से सत्यापित दस्तावेज़ सूची"
        : "Document checklist verified directly from the official portal, government orders and manuals"
      : undefined
    : pdfDocs.length
      ? hi
        ? item.referenceUrl
          ? "ऊपर की पंक्तियाँ स्रोत विवरण से ली गई हैं — प्रारूप व साइज़ के लिए लिंक किया गया नोटिफिकेशन देखें।"
          : "ऊपर की पंक्तियाँ PDF से मूल रूप में ली गई हैं — सटीक प्रारूप व साइज़ के लिए संबंधित PDF पढ़ें।"
        : item.referenceUrl
          ? "Lines above are listed on the source detail page — open the linked notification for exact file format and size."
          : "Lines above are extracted verbatim from the PDF — read it for exact format and size specifications."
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
    `लिंक खोलने पर ब्राउज़र में दिखने वाला डोमेन नाम जांच लें — मुख्य लिंक ${domain} पर जाता है, अन्य लिंक अलग-अलग वेबसाइट होस्ट पर हो सकते हैं।`,
    "शुल्क भुगतान या OTP किसी भी चरण में तभी करें जब आप संबंधित आवेदन/परीक्षा पोर्टल के आधिकारिक भुगतान पेज पर हों।",
  ];
  const processNotesEn = [
    `Check the domain shown in your browser address bar after clicking — the main link goes to ${domain}, while additional links may open other hosts.`,
    "Only enter payment details or OTPs when you are on the payment page reached through the application/exam portal flow.",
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
      /date|begin|start|commencement|तिथि|शुरू|schedule|timeline|window|opening|closing|release date|intimation/i.test(
        kv.labelEn + " " + kv.labelHi
      ) &&
      kv.value &&
      kv.value.length < 110
  );
  for (const kv of extraInfoDates.slice(0, 5)) {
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
  const feeLines = infoFee.length
    ? dedupeStrings(infoFee)
    : dedupeStrings((item.pdfFacts?.fee || []).slice(0, 4));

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
      title: hi
        ? item.referenceUrl
          ? "स्रोत विवरण में दिया गया प्रक्रिया / निर्देश"
          : "नोटिफिकेशन / PDF में उल्लिखित प्रक्रिया व निर्देश"
        : item.referenceUrl
          ? "Process / instructions listed in the source details"
          : "Process instructions stated in the notification",
      items: pdfProcess,
    });
  }
  if (pdfContacts.length) {
    pdfProcessAndHelp.push({
      title: hi ? "संपर्क / सहायता विवरण (Helpdesk Details)" : "Contact / Helpdesk Details",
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

  const pickOverride = (
    h?: string | string[],
    e?: string | string[]
  ): string | string[] | undefined => {
    const val = hi ? h : e;
    return val !== undefined && (typeof val === "string" ? val.length > 0 : val.length > 0) ? val : undefined;
  };

  const overviewContextOverride = pickOverride(curated?.overviewContextHi, curated?.overviewContextEn);
  const eligibilityGeneralOverride = pickOverride(curated?.eligibilityGeneralHi, curated?.eligibilityGeneralEn);
  const documentsGeneralOverride = pickOverride(curated?.documentsGeneralHi, curated?.documentsGeneralEn);
  const stagesFlowOverride = pickOverride(curated?.stagesFlowHi, curated?.stagesFlowEn);
  const stagesNoteOverride = pickOverride(curated?.stagesNoteHi, curated?.stagesNoteEn);

  return {
    lang,
    overviewContext: (overviewContextOverride as string) || (hi ? overviewContextHiMap[item.category] : overviewContextEnMap[item.category]),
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
    eligibilityGeneral: (eligibilityGeneralOverride as string[]) || (hi ? eligibilityGeneralHi[item.category] : eligibilityGeneralEn[item.category]),
    eligibilityGeneralNote: curated?.eligibilityGeneralHi || curated?.eligibilityGeneralEn
      ? hi
        ? "यह भाग सामान्य मार्गदर्शन और व्यावहारिक सलाह है (आधिकारिक नियम ऊपर हैं) — आवेदन से पहले मूल शासनादेश/पोर्टल से पुष्टि करें।"
        : "This section is general guidance and practical tips (official rules are listed above) — verify on the official GO/portal before applying."
      : hi
        ? "यह सामान्य मार्गदर्शन है ताकि आप समझें किन बिंदुओं पर पात्रता तय होती है — सटीक आयु, प्रतिशत, आय सीमा और योग्यता के लिए ऊपर दिया गया आधिकारिक PDF/पोर्टल ही मान्य है।"
        : "This is general guidance on how eligibility is determined — exact age, marks, income ceilings and qualifications are governed only by the official PDF/portal linked above.",
    documentsOfficial,
    documentsOfficialNote,
    documentsGeneral: (documentsGeneralOverride as string[]) || (hi ? documentsGeneralHi[item.category] : documentsGeneralEn[item.category]),
    documentsGeneralNote: curated?.documentsGeneralHi || curated?.documentsGeneralEn
      ? hi
        ? "यह भाग सामान्य तैयारी की सलाह है (आधिकारिक दस्तावेज़ सूची ऊपर है) — अपलोड के प्रारूप व साइज़ की सीमा पोर्टल पर दिखाई जाने वाली सूचना के अनुसार रखें।"
        : "This section is general preparation advice (the official document checklist is above) — keep file formats and size limits as shown on the portal during upload."
      : hi
        ? "यह सामान्य दस्तावेज़ चेकलिस्ट है — आधिकारिक विज्ञप्ति में विशेष दस्तावेज़, प्रारूप या प्रमाण पत्र जारी करने की अंतिम तिथि अलग से बताई जा सकती है।"
        : "This is a general document checklist — the official notification may prescribe specific formats, certificates or issue dates.",
    processSteps,
    processIsGeneral,
    processNotes: hi ? processNotesHi : processNotesEn,
    pdfProcessAndHelp,
    datesRows,
    feeLines,
    stagesFlow: (stagesFlowOverride as string[]) || (hi ? stagesFlowMapHi[item.category] : stagesFlowMapEn[item.category]),
    stagesNote: (stagesNoteOverride as string) || stagesNote,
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
