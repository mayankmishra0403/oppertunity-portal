import type { CategoryId, Lang, UpdateItem } from "./types";

export type HubGroup = "board" | "qualification" | "state" | "topic" | "scheme";

export interface KeywordHub {
  slug: string;
  group: HubGroup;
  nameEn: string;
  nameHi: string;
  shortEn: string;
  shortHi: string;
  titleEn: string;
  titleHi: string;
  descEn: string;
  descHi: string;
  introEn: string;
  introHi: string;
  keywords: string[];
  matchTerms: RegExp[];
  categories?: CategoryId[];
  custom?: "active-last-date";
}

interface HubDefInput {
  slug: string;
  group: HubGroup;
  nameEn: string;
  nameHi: string;
  shortEn?: string;
  shortHi?: string;
  titleEn?: string;
  titleHi?: string;
  descEn?: string;
  descHi?: string;
  introEn?: string;
  introHi?: string;
  keywords: string[];
  matchTerms: RegExp[];
  categories?: CategoryId[];
  custom?: "active-last-date";
}

const GROUP_LABEL: Record<HubGroup, { en: string; hi: string }> = {
  board: { en: "Exam Board / Organization", hi: "परीक्षा बोर्ड / संगठन" },
  qualification: { en: "Qualification Wise Jobs", hi: "योग्यता अनुसार नौकरी" },
  state: { en: "State / UT Wise Sarkari Updates", hi: "राज्य / केंद्र शासित प्रदेश अनुसार" },
  topic: { en: "Popular Sarkari Topics", hi: "लोकप्रिय सरकारी विषय" },
  scheme: { en: "Government Schemes / Yojana", hi: "सरकारी योजनाएं (Yojana)" },
};

export function hubGroupLabel(group: HubGroup, lang: Lang): string {
  return GROUP_LABEL[group][lang];
}

function hubTitleBaseEn(label: string): string {
  const cleaned = label
    .replace(/\s*\([^)]*\)\s*/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  return cleaned
    .replace(/\s+(Sarkari Result & Jobs|Govt Jobs & Results|Sarkari Result & Govt Jobs|Jobs & Results)$/i, "")
    .trim();
}

function hubTitleBaseHi(label: string): string {
  const cleaned = label
    .replace(/\s*\([^)]*\)\s*/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  return cleaned
    .replace(/\s*(सरकारी रिजल्ट और नौकरी|सरकारी नौकरी और रिजल्ट|नौकरी और रिजल्ट|नौकरी)$/u, "")
    .trim();
}

function makeHub(input: HubDefInput): KeywordHub {
  const shortEn = input.shortEn || input.nameEn;
  const shortHi = input.shortHi || input.nameHi;
  const baseEn = hubTitleBaseEn(shortEn) || shortEn;
  const baseHi = hubTitleBaseHi(shortHi) || shortHi;
  const qualEn = /\bjob(s)?\b/i.test(baseEn) ? baseEn : `${baseEn} Jobs`;
  const qualHi = baseHi.includes("नौकरी") ? baseHi : `${baseHi} नौकरी`;
  const year = new Date().getFullYear();

  const titleEn =
    input.titleEn ||
    (input.group === "state"
      ? `${baseEn} Sarkari Result & Jobs ${year} — Bharti`
      : input.group === "qualification"
        ? `${qualEn} ${year} — Sarkari Result & Bharti`
        : input.group === "topic"
          ? `${baseEn} ${year} — Sarkari Updates & Direct Links`
          : input.group === "scheme"
            ? `${baseEn} ${year} — Sarkari Yojana & Benefits`
            : `${baseEn} ${year} — Sarkari Result, Admit Card & Answer Key`);
  const titleHi =
    input.titleHi ||
    (input.group === "state"
      ? `${baseHi} सरकारी रिजल्ट और नौकरी ${year}`
      : input.group === "qualification"
        ? `${qualHi} ${year} — सरकारी रिजल्ट और भर्ती`
        : input.group === "topic"
          ? `${baseHi} ${year} — सरकारी अपडेट और सीधे लिंक`
          : input.group === "scheme"
            ? `${baseHi} ${year} — पात्रता, लाभ और आवेदन अपडेट`
            : `${baseHi} ${year} — सरकारी रिजल्ट, एडमिट कार्ड, उत्तर कुंजी`);

  const descEn =
    input.descEn ||
    `Latest ${shortEn} updates ${year}: sarkari jobs, notifications, results, admit cards, answer keys and important dates in English & Hindi with direct links.`;
  const descHi =
    input.descHi ||
    `${shortHi} से जुड़े नवीनतम अपडेट ${year}: सरकारी नौकरी भर्ती, रिजल्ट, प्रवेश पत्र (Admit Card), उत्तर कुंजी, तिथियां और सीधे लिंक हिन्दी व English में।`;

  const introEn =
    input.introEn ||
    `Track every new ${shortEn} recruitment form, exam notification, admit card release, answer key, result and merit list on one page. This hub collects matching updates from both official recruitment portals and Sarkari Result listings, refreshed automatically every 30 minutes so you see dates, fees, eligibility and apply links without jumping across multiple boards.`;
  const introHi =
    input.introHi ||
    `इस पेज पर ${shortHi} से संबंधित नई भर्ती फॉर्म, परीक्षा सूचना, एडमिट कार्ड, उत्तर कुंजी, रिजल्ट और मेरिट लिस्ट एक साथ मिलेंगे। यह हब सरकारी पोर्टल और Sarkari Result दोनों के मिलते-जुलते अपडेट जोड़ता है और हर 30 मिनट में अपने आप अपडेट होता है — तिथि, शुल्क, योग्यता और सीधे लिंक सहित।`;

  return {
    slug: input.slug,
    group: input.group,
    nameEn: input.nameEn,
    nameHi: input.nameHi,
    shortEn,
    shortHi,
    titleEn: titleEn.slice(0, 140),
    titleHi: titleHi.slice(0, 140),
    descEn,
    descHi,
    introEn,
    introHi,
    keywords: Array.from(new Set([...input.keywords, `${shortEn} 2026`, `${shortEn} Sarkari Result`, `${shortEn} latest update`])),
    matchTerms: input.matchTerms,
    categories: input.categories,
    custom: input.custom,
  };
}

const HUB_DEFS: HubDefInput[] = [
  // ---------- Boards & Recruiting Organizations ----------
  {
    slug: "ssc",
    group: "board",
    nameEn: "SSC (Staff Selection Commission)",
    nameHi: "SSC (स्टाफ चयन आयोग)",
    keywords: ["ssc", "ssc cgl", "ssc chsl", "ssc mts", "ssc gd", "ssc stenographer", "ssc cpo", "ssc je", "ssc result", "ssc admit card", "ssc answer key", "ssc calendar", "staff selection commission", "एसएससी"],
    matchTerms: [/\bssc\b/i, /staff selection commission/i],
  },
  {
    slug: "upsc",
    group: "board",
    nameEn: "UPSC (Union Public Service Commission)",
    nameHi: "UPSC (संघ लोक सेवा आयोग)",
    keywords: ["upsc", "upsc cse", "ias exam", "civil services", "upsc cds", "upsc nda", "upsc capf", "upsc ies", "upsc engineering services", "upsc prelims result", "upsc mains result", "संघ लोक सेवा आयोग"],
    matchTerms: [/\bupsc\b/i, /union public service commission/i, /civil services examination/i],
  },
  {
    slug: "railway-rrb",
    group: "board",
    nameEn: "Railway Jobs & RRB",
    nameHi: "रेलवे नौकरी और RRB",
    keywords: ["railway job", "rrb", "railway recruitment", "rrb ntpc", "rrb group d", "rrb alp", "rrb technician", "rrb je", "rrb result", "rrb admit card", "rrb exam date", "रेलवे भर्ती"],
    matchTerms: [/\brrb\b/i, /railways?\b/i, /रेलवे/i],
  },
  {
    slug: "ibps",
    group: "board",
    nameEn: "IBPS (Bank PO, Clerk & RRB)",
    nameHi: "IBPS (बैंक PO, क्लर्क व RRB)",
    keywords: ["ibps", "ibps po", "ibps clerk", "ibps so", "ibps rrb", "ibps cwe", "bank po", "bank clerk", "ibps admit card", "ibps result"],
    matchTerms: [/\bibps\b/i, /institute of banking personnel/i],
  },
  {
    slug: "sbi",
    group: "board",
    nameEn: "SBI (State Bank of India) Jobs & Results",
    nameHi: "SBI (भारतीय स्टेट बैंक) भर्ती और रिजल्ट",
    keywords: ["sbi", "sbi po", "sbi clerk", "sbi so", "sbi ja", "sbi apprentice", "state bank of india recruitment", "sbi result", "sbi admit card"],
    matchTerms: [/\bsbi\b/i, /state bank of india/i],
  },
  {
    slug: "bank-jobs",
    group: "board",
    nameEn: "All Bank Jobs (Govt & Public Sector Banks)",
    nameHi: "सभी बैंक भर्ती (सरकारी और सार्वजनिक क्षेत्र बैंक)",
    keywords: ["bank jobs", "bank bharti", "bank recruitment", "rbi jobs", "nabard", "sidbi", "bank of baroda", "pnb", "canara bank", "union bank", "bank vacancy", "बैंक भर्ती"],
    matchTerms: [/\bibps\b/i, /\bsbi\b/i, /state bank of india/i, /reserve bank of india/i, /\brbi\b/i, /nabard/i, /bank of baroda/i, /punjab national bank/i, /\bpnb\b/i, /canara bank/i, /union bank/i, /bank recruitment/i, /bank po\b/i, /bank clerk/i, /cooperative bank/i, /regional rural bank/i],
  },
  {
    slug: "nta",
    group: "board",
    nameEn: "NTA (National Testing Agency) Exams",
    nameHi: "NTA (नेशनल टेस्टिंग एजेंसी) परीक्षाएं",
    keywords: ["nta", "national testing agency", "nta result", "nta admit card", "nta answer key", "cuet", "ugc net", "jee main"],
    matchTerms: [/\bnta\b/i, /national testing agency/i],
  },
  {
    slug: "neet",
    group: "board",
    nameEn: "NEET UG / PG (Exam, Result & Counselling)",
    nameHi: "NEET UG / PG (परीक्षा, रिजल्ट और काउंसलिंग)",
    keywords: ["neet", "neet ug", "neet pg", "neet result", "neet admit card", "neet answer key", "neet counselling", "mcc neet"],
    matchTerms: [/\bneet\b/i],
  },
  {
    slug: "jee",
    group: "board",
    nameEn: "JEE Main & JEE Advanced",
    nameHi: "JEE Main और JEE Advanced",
    keywords: ["jee", "jee main", "jee advanced", "jee mains result", "jee admit card", "nata", "engineering entrance"],
    matchTerms: [/\bjee\b/i],
  },
  {
    slug: "cuet",
    group: "board",
    nameEn: "CUET UG & PG Admission",
    nameHi: "CUET UG और PG प्रवेश",
    keywords: ["cuet", "cuet ug", "cuet pg", "cuet result", "cuet admit card", "cuet exam date", "common university entrance test"],
    matchTerms: [/\bcuet\b/i, /common university entrance test/i],
  },
  {
    slug: "ugc-net",
    group: "board",
    nameEn: "UGC NET & CSIR NET",
    nameHi: "UGC NET और CSIR NET",
    keywords: ["ugc net", "csir net", "ugc net result", "ugc net admit card", "ugc net answer key", "jrf", "net exam"],
    matchTerms: [/ugc[- ]net/i, /csir[- ]net/i, /\bnet examination\b/i],
  },
  {
    slug: "ctet",
    group: "board",
    nameEn: "CTET & Teacher Eligibility Tests (TET)",
    nameHi: "CTET और शिक्षक पात्रता परीक्षा (TET)",
    keywords: ["ctet", "tet", "uptet", "btet", "stet", "teacher eligibility test", "ctet result", "ctet admit card", "ctet answer key", "ctet certificate"],
    matchTerms: [/\bctet\b/i, /\btet\b/i, /teacher eligibility/i, /shikshak.*eligibility/i],
  },
  {
    slug: "upsssc",
    group: "board",
    nameEn: "UPSSSC (UP Subordinate Services Selection Commission)",
    nameHi: "UPSSSC (उत्तर प्रदेश उप-निर्वाचक सेवा चयन आयोग)",
    keywords: ["upsssc", "upsssc pet", "upsssc result", "upsssc admit card", "upsssc answer key", "upsssc chakbandi", "upsssc health worker", "upsssc stenographer"],
    matchTerms: [/\bupsssc\b/i],
  },
  {
    slug: "uppsc",
    group: "board",
    nameEn: "UPPSC (UP Public Service Commission)",
    nameHi: "UPPSC (उत्तर प्रदेश लोक सेवा आयोग)",
    keywords: ["uppsc", "uppsc pcs", "uppsc result", "uppsc admit card", "uppsc exam date", "uppsc ro aro", "uppcs"],
    matchTerms: [/\buppsc\b/i, /\buppcs\b/i],
  },
  {
    slug: "bpsc",
    group: "board",
    nameEn: "BPSC (Bihar Public Service Commission)",
    nameHi: "BPSC (बिहार लोक सेवा आयोग)",
    keywords: ["bpsc", "bpsc result", "bpsc admit card", "bpsc exam date", "bpsc 70th", "bpsc 71st", "bpsc aao", "bpsc cce"],
    matchTerms: [/\bbpsc\b/i],
  },
  {
    slug: "bssc-bihar",
    group: "board",
    nameEn: "BSSC Bihar (Staff Selection Commission Bihar)",
    nameHi: "BSSC बिहार (बिहार कर्मचारी चयन आयोग)",
    keywords: ["bssc", "bssc inter level", "bssc cgl", "bssc stenographer", "bssc result", "bssc admit card"],
    matchTerms: [/\bbssc\b/i, /bihar staff selection/i, /bihar ssc\b/i],
  },
  {
    slug: "rpsc",
    group: "board",
    nameEn: "RPSC (Rajasthan Public Service Commission)",
    nameHi: "RPSC (राजस्थान लोक सेवा आयोग)",
    keywords: ["rpsc", "rpsc ras", "rpsc result", "rpsc admit card", "rpsc si", "rpsc exam date", "rajasthan pcs"],
    matchTerms: [/\brpsc\b/i],
  },
  {
    slug: "rssb-rsmssb",
    group: "board",
    nameEn: "RSSB & RSMSSB (Rajasthan Bharti)",
    nameHi: "RSSB और RSMSSB (राजस्थान भर्ती)",
    keywords: ["rssb", "rsmssb", "rajasthan ldc", "rajasthan patwari", "rajasthan junior assistant", "rajasthan bharti", "rsmssb result"],
    matchTerms: [/\brssb\b/i, /\brsmssb\b/i, /rajasthan staff selection/i],
  },
  {
    slug: "mppsc",
    group: "board",
    nameEn: "MPPSC (Madhya Pradesh PSC)",
    nameHi: "MPPSC (मध्य प्रदेश लोक सेवा आयोग)",
    keywords: ["mppsc", "mppsc result", "mppsc admit card", "mppsc exam date", "mppsc sse", "mppsc pre", "mppsc mains"],
    matchTerms: [/\bmppsc\b/i],
  },
  {
    slug: "mpsc",
    group: "board",
    nameEn: "MPSC (Maharashtra Public Service Commission)",
    nameHi: "MPSC (महाराष्ट्र लोक सेवा आयोग)",
    keywords: ["mpsc", "mpsc result", "mpsc admit card", "mpsc state service", "mpsc exam date"],
    matchTerms: [/\bmpsc\b/i],
  },
  {
    slug: "psc-state",
    group: "board",
    nameEn: "State PSC & SSC Boards (All States)",
    nameHi: "राज्य लोक सेवा आयोग और राज्य SSC बोर्ड",
    keywords: ["state psc", "psc recruitment", "psc result", "hpsc", "ppsc", "hppsc", "ukpsc", "uksssc", "jpsc", "cgpsc", "opsc", "wbpsc", "wbssc", "hssc", "tspsc", "appsc", "kpsc", "tnpsc", "gpsc", "apspsc"],
    matchTerms: [/\bhpsc\b/i, /\bppsc\b/i, /\bhppsc\b/i, /\bukpsc\b/i, /\buksssc\b/i, /\bjpsc\b/i, /\bcgpsc\b/i, /\bopsc\b/i, /\bwbpsc\b/i, /\bwbssc\b/i, /\bhssc\b/i, /\btspsc\b/i, /\bappsc\b/i, /\bkpsc\b/i, /\btnpsc\b/i, /\bgpsc\b/i, /public service commission/i],
  },
  {
    slug: "ssc-gd",
    group: "board",
    nameEn: "SSC GD Constable & CAPF",
    nameHi: "SSC GD सिपाही और CAPF",
    keywords: ["ssc gd", "ssc gd constable", "gd constable", "capf", "bsf constable", "crpf constable", "itbp constable", "ssb constable", "cisf constable", "ssc gd result", "ssc gd admit card"],
    matchTerms: [/ssc gd\b/i, /\bgd constable\b/i, /general duty constable/i, /\bcapf\b/i],
  },
  {
    slug: "police-bharti",
    group: "board",
    nameEn: "Police Bharti (Constable, SI, ASI)",
    nameHi: "पुलिस भर्ती (सिपाही, कांस्टेबल, SI, ASI)",
    keywords: ["police bharti", "police recruitment", "constable bharti", "si bharti", "sub inspector", "police vacancy", "home guard", "up police", "bihar police", "rajasthan police", "delhi police", "पुलिस भर्ती"],
    matchTerms: [/police/i, /\bconstable\b/i, /sub[- ]inspector/i, /\bsi (vacancy|bharti|recruitment|exam|result)/i, /home guard/i],
  },
  {
    slug: "defence-jobs",
    group: "board",
    nameEn: "Defence Jobs (Army, Navy, Air Force, CAPF)",
    nameHi: "डिफेंस नौकरी (सेना, नौसेना, वायु सेना)",
    keywords: ["defence jobs", "army bharti", "navy recruitment", "air force recruitment", "indian army", "indian navy", "indian air force", "agniveer", "bsf", "crpf", "itbp", "cisf", "capf"],
    matchTerms: [/indian army/i, /indian navy/i, /indian air force/i, /\barmy\b/i, /\bnavy\b/i, /\bair force\b/i, /agniveer/i, /\bbsf\b/i, /\bcrpf\b/i, /\bitbp\b/i, /\bcisf\b/i, /defence/i, /ministry of defence/i],
  },
  {
    slug: "indian-army",
    group: "board",
    nameEn: "Indian Army Recruitment",
    nameHi: "भारतीय सेना (Indian Army) भर्ती",
    keywords: ["indian army", "army recruitment", "army agniveer", "army rally", "territorial army", "army clerk", "army tradesman", "indian army result"],
    matchTerms: [/indian army/i, /army recruitment/i, /army agniveer/i, /territorial army/i, /\barmy public school\b/i],
  },
  {
    slug: "indian-navy",
    group: "board",
    nameEn: "Indian Navy & Indian Coast Guard",
    nameHi: "भारतीय नौसेना और तटरक्षक (Indian Navy)",
    keywords: ["indian navy", "navy recruitment", "navy agniveer", "navy ssr", "navy mr", "coast guard", "icg recruitment", "navy result"],
    matchTerms: [/indian navy/i, /navy recruitment/i, /navy agniveer/i, /coast guard/i],
  },
  {
    slug: "indian-air-force",
    group: "board",
    nameEn: "Indian Air Force (IAF) & AFCAT",
    nameHi: "भारतीय वायु सेना (IAF) और AFCAT",
    keywords: ["indian air force", "iaf recruitment", "air force agniveer", "air force group x y", "afcat", "air force result", "indian airforce"],
    matchTerms: [/indian air force/i, /airforce/i, /air force/i, /\biaf\b/i, /\bafcat\b/i],
  },
  {
    slug: "teaching-jobs",
    group: "board",
    nameEn: "Teaching Jobs (TGT, PGT, PRT, Assistant Teacher)",
    nameHi: "शिक्षक भर्ती (TGT, PGT, PRT, सहायक अध्यापक)",
    keywords: ["teacher jobs", "teaching jobs", "teacher bharti", "tgt pgt", "assistant teacher", "shikshak bharti", "sarkari teacher", "prt teacher", "teacher vacancy", "शिक्षक भर्ती", "अध्यापक भर्ती"],
    matchTerms: [/teacher/i, /teaching\b/i, /\btgt\b/i, /\bpgt\b/i, /\bprt\b/i, /शिक्षक/i, /अध्यापक/i, /vidyalaya.*(teacher|tgt|pgt)/i],
  },
  {
    slug: "dsssb",
    group: "board",
    nameEn: "DSSSB Delhi (Teaching & Non-Teaching)",
    nameHi: "DSSSB दिल्ली (शिक्षण और गैर-शिक्षण भर्ती)",
    keywords: ["dsssb", "dsssb result", "dsssb admit card", "dsssb teacher", "dsssb tgt pgt", "delhi subordinate services"],
    matchTerms: [/\bdsssb\b/i, /delhi subordinate services/i],
  },
  {
    slug: "upessc-up",
    group: "board",
    nameEn: "UPESSC / UP TGT PGT & UP Teacher Vacancy",
    nameHi: "UPESSC / UP TGT PGT और शिक्षक वैकेंसी",
    keywords: ["upessc", "upeesc", "up tgt pgt", "up teacher vacancy", "uperex", "up secondary education", "up shiksha", "up sac"],
    matchTerms: [/upessc/i, /\bupe?r?x\b/i, /secondary education service selection/i, /up.*tgt.*pgt/i],
  },
  {
    slug: "csir-isro-drdo",
    group: "board",
    nameEn: "ISRO, DRDO & CSIR Technical Jobs",
    nameHi: "ISRO, DRDO और CSIR तकनीकी भर्ती",
    keywords: ["isro recruitment", "drdo recruitment", "csir recruitment", "scientist", "technical assistant", "ceir", "rrrb"],
    matchTerms: [/\bisro\b/i, /\bdrdo\b/i, /\bcsir\b/i, /defence research/i, /indian space research/i],
  },
  {
    slug: "fci",
    group: "board",
    nameEn: "FCI & Food Corporation Jobs",
    nameHi: "FCI (भारतीय खाद्य निगम) भर्ती",
    keywords: ["fci", "food corporation of india", "fci manager", "fci assistant grade", "fci result"],
    matchTerms: [/\bfci\b/i, /food corporation of india/i],
  },
  {
    slug: "psu-jobs",
    group: "board",
    nameEn: "PSU Jobs (ONGC, NTPC, IOCL, BHEL, SAIL, Coal India)",
    nameHi: "PSU नौकरी (ONGC, NTPC, IOCL, BHEL, SAIL)",
    keywords: ["psu jobs", "psu recruitment", "ongc", "ntpc", "iocl", "indian oil", "bhel", "sail", "gail", "coal india", "nalco", "bel", "hal", "nlc", "vizag steel", "ecil", "bharat electronics"],
    matchTerms: [/\bpsu\b/i, /\bongc\b/i, /\bntpc\b/i, /\biocl\b/i, /indian oil/i, /\bbhel\b/i, /\bsail\b/i, /\bgail\b/i, /coal india/i, /\bnalco\b/i, /\bhal\b/i, /hindustan aeronautics/i, /bharat electronics/i, /\bnavratna\b/i, /public sector undertaking/i],
  },
  {
    slug: "insurance-jobs",
    group: "board",
    nameEn: "Insurance Jobs (LIC, NICL, NIACL, OICL, UIIC)",
    nameHi: "बीमा क्षेत्र की नौकरी (LIC, NICL, NIACL)",
    keywords: ["lic recruitment", "lic assistant", "lic aao", "nicl", "niacl", "oicl", "insurance jobs", "lic result"],
    matchTerms: [/\blic\b/i, /life insurance corporation/i, /\bnicl\b/i, /\bniacl\b/i, /\boicl\b/i, /insurance corporation/i, /new india assurance/i, /united india insurance/i],
  },
  {
    slug: "medical-jobs",
    group: "board",
    nameEn: "Medical, Nursing & Hospital Jobs",
    nameHi: "मेडिकल, नर्सिंग और अस्पताल भर्ती",
    keywords: ["nursing jobs", "staff nurse", "gnm", "bsc nursing", "medical officer", "doctor vacancy", "aiims recruitment", "esic recruitment", "pharmacist", "hospital jobs", "norcet"],
    matchTerms: [/staff nurse/i, /nursing/i, /\bgnm\b/i, /medical officer/i, /aiims/i, /\besic\b/i, /pharmacist/i, /norcet/i, /hospital/i],
  },
  {
    slug: "railway-rpf",
    group: "board",
    nameEn: "RPF & Railway Protection Force Jobs",
    nameHi: "RPF (रेलवे सुरक्षा बल) भर्ती",
    keywords: ["rpf", "railway protection force", "rpf constable", "rpf si", "rpf result", "rpf admit card"],
    matchTerms: [/\brpf\b/i, /railway protection force/i],
  },
  {
    slug: "high-court-court",
    group: "board",
    nameEn: "High Court & Supreme Court Jobs (Stenographer, Clerk, JOA)",
    nameHi: "हाई कोर्ट और सुप्रीम कोर्ट की नौकरी",
    keywords: ["high court recruitment", "court jobs", "stenographer", "judicial services", "civil judge", "joa", "allahabad high court", "delhi high court", "court clerk"],
    matchTerms: [/high court/i, /supreme court/i, /stenographer/i, /judicial service/i, /district court/i],
  },
  {
    slug: "cbse-board",
    group: "board",
    nameEn: "CBSE & School Board Exam Updates",
    nameHi: "CBSE और स्कूल बोर्ड परीक्षा अपडेट",
    keywords: ["cbse", "cbse board", "cbse result", "cbse date sheet", "cbse admit card", "cbse sample paper", "board exam"],
    matchTerms: [/\bcbse\b/i, /central board of secondary/i],
  },
  {
    slug: "ignou-university",
    group: "board",
    nameEn: "University Admission, Exam & Result (IGNOU, DU, BHU, AMU)",
    nameHi: "विश्वविद्यालय प्रवेश, परीक्षा और रिजल्ट",
    keywords: ["ignou", "delhi university", "bhu", "amu", "university admission", "university result", "ba bsc bcom result", "semester result"],
    matchTerms: [/\bignou\b/i, /delhi university/i, /banaras hindu university/i, /\bbhu\b/i, /aligarh muslim university/i, /\bamu\b/i, /university admission/i, /semester result/i],
  },
  {
    slug: "pib-press-release",
    group: "board",
    nameEn: "Government Press Releases & Official Notifications",
    nameHi: "सरकारी प्रेस विज्ञप्तियां और आधिकारिक सूचनाएं",
    keywords: ["pib press release", "government notification", "ministry press release", "sarkari notification", "pmo india"],
    matchTerms: [/^PIB\b/i, /press information bureau/i],
    categories: ["notifications"],
  },

  // ---------- Qualification Wise ----------
  {
    slug: "10th-pass",
    group: "qualification",
    nameEn: "10th Pass Jobs & Results",
    nameHi: "10वीं पास नौकरी और रिजल्ट",
    keywords: ["10th pass jobs", "10th pass govt job", "matric pass job", "high school pass job", "10th pass bharti", "ssc mts 10th", "10वीं पास नौकरी"],
    matchTerms: [/\b10th\b/i, /\bclass 10\b/i, /\bmatric\b/i, /\bhigh school\b/i, /\b10वीं\b/i],
  },
  {
    slug: "12th-pass",
    group: "qualification",
    nameEn: "12th Pass Jobs & Results",
    nameHi: "12वीं पास नौकरी और रिजल्ट",
    keywords: ["12th pass jobs", "12th pass govt job", "intermediate jobs", "12th pass bharti", "12वीं पास नौकरी", "inter pass job"],
    matchTerms: [/\b12th\b/i, /\bclass 12\b/i, /intermediate/i, /\b12वीं\b/i],
  },
  {
    slug: "graduate-jobs",
    group: "qualification",
    nameEn: "Graduate Jobs (Degree Holders)",
    nameHi: "स्नातक (Graduate) नौकरी",
    keywords: ["graduate jobs", "graduation pass jobs", "degree jobs", "ba bsc bcom jobs", "graduate vacancy", "sarkari job for graduate", "स्नातक नौकरी"],
    matchTerms: [/\bgraduate\b/i, /graduation/i, /\bbachelor'?s?\b/i, /\bb\.?a\.?\b/i, /\bb\.?sc\.?\b/i, /\bb\.?com\.?\b/i, /\bsnatak\b/i, /\bस्नातक\b/i],
  },
  {
    slug: "post-graduate",
    group: "qualification",
    nameEn: "Post Graduate (PG) Jobs",
    nameHi: "स्नातकोत्तर (Post Graduate) नौकरी",
    keywords: ["post graduate jobs", "pg jobs", "m.a jobs", "msc jobs", "mcom jobs", "sarkari job for post graduate", "स्नातकोत्तर नौकरी"],
    matchTerms: [/post[- ]graduate/i, /\bmaster'?s?\s+degree\b/i, /\bm\.?sc\.?\b/i, /\bm\.?com\.?\b/i, /\bsnatakottar\b/i],
  },
  {
    slug: "iti-pass",
    group: "qualification",
    nameEn: "ITI Pass Jobs & Apprenticeship",
    nameHi: "ITI पास नौकरी और अप्रेंटिसशिप",
    keywords: ["iti pass jobs", "iti jobs", "iti apprentice", "iti vacancy", "ncvt iti jobs", "iti trade apprentice", "आईटीआई नौकरी"],
    matchTerms: [/\biti\b/i, /industrial training institute/i],
  },
  {
    slug: "diploma-jobs",
    group: "qualification",
    nameEn: "Diploma Jobs (Engineering & Technical Diploma)",
    nameHi: "डिप्लोमा नौकरी (इंजीनियरिंग और तकनीकी)",
    keywords: ["diploma jobs", "diploma govt job", "polytechnic jobs", "diploma engineer", "technical diploma", "diploma recruitment"],
    matchTerms: [/diploma/i, /polytechnic/i],
  },
  {
    slug: "engineering-jobs",
    group: "qualification",
    nameEn: "Engineering Jobs (B.Tech / B.E. / JE / AE)",
    nameHi: "इंजीनियरिंग नौकरी (B.Tech / B.E. / JE / AE)",
    keywords: ["engineering jobs", "b.tech jobs", "b.e jobs", "junior engineer", "je recruitment", "assistant engineer", "ae recruitment", "civil engineer", "mechanical engineer"],
    matchTerms: [/b\.?\s?tech/i, /engineering services/i, /junior engineer/i, /assistant engineer/i, /sub[- ]engineer/i, /civil engineer/i, /mechanical engineer/i, /electrical engineer/i],
  },
  {
    slug: "clerk-jobs",
    group: "qualification",
    nameEn: "Clerk, LDC, UDC & Stenographer Jobs",
    nameHi: "क्लर्क, LDC, UDC और स्टेनोग्राफर नौकरी",
    keywords: ["clerk jobs", "ldc jobs", "udc jobs", "stenographer recruitment", "junior assistant", "office assistant", "lower division clerk"],
    matchTerms: [/clerk/i, /\bldc\b/i, /\budc\b/i, /stenographer/i, /lower division/i, /upper division/i, /data entry/i],
  },
  {
    slug: "apprentice-jobs",
    group: "qualification",
    nameEn: "Apprentice & Trainee Vacancies",
    nameHi: "अप्रेंटिस और ट्रेनी भर्ती",
    keywords: ["apprentice", "apprenticeship", "apprentice vacancy", "trade apprentice", "graduate apprentice", "technician apprentice", "trainee jobs"],
    matchTerms: [/apprentice/i, /apprenticeship/i, /\btrainee\b/i],
  },
  {
    slug: "nursing-paramedical",
    group: "qualification",
    nameEn: "Nursing & Paramedical (B.Sc Nursing, GNM, ANM)",
    nameHi: "नर्सिंग और पैरामेडिकल (B.Sc Nursing, GNM, ANM)",
    keywords: ["bsc nursing jobs", "gnm jobs", "anm jobs", "staff nurse vacancy", "nursing officer", "paramedical jobs"],
    matchTerms: [/nursing/i, /\bgnm\b/i, /\banm\b/i, /nurse/i, /paramedical/i, /lab technician/i],
  },
  {
    slug: "pharmacy",
    group: "qualification",
    nameEn: "Pharmacy Jobs (B.Pharm / D.Pharm)",
    nameHi: "फार्मेसी (Pharmacy) नौकरी",
    keywords: ["pharmacy jobs", "b.pharm jobs", "d.pharm jobs", "pharmacist recruitment", "drug inspector"],
    matchTerms: [/pharm\b/i, /pharmacy/i, /pharmacist/i, /drug inspector/i],
  },
  {
    slug: "mba-finance",
    group: "qualification",
    nameEn: "MBA, Finance & Commerce Jobs",
    nameHi: "MBA, वित्त और कॉमर्स की नौकरी",
    keywords: ["mba jobs", "mba finance govt job", "chartered accountant", "ca vacancy", "company secretary", "finance officer"],
    matchTerms: [/\bmba\b/i, /chartered accountant/i, /company secretary/i, /finance officer/i, /\bca\b.*vacancy/i],
  },

  // ---------- State Wise (all major states + UTs) ----------
  {
    slug: "uttar-pradesh",
    group: "state",
    nameEn: "Uttar Pradesh (UP) Sarkari Result & Jobs",
    nameHi: "उत्तर प्रदेश (UP) सरकारी रिजल्ट और नौकरी",
    keywords: ["up sarkari result", "up govt jobs", "uttar pradesh bharti", "up vacancy", "up sarkari naukri", "upsssc", "uppsc", "up police bharti", "यूपी सरकारी नौकरी", "उत्तर प्रदेश भर्ती"],
    matchTerms: [/\buttar pradesh\b/i, /\bupsssc\b/i, /\buppsc\b/i, /\bup\b(?=\s+(govt|government|police|pradesh|board|sarkari|naukri|bharti|teacher|pet|tet|ssc|recruitment))/, /लखनऊ/i, /\blucknow\b/i, /\bगोरखपुर\b/i, /\bprayagraj\b/i, /\bkanpur\b/i, /\bvaranasi\b/i],
  },
  {
    slug: "bihar",
    group: "state",
    nameEn: "Bihar Sarkari Result & Jobs",
    nameHi: "बिहार सरकारी रिजल्ट और नौकरी (Bihar Bharti)",
    keywords: ["bihar sarkari result", "bihar govt jobs", "bihar bharti", "bihar vacancy", "bpsc", "bssc", "bihar police", "bihar ssc", "bihar teacher", "बिहार भर्ती", "बिहार सरकारी नौकरी"],
    matchTerms: [/\bbihar\b/i, /\bbpsc\b/i, /\bbssc\b/i, /\bpatna\b/i, /बिहार/i, /\bcsbc\b/i],
  },
  {
    slug: "madhya-pradesh",
    group: "state",
    nameEn: "Madhya Pradesh (MP) Sarkari Result & Jobs",
    nameHi: "मध्य प्रदेश (MP) सरकारी रिजल्ट और नौकरी",
    keywords: ["mp sarkari result", "mp govt jobs", "mp bharti", "mp vacancy", "mppsc", "mp police", "mp vyapam", "mppeb", "esb mp", "मध्य प्रदेश भर्ती"],
    matchTerms: [/madhya pradesh/i, /\bmppsc\b/i, /\bmppeb\b/i, /\bvyapam\b/i, /\bbhopal\b/i, /\bindore\b/i, /मध्य प्रदेश/i],
  },
  {
    slug: "rajasthan",
    group: "state",
    nameEn: "Rajasthan Sarkari Result & Jobs",
    nameHi: "राजस्थान सरकारी रिजल्ट और नौकरी (Rajasthan Bharti)",
    keywords: ["rajasthan sarkari result", "rajasthan govt jobs", "rajasthan bharti", "rpsc", "rssb", "rsmssb", "rajasthan police", "राजस्थान भर्ती", "राजस्थान नौकरी"],
    matchTerms: [/rajasthan/i, /\brpsc\b/i, /\brssb\b/i, /\brsmssb\b/i, /\bjaipur\b/i, /राजस्थान/i],
  },
  {
    slug: "maharashtra",
    group: "state",
    nameEn: "Maharashtra Sarkari Result & Jobs",
    nameHi: "महाराष्ट्र सरकारी रिजल्ट और नौकरी",
    keywords: ["maharashtra sarkari result", "maharashtra govt jobs", "maharashtra bharti", "mpsc", "maharashtra police", "mumbai jobs"],
    matchTerms: [/maharashtra/i, /\bmpsc\b/i, /\bmumbai\b/i, /महाराष्ट्र/i],
  },
  {
    slug: "delhi",
    group: "state",
    nameEn: "Delhi Govt Jobs & Results (DSSSB, DDA, Delhi Police)",
    nameHi: "दिल्ली सरकारी नौकरी और रिजल्ट (DSSSB, DDA)",
    keywords: ["delhi govt jobs", "delhi sarkari result", "delhi vacancy", "dsssb", "dda recruitment", "delhi police", "new delhi jobs"],
    matchTerms: [/\bdelhi\b/i, /\bdsssb\b/i, /\bdda\b/i, /\bgovt of nct\b/i, /\bncr\b/i],
  },
  {
    slug: "haryana",
    group: "state",
    nameEn: "Haryana Sarkari Result & Jobs (HSSC, HPSC)",
    nameHi: "हरियाणा सरकारी रिजल्ट और नौकरी (HSSC, HPSC)",
    keywords: ["haryana sarkari result", "haryana govt jobs", "hssc", "hpsc", "haryana police", "haryana staff selection", "हरियाणा भर्ती"],
    matchTerms: [/haryana/i, /\bhssc\b/i, /\bhpsc\b/i, /हरियाणा/i],
  },
  {
    slug: "punjab",
    group: "state",
    nameEn: "Punjab Sarkari Result & Jobs (PSSSB, PPSC)",
    nameHi: "पंजाब सरकारी रिजल्ट और नौकरी",
    keywords: ["punjab sarkari result", "punjab govt jobs", "punjab recruitment", "psssb", "ppsc", "punjab police", "पंजाब भर्ती"],
    matchTerms: [/punjab/i, /\bpsssb\b/i, /\bppsc\b/i, /पंजाब/i],
  },
  {
    slug: "uttarakhand",
    group: "state",
    nameEn: "Uttarakhand Sarkari Result & Jobs (UKPSC, UKSSSC)",
    nameHi: "उत्तराखंड सरकारी रिजल्ट और नौकरी",
    keywords: ["uttarakhand sarkari result", "uttarakhand govt jobs", "ukpsc", "uksssc", "uksssc result", "उत्तराखंड भर्ती"],
    matchTerms: [/uttarakhand/i, /uttaranchal/i, /\bukpsc\b/i, /\buksssc\b/i, /उत्तराखंड/i],
  },
  {
    slug: "jharkhand",
    group: "state",
    nameEn: "Jharkhand Sarkari Result & Jobs (JSSC, JPSC)",
    nameHi: "झारखंड सरकारी रिजल्ट और नौकरी",
    keywords: ["jharkhand sarkari result", "jharkhand govt jobs", "jssc", "jpsc", "jharkhand vacancy", "झारखंड भर्ती"],
    matchTerms: [/jharkhand/i, /\bjssc\b/i, /\bjpsc\b/i, /झारखंड/i],
  },
  {
    slug: "chhattisgarh",
    group: "state",
    nameEn: "Chhattisgarh Sarkari Result & Jobs (CGPSC, CG Vyapam)",
    nameHi: "छत्तीसगढ़ सरकारी रिजल्ट और नौकरी",
    keywords: ["chhattisgarh sarkari result", "cg govt jobs", "cgpsc", "cg vyapam", "chhattisgarh vacancy", "छत्तीसगढ़ भर्ती"],
    matchTerms: [/chhattisgarh/i, /\bcgpsc\b/i, /\bcg vyapam\b/i, /\braipur\b/i, /छत्तीसगढ़/i],
  },
  {
    slug: "west-bengal",
    group: "state",
    nameEn: "West Bengal Sarkari Result & Jobs (WBSSC, WBPSC)",
    nameHi: "पश्चिम बंगाल सरकारी रिजल्ट और नौकरी",
    keywords: ["west bengal sarkari result", "wb govt jobs", "wbssc", "wbpsc", "west bengal recruitment", "wb police"],
    matchTerms: [/west bengal/i, /\bwbssc\b/i, /\bwbpsc\b/i, /\bkolkata\b/i],
  },
  {
    slug: "odisha",
    group: "state",
    nameEn: "Odisha Sarkari Result & Jobs (OPSC, OSSSC)",
    nameHi: "ओडिशा सरकारी रिजल्ट और नौकरी",
    keywords: ["odisha sarkari result", "odisha govt jobs", "opsc", "osssc", "ossc", "odisha recruitment"],
    matchTerms: [/odisha/i, /orissa/i, /\bopsc\b/i, /\bosssc\b/i, /\bossc\b/i],
  },
  {
    slug: "assam",
    group: "state",
    nameEn: "Assam Sarkari Result & Jobs (APSC, SLRC)",
    nameHi: "असम सरकारी रिजल्ट और नौकरी",
    keywords: ["assam sarkari result", "assam govt jobs", "apsc", "assam direct recruitment", "assam police"],
    matchTerms: [/assam/i, /\bapsc\b/i, /\bguwahati\b/i],
  },
  {
    slug: "gujarat",
    group: "state",
    nameEn: "Gujarat Sarkari Result & Jobs (GPSC, GSSSB)",
    nameHi: "गुजरात सरकारी रिजल्ट और नौकरी",
    keywords: ["gujarat sarkari result", "gujarat govt jobs", "gpsc", "gsssb", "gujarat police", "gujarat recruitment"],
    matchTerms: [/gujarat/i, /\bgpsc\b/i, /\bgsssb\b/i, /ગુજરાત/i],
  },
  {
    slug: "karnataka",
    group: "state",
    nameEn: "Karnataka Sarkari Result & Jobs (KPSC, KEA)",
    nameHi: "कर्नाटक सरकारी रिजल्ट और नौकरी",
    keywords: ["karnataka sarkari result", "karnataka govt jobs", "kpsc", "kea recruitment", "karnataka police", "bengaluru jobs"],
    matchTerms: [/karnataka/i, /\bkpsc\b/i, /\bkea\b/i, /bengaluru|bangalore/i],
  },
  {
    slug: "tamil-nadu",
    group: "state",
    nameEn: "Tamil Nadu Sarkari Result & Jobs (TNPSC, TNUSRB)",
    nameHi: "तमिलनाडु सरकारी रिजल्ट और नौकरी",
    keywords: ["tamil nadu sarkari result", "tnpsc", "tnusrb", "tamil nadu govt jobs", "chennai jobs"],
    matchTerms: [/tamil nadu/i, /\btnpsc\b/i, /\btnusrb\b/i, /\bchennai\b/i],
  },
  {
    slug: "kerala",
    group: "state",
    nameEn: "Kerala PSC & Govt Jobs",
    nameHi: "केरल PSC और सरकारी नौकरी",
    keywords: ["kerala psc", "kerala sarkari result", "kerala govt jobs", "kerala police"],
    matchTerms: [/kerala/i, /kerala public service/i],
  },
  {
    slug: "andhra-pradesh",
    group: "state",
    nameEn: "Andhra Pradesh (AP) Sarkari Result & Jobs",
    nameHi: "आंध्र प्रदेश (AP) सरकारी रिजल्ट और नौकरी",
    keywords: ["andhra pradesh govt jobs", "appsc", "ap sarkari result", "ap police recruitment"],
    matchTerms: [/andhra pradesh/i, /\bappsc\b/i],
  },
  {
    slug: "telangana",
    group: "state",
    nameEn: "Telangana Sarkari Result & Jobs (TSPSC, TGPSC)",
    nameHi: "तेलंगाना सरकारी रिजल्ट और नौकरी",
    keywords: ["telangana sarkari result", "tspsc", "tgpsc", "telangana govt jobs", "hyderabad jobs"],
    matchTerms: [/telangana/i, /\btspsc\b/i, /\btgpsc\b/i, /\bhyderabad\b/i],
  },
  {
    slug: "himachal-pradesh",
    group: "state",
    nameEn: "Himachal Pradesh (HP) Sarkari Result & Jobs",
    nameHi: "हिमाचल प्रदेश (HP) सरकारी रिजल्ट और नौकरी",
    keywords: ["himachal pradesh jobs", "hp sarkari result", "hpssc", "hppsc", "himachal police"],
    matchTerms: [/himachal pradesh/i, /\bhpssc\b/i, /\bhppsc\b/i, /\bshimla\b/i],
  },
  {
    slug: "jammu-kashmir",
    group: "state",
    nameEn: "Jammu & Kashmir Sarkari Result & Jobs (JKSSB, JKPSC)",
    nameHi: "जम्मू-कश्मीर सरकारी रिजल्ट और नौकरी",
    keywords: ["jammu kashmir jobs", "jkssb", "jkpsc", "jk sarkari result", "jkssb result"],
    matchTerms: [/jammu.*kashmir/i, /\bjkssb\b/i, /\bjkpsc\b/i, /\bj&k\b/i],
  },
  {
    slug: "other-states-ut",
    group: "state",
    nameEn: "Other States & UTs (Goa, Chandigarh, North East & More)",
    nameHi: "अन्य राज्य व केंद्र शासित प्रदेश (गोवा, चंडीगढ़, पूर्वोत्तर)",
    keywords: ["goa jobs", "chandigarh jobs", "tripura jobs", "manipur jobs", "meghalaya jobs", "sikkim jobs", "puducherry jobs", "ladakh jobs"],
    matchTerms: [/\bgoa\b/i, /chandigarh/i, /tripura/i, /manipur/i, /meghalaya/i, /sikkim/i, /puducherry|pondicherry/i, /ladakh/i, /mizoram/i, /nagaland/i, /arunachal/i, /dadra.*nagar/i, /daman.*diu/i, /lakshadweep/i],
  },

  // ---------- Popular Topics & Stages ----------
  {
    slug: "answer-key",
    group: "topic",
    nameEn: "Answer Key (Official Answer Key & Objection)",
    nameHi: "उत्तर कुंजी (Answer Key) और आपत्ति सूचना",
    titleEn: "Answer Key 2026 — Latest Sarkari Answer Keys & Objection Dates",
    titleHi: "उत्तर कुंजी 2026 — सभी परीक्षाओं की Answer Key और Objection लिंक",
    keywords: ["answer key", "sarkari answer key", "answer key 2026", "official answer key", "provisional answer key", "final answer key", "answer key objection", "उत्तर कुंजी", "उत्तरकुंजी"],
    matchTerms: [/answer key/i, /answer-key/i, /answerkey/i, /उत्तर\s*कुंजी/i, /उत्तरकुंजी/i],
  },
  {
    slug: "syllabus",
    group: "topic",
    nameEn: "Syllabus & Exam Pattern",
    nameHi: "सिलेबस और परीक्षा पैटर्न (Syllabus)",
    titleEn: "Syllabus 2026 — Govt Exam Syllabus & Exam Pattern PDF",
    titleHi: "सिलेबस 2026 — सरकारी परीक्षा का सिलेबस और Exam Pattern",
    keywords: ["syllabus", "sarkari syllabus", "exam syllabus", "exam pattern", "syllabus pdf", "सिलेबस", "पाठ्यक्रम", "परीक्षा पैटर्न"],
    matchTerms: [/syllabus/i, /exam pattern/i, /scheme of examination/i, /पाठ्यक्रम/i, /सिलेबस/i],
  },
  {
    slug: "exam-date",
    group: "topic",
    nameEn: "Exam Date & Schedule",
    nameHi: "परीक्षा तिथि (Exam Date) और समय-सारणी",
    titleEn: "Exam Date 2026 — Latest Sarkari Exam Schedule & Date Sheet",
    titleHi: "परीक्षा तिथि 2026 — सरकारी परीक्षा की तारीख और समय-सारणी",
    keywords: ["exam date", "sarkari exam date", "exam schedule", "exam date 2026", "date sheet", "timetable", "परीक्षा तिथि", "परीक्षा तारीख"],
    matchTerms: [/exam date/i, /examination date/i, /exam schedule/i, /date sheet/i, /timetable/i, /time table/i, /परीक्षा तिथि/i, /परीक्षा कार्यक्रम/i],
  },
  {
    slug: "last-date",
    group: "topic",
    nameEn: "Last Date — Closing Soon Forms",
    nameHi: "अंतिम तिथि — जल्द बंद होने वाले फॉर्म",
    titleEn: "Last Date Today & This Week — Sarkari Forms Closing Soon 2026",
    titleHi: "अंतिम तिथि — आज/इस सप्ताह बंद होने वाले सरकारी फॉर्म 2026",
    descEn: "Sarkari job applications, exam forms and registration links closing soon with exact last dates, application fees and direct apply links.",
    descHi: "जल्द बंद होने वाले सरकारी नौकरी और परीक्षा फॉर्म — सटीक अंतिम तिथि, शुल्क और सीधे आवेदन लिंक के साथ।",
    keywords: ["last date", "sarkari last date", "last date to apply", "closing soon jobs", "today last date form", "last date sarkari form", "अंतिम तिथि"],
    matchTerms: [/.+/],
    custom: "active-last-date",
  },
  {
    slug: "correction-window",
    group: "topic",
    nameEn: "Application Correction Window",
    nameHi: "आवेदन सुधार विंडो (Correction Window)",
    keywords: ["correction window", "form correction", "application correction", "edit application form", "sudhar kendra", "corrigendum", "कर्मचारी सुधार"],
    matchTerms: [/correction window/i, /form correction/i, /corrigendum/i, /correction in/i, /edit.*application/i],
  },
  {
    slug: "merit-list",
    group: "topic",
    nameEn: "Merit List & Final Selection List",
    nameHi: "मेरिट लिस्ट और अंतिम चयन सूची",
    keywords: ["merit list", "final merit list", "selection list", "final select list", "shortlist candidates", "merit list pdf", "मेरिट लिस्ट"],
    matchTerms: [/merit list/i, /select(?:ion|ed)? list/i, /final result.*list/i, /shortlist/i, /पाये गए/i, /मेरिट/i],
  },
  {
    slug: "cut-off",
    group: "topic",
    nameEn: "Cut Off Marks & Qualifying Marks",
    nameHi: "कटऑफ अंक (Cut Off) और न्यूनतम अर्हता अंक",
    keywords: ["cut off", "cut off marks", "sarkari cut off", "category wise cut off", "qualifying marks", "cutoff marks pdf", "कटऑफ"],
    matchTerms: [/cut[- ]?off/i, /qualifying marks/i, /minimum qualifying/i],
  },
  {
    slug: "scorecard",
    group: "topic",
    nameEn: "Scorecard & Marks Download",
    nameHi: "स्कोरकार्ड और अंक-पत्र डाउनलोड",
    keywords: ["scorecard", "score card download", "marks sheet download", "marksheet", "individual marks", "स्कोरकार्ड"],
    matchTerms: [/score\s?card/i, /marks\s?sheet/i, /mark sheet/i, /score card/i],
  },
  {
    slug: "admission",
    group: "topic",
    nameEn: "Admission & Entrance Forms",
    nameHi: "प्रवेश (Admission) और प्रवेश परीक्षा फॉर्म",
    titleEn: "Admission 2026 — College, University & Entrance Admission Forms",
    titleHi: "प्रवेश 2026 — कॉलेज, यूनिवर्सिटी और प्रवेश परीक्षा आवेदन",
    keywords: ["admission 2026", "sarkari admission", "college admission", "university admission", "entrance form", "counselling", "e counselling", "प्रवेश फॉर्म", "एडमिशन"],
    matchTerms: [/admission/i, /counselling|counseling/i, /प्रवेश/i],
  },
  {
    slug: "offline-form",
    group: "topic",
    nameEn: "Offline Form Jobs & Applications",
    nameHi: "ऑफलाइन फॉर्म भर्ती (Offline Form)",
    titleEn: "Offline Form Jobs 2026 — Apply by Post / Speed Post Vacancies",
    titleHi: "ऑफलाइन फॉर्म भर्ती 2026 — डाक से आवेदन वाली नौकरियां",
    keywords: ["offline form", "offline form jobs", "apply offline", "postal application", "offline recruitment", "आवेदन ऑफलाइन"],
    matchTerms: [/offline/i],
  },
  {
    slug: "hall-ticket",
    group: "topic",
    nameEn: "Hall Ticket & Call Letter Download",
    nameHi: "हॉल टिकट (Hall Ticket) और कॉल लेटर",
    keywords: ["hall ticket", "hall ticket download", "call letter", "call letter download", "हॉल टिकट", "परीक्षा पत्र"],
    matchTerms: [/hall ticket/i, /call letter/i],
  },
  {
    slug: "exam-city",
    group: "topic",
    nameEn: "Exam City Slip & Centre Intimation",
    nameHi: "एग्जाम सिटी स्लिप (Exam City) और केंद्र सूचना",
    keywords: ["exam city", "exam city slip", "city intimation slip", "exam centre intimation", "city slip download", "exam city admit card"],
    matchTerms: [/city intimation/i, /exam city/i, /city slip/i],
  },
  {
    slug: "free-job-alert",
    group: "topic",
    nameEn: "Free Job Alert — Sarkari Jobs Daily",
    nameHi: "फ्री जॉब अलर्ट — दैनिक सरकारी नौकरी",
    titleEn: "Free Job Alert 2026 — Today's Sarkari Jobs & Govt Vacancy",
    titleHi: "फ्री जॉब अलर्ट 2026 — आज की सरकारी नौकरी और भर्ती वैकेंसी",
    descEn: "Free Job Alert for Sarkari Naukri 2026: fresh government job vacancies every day with qualification, age limit, last date, fee and apply links.",
    descHi: "फ्री जॉब अलर्ट (Free Job Alert): हर दिन नई सरकारी भर्ती वैकेंसी — योग्यता, आयु सीमा, अंतिम तिथि, शुल्क और आवेदन लिंक के साथ।",
    keywords: ["free job alert", "freejobalert", "sarkari job alert", "job alert today", "daily sarkari jobs", "free job alert 2026", "फ्री जॉब अलर्ट"],
    matchTerms: [/.+/],
    categories: ["jobs"],
  },
  {
    slug: "sarkari-jobs-2026",
    group: "topic",
    nameEn: "Sarkari Jobs 2026 — Latest Vacancies",
    nameHi: "सरकारी नौकरी 2026 — नवीनतम भर्ती",
    keywords: ["sarkari jobs 2026", "govt jobs 2026", "latest sarkari jobs", "new vacancy 2026", "recruitment 2026", "sarkari naukri 2026"],
    matchTerms: [/2026/, /sarkari/i],
    categories: ["jobs"],
  },
  {
    slug: "sarkari-result-2026",
    group: "topic",
    nameEn: "Sarkari Result 2026 — All Results",
    nameHi: "सरकारी रिजल्ट 2026 — सभी परीक्षा परिणाम",
    keywords: ["sarkari result 2026", "sarkari result online", "all sarkari result", "2026 result", "sarkari result.com", "सरकारी रिजल्ट 2026"],
    matchTerms: [/2026/, /result/i],
    categories: ["results"],
  },
  {
    slug: "sarkari-admit-card-2026",
    group: "topic",
    nameEn: "Sarkari Admit Card 2026",
    nameHi: "सरकारी प्रवेश पत्र 2026 (Admit Card)",
    keywords: ["sarkari admit card 2026", "admit card 2026", "sarkari admit card online", "admit card download 2026", "प्रवेश पत्र 2026"],
    matchTerms: [/admit/i, /hall ticket/i, /प्रवेश/i, /2026/],
    categories: ["admit-cards"],
  },

  // ---------- Government Schemes ----------
  {
    slug: "pm-kisan",
    group: "scheme",
    nameEn: "PM Kisan Samman Nidhi Yojana",
    nameHi: "PM किसान सम्मान निधि योजना",
    keywords: ["pm kisan", "pm kisan yojana", "pm kisan status", "pm kisan beneficiary list", "pm kisan installment", "e kyc pm kisan", "पीएम किसान योजना", "किसान सम्मान निधि"],
    matchTerms: [/pm[- ]?kisan/i, /kisan samman/i, /pmksy.*nodal|pmkisan\.gov/i],
  },
  {
    slug: "ayushman-card",
    group: "scheme",
    nameEn: "Ayushman Card & PM-JAY Health Scheme",
    nameHi: "आयुष्मान कार्ड और PM-JAY स्वास्थ्य योजना",
    keywords: ["ayushman card", "pmjay", "pm jay yojana", "ayushman bharat", "ayushman card apply", "ayushman card status", "vay vandana", "आयुष्मान कार्ड"],
    matchTerms: [/ayushman/i, /pm[- ]?jay/i, /vay vandana/i],
  },
  {
    slug: "scholarship-yojana",
    group: "scheme",
    nameEn: "Scholarship & Student Schemes",
    nameHi: "छात्रवृत्ति और छात्र योजनाएं (Scholarship)",
    keywords: ["scholarship", "scholarship yojana", "nsp scholarship", "national scholarship portal", "post matric scholarship", "छात्रवृत्ति", "छात्रवृत्ति योजना"],
    matchTerms: [/scholarship/i, /छात्रवृत्ति/i],
  },
  {
    slug: "pension-yojana",
    group: "scheme",
    nameEn: "Pension Schemes (APY, Old Age, Family Pension)",
    nameHi: "पेंशन योजनाएं (अटल पेंशन, वृद्धावस्था पेंशन)",
    keywords: ["pension yojana", "atal pension yojana", "apy", "old age pension", "family pension", "pension scheme", "पेंशन योजना"],
    matchTerms: [/pension/i, /पेंशन/i],
  },
  {
    slug: "awas-yojana",
    group: "scheme",
    nameEn: "PM Awas Yojana & Housing Schemes",
    nameHi: "PM आवास योजना (ग्रामीण और शहरी)",
    keywords: ["pm awas yojana", "awas yojana", "pmay", "housing scheme", "pm awas gramin", "आवास योजना"],
    matchTerms: [/awas yojana/i, /pmay/i, /आवास योजना/i, /pmayg/i, /pmay-urban/i],
  },
  {
    slug: "solar-udaan-others",
    group: "scheme",
    nameEn: "Solar, Mudra & Other Govt Welfare Schemes",
    nameHi: "सोलर, मुद्रा और अन्य सरकारी कल्याण योजनाएं",
    keywords: ["surya ghar yojana", "solar subsidy", "mudra loan", "ujjwala yojana", "jal jeevan mission", "sarkari yojana", "मोदी योजना"],
    matchTerms: [/surya ghar/i, /mudra/i, /ujjwala/i, /jal jeevan/i, /stand[- ]?up india/i, /sukanya samriddhi/i],
  },
  {
    slug: "cm-yojana-state",
    group: "scheme",
    nameEn: "CM Yojana & State Welfare Schemes",
    nameHi: "मुख्यमंत्री योजनाएं और राज्य कल्याणकारी योजनाएं",
    keywords: ["cm yojana", "mukhyamantri yojana", "cm kamal yojana", "ladli behna yojana", "ladli laxmi", "subhadra yojana", "cm scheme", "मुख्यमंत्री योजना"],
    matchTerms: [/mukhyamantri/i, /cm yojana/i, /ladli/i, /subhadra/i, /cm kamal/i, /kamal yojana/i],
  },
  {
    slug: "eshram-voter-pan",
    group: "scheme",
    nameEn: "eShram Card, Voter ID & Document Services",
    nameHi: "ई-श्रम कार्ड, मतदाता पहचान पत्र और दस्तावेज़ सेवाएं",
    keywords: ["eshram card", "e shram", "voter id card", "ration card", "income certificate", "caste certificate", "domicile certificate", "labour card", "ई श्रम कार्ड"],
    matchTerms: [/eshram|e[- ]shram/i, /voter.*(id|card|roll)/i, /ration card/i, /income certificate/i, /caste certificate/i, /domicile/i, /labou?r card/i],
  },
];

export const ALL_CURATED_HUBS: KeywordHub[] = HUB_DEFS.map(makeHub);

export function getHubBySlug(slug: string): KeywordHub | undefined {
  return ALL_CURATED_HUBS.find((h) => h.slug === slug);
}

// ---------- Item haystack & tag extraction ----------

const haystackCache = new WeakMap<UpdateItem, string>();

export function getItemHaystack(item: UpdateItem): string {
  const cached = haystackCache.get(item);
  if (cached) return cached;
  const hay = [
    item.titleEn,
    item.titleHi,
    item.originalTitle,
    item.organization,
    item.sourceName,
    (item.tags || []).join(" "),
    (item.importantInfo || []).map((kv) => `${kv.labelEn} ${kv.value}`).join(" "),
    (item.qualifications || []).join(" "),
    item.summaryEn,
  ]
    .filter(Boolean)
    .join(" \n ");
  haystackCache.set(item, hay);
  return hay;
}

const qualHayCache = new WeakMap<UpdateItem, string>();

export function getQualHaystack(item: UpdateItem): string {
  const cached = qualHayCache.get(item);
  if (cached) return cached;
  const qualInfo = (item.importantInfo || [])
    .filter((kv) => /qualification|eligib|शिक्षा|योग्यता|पात्रता/i.test(kv.labelEn + " " + kv.labelHi))
    .map((kv) => kv.value);
  const q = [
    item.titleEn,
    item.titleHi,
    item.originalTitle,
    (item.qualifications || []).join(" "),
    qualInfo.join(" "),
    (item.pdfFacts?.eligibility || []).slice(0, 4).join(" "),
  ]
    .filter(Boolean)
    .join(" \n ");
  qualHayCache.set(item, q);
  return q;
}

const QUAL_HUB_SLUGS = new Set([
  "10th-pass", "12th-pass", "graduate-jobs", "post-graduate", "iti-pass", "diploma-jobs",
  "engineering-jobs", "pharmacy", "nursing-paramedical", "mba-finance",
]);

export function hubMatchesItem(hub: KeywordHub, item: UpdateItem): boolean {
  if (hub.categories && hub.categories.length > 0) {
    const inCat = hub.categories.includes(item.category) || Boolean(item.extraCategories?.some((c) => hub.categories!.includes(c)));
    if (!inCat) return false;
  }
  if (hub.custom === "active-last-date") {
    const now = Date.now() - 24 * 60 * 60 * 1000;
    if (item.deadlineIso) {
      const t = Date.parse(item.deadlineIso);
      if (!Number.isNaN(t) && t >= now) return true;
    }
    if (item.lastDate && item.category === "jobs" && !item.isGuide) {
      return !item.deadlineIso || Number.isNaN(Date.parse(item.deadlineIso));
    }
    return false;
  }
  const hay = QUAL_HUB_SLUGS.has(hub.slug) ? getQualHaystack(item) : getItemHaystack(item);
  return hub.matchTerms.some((re) => re.test(hay));
}

// ---------- Tag dictionary (rich cross-source tagging for official + SR + guides) ----------

interface TagRule {
  label: string;
  pattern: RegExp;
}

const TAG_RULES: TagRule[] = [
  { label: "SSC", pattern: /\bssc\b/i },
  { label: "UPSC", pattern: /\bupsc\b/i },
  { label: "Railway", pattern: /\brrb\b|\brailways?\b|रेलवे/i },
  { label: "Bank Jobs", pattern: /\bibps\b|\bsbi\b|state bank of india|bank (po|clerk|recruitment)|regional rural bank/i },
  { label: "IBPS", pattern: /\bibps\b/i },
  { label: "SBI", pattern: /\bsbi\b|state bank of india/i },
  { label: "NTA", pattern: /\bnta\b|national testing agency/i },
  { label: "NEET", pattern: /\bneet\b/i },
  { label: "JEE", pattern: /\bjee\b/i },
  { label: "CUET", pattern: /\bcuet\b/i },
  { label: "UGC NET", pattern: /ugc[- ]net/i },
  { label: "CTET", pattern: /\bctet\b/i },
  { label: "UPSSSC", pattern: /\bupsssc\b/i },
  { label: "UPPSC", pattern: /\buppsc\b/i },
  { label: "BPSC", pattern: /\bbpsc\b/i },
  { label: "RPSC", pattern: /\brpsc\b/i },
  { label: "MPPSC", pattern: /\bmppsc\b/i },
  { label: "HSSC", pattern: /\bhssc\b/i },
  { label: "DSSSB", pattern: /\bdsssb\b/i },
  { label: "CBSE", pattern: /\bcbse\b/i },
  { label: "10th Pass", pattern: /\b10th\b|\bmatric\b|\bclass 10\b|10वीं/i },
  { label: "12th Pass", pattern: /\b12th\b|intermediate|\bclass 12\b|12वीं/i },
  { label: "Graduate", pattern: /\bgraduate\b|graduation|\bस्नातक\b/i },
  { label: "Post Graduate", pattern: /post[- ]graduate/i },
  { label: "ITI", pattern: /\biti\b/i },
  { label: "Diploma", pattern: /diploma|polytechnic/i },
  { label: "Engineering", pattern: /b\.?\s?tech|junior engineer|\bengineer(ing)? jobs\b/i },
  { label: "Clerk", pattern: /\bclerk\b|\bldc\b/i },
  { label: "Teacher Jobs", pattern: /teacher|teaching|\btgt\b|\bpgt\b|शिक्षक/i },
  { label: "Police", pattern: /police|\bconstable\b|sub[- ]inspector|पुलिस/i },
  { label: "Defence", pattern: /indian army|indian navy|air force|agniveer|\barmy\b|defence/i },
  { label: "Answer Key", pattern: /answer key|उत्तर कुंजी/i },
  { label: "Syllabus", pattern: /syllabus|exam pattern|सिलेबस/i },
  { label: "Exam Date", pattern: /exam date|exam schedule|date sheet|परीक्षा तिथि/i },
  { label: "Admit Card", pattern: /admit card/i },
  { label: "Hall Ticket", pattern: /hall ticket|call letter/i },
  { label: "Merit List", pattern: /merit list|selection list/i },
  { label: "Cut Off", pattern: /cut[- ]?off/i },
  { label: "Scorecard", pattern: /score\s?card/i },
  { label: "Admission", pattern: /admission|counselling|counseling/i },
  { label: "Offline Form", pattern: /offline/i },
  { label: "Scholarship", pattern: /scholarship|छात्रवृत्ति/i },
  { label: "Pension", pattern: /pension|पेंशन/i },
  { label: "PM Kisan", pattern: /pm[- ]?kisan/i },
  { label: "Ayushman", pattern: /ayushman|pm[- ]?jay/i },
  { label: "Uttar Pradesh", pattern: /\buttar pradesh\b|\bupsssc\b|\buppsc\b|उत्तर प्रदेश/i },
  { label: "Bihar", pattern: /\bbihar\b|\bbpsc\b|\bbssc\b|बिहार/i },
  { label: "Madhya Pradesh", pattern: /madhya pradesh|\bmppsc\b|मध्य प्रदेश/i },
  { label: "Rajasthan", pattern: /rajasthan|\brpsc\b|\brssb\b|राजस्थान/i },
  { label: "Maharashtra", pattern: /maharashtra|\bmpsc\b|महाराष्ट्र/i },
  { label: "Delhi", pattern: /\bdelhi\b|\bdsssb\b/i },
  { label: "Haryana", pattern: /haryana|\bhssc\b|हरियाणा/i },
  { label: "Punjab", pattern: /\bpunjab\b|पंजाब/i },
  { label: "Uttarakhand", pattern: /uttarakhand|\bukssc|\bukpsc|उत्तराखंड/i },
  { label: "Jharkhand", pattern: /jharkhand|\bjssc\b|झारखंड/i },
  { label: "Gujarat", pattern: /\bgujarat\b|\bgpsc\b/i },
  { label: "Assam", pattern: /\bassam\b|\bapsc\b/i },
];

const tagsCache = new WeakMap<UpdateItem, string[]>();

const QUAL_TAG_LABELS = new Set([
  "10th Pass", "12th Pass", "Graduate", "Post Graduate", "ITI", "Diploma", "Engineering", "Pharmacy", "Pharmacist",
]);

export function getItemTags(item: UpdateItem): string[] {
  const cached = tagsCache.get(item);
  if (cached) return cached;
  const titleHay = `${item.titleEn} ${item.titleHi} ${item.originalTitle}`;
  const hay = getItemHaystack(item);
  const qualHay = getQualHaystack(item);
  const out: string[] = [];
  const seenLower = new Set<string>();

  for (const rule of TAG_RULES) {
    const subject = QUAL_TAG_LABELS.has(rule.label) ? qualHay : rule.label === "Admit Card" ? titleHay : hay;
    if (rule.pattern.test(subject)) {
      const k = rule.label.toLowerCase();
      if (!seenLower.has(k)) {
        seenLower.add(k);
        out.push(rule.label);
      }
    }
  }

  for (const raw of item.tags || []) {
    const t = String(raw || "").replace(/\s+/g, " ").trim();
    if (t.length < 2 || t.length > 40) continue;
    const k = t.toLowerCase();
    if (seenLower.has(k)) continue;
    seenLower.add(k);
    out.push(t);
    if (out.length >= 24) break;
  }

  tagsCache.set(item, out);
  return out;
}

export function slugifyTag(label: string): string {
  return label
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60);
}

export interface TagEntry {
  slug: string;
  label: string;
  count: number;
  items: UpdateItem[];
  keywords: string[];
}

const MIN_TAG_ITEMS = 4;
const tagIndexCache = new WeakMap<UpdateItem[], Map<string, TagEntry>>();

export function getTagIndex(allItems: UpdateItem[]): Map<string, TagEntry> {
  const existing = tagIndexCache.get(allItems);
  if (existing) return existing;

  const rawMap = new Map<string, { labels: Map<string, number>; items: UpdateItem[] }>();
  for (const item of allItems) {
    const itemSlugs = new Set<string>();
    for (const label of getItemTags(item)) {
      const slug = slugifyTag(label);
      if (slug.length < 2 || /^\d+$/.test(slug)) continue; // skip pure numeric/year tags
      if (slug === "result" || slug === "sarkari-exam" || slug === "exam-date" || slug === "admit-card") continue; // covered by hubs/categories
      itemSlugs.add(slug);
      if (!rawMap.has(slug)) rawMap.set(slug, { labels: new Map(), items: [] });
      const entry = rawMap.get(slug)!;
      entry.labels.set(label, (entry.labels.get(label) || 0) + 1);
      entry.items.push(item);
    }
  }

  const out = new Map<string, TagEntry>();
  for (const [slug, data] of rawMap.entries()) {
    if (data.items.length < MIN_TAG_ITEMS) continue;
    // Prefer clean Title Case labels (e.g. "SSC", "Uttar Pradesh") over all-caps or lowercase variants
    const sortedLabels = Array.from(data.labels.entries()).sort((a, b) => {
      if (b[1] !== a[1]) return b[1] - a[1];
      return a[0].length - b[0].length;
    });
    const label = sortedLabels[0][0];
    const sortedItems = [...data.items].sort((a, b) => {
      const ta = Date.parse(a.publishedAt || a.fetchedAt || "2026-01-01");
      const tb = Date.parse(b.publishedAt || b.fetchedAt || "2026-01-01");
      return (Number.isNaN(tb) ? 0 : tb) - (Number.isNaN(ta) ? 0 : ta);
    });
    out.set(slug, {
      slug,
      label,
      count: sortedItems.length,
      items: sortedItems,
      keywords: [
        label,
        `${label} sarkari`,
        `${label} latest updates`,
        `${label} sarkari result`,
        `${label} jobs`,
        `${label} bharti`,
        slug.replace(/-/g, " "),
      ],
    });
  }

  const sorted = Array.from(out.values()).sort((a, b) => b.count - a.count || a.slug.localeCompare(b.slug));
  out.clear();
  for (const e of sorted) out.set(e.slug, e);

  tagIndexCache.set(allItems, out);
  return out;
}

export function getTopTags(allItems: UpdateItem[], limit = 40): TagEntry[] {
  return Array.from(getTagIndex(allItems).values()).slice(0, limit);
}

// ---------- Cached hub item lists & validity ----------

export const MIN_HUB_ITEMS = 3;
const hubItemsCache = new WeakMap<UpdateItem[], Map<string, UpdateItem[]>>();

function computeHubItems(allItems: UpdateItem[]): Map<string, UpdateItem[]> {
  const map = new Map<string, UpdateItem[]>();
  for (const hub of ALL_CURATED_HUBS) {
    const matched = allItems.filter((it) => hubMatchesItem(hub, it));
    // Sort: live items by effective date desc, then guides
    matched.sort((a, b) => {
      if (Boolean(a.isGuide) !== Boolean(b.isGuide)) return a.isGuide ? 1 : -1;
      const da = Date.parse(a.deadlineIso || "") || 0;
      const db = Date.parse(b.deadlineIso || "") || 0;
      const now = Date.now();
      const aOpen = a.category === "jobs" && da >= now ? 0 : 1;
      const bOpen = b.category === "jobs" && db >= now ? 0 : 1;
      if (hub.slug === "last-date" && aOpen !== bOpen) return aOpen - bOpen;
      if (hub.slug === "last-date" && aOpen === 0 && bOpen === 0 && da !== db) return da - db;
      const ta = Date.parse(a.publishedAt || a.fetchedAt || "2026-01-01") || 0;
      const tb = Date.parse(b.publishedAt || b.fetchedAt || "2026-01-01") || 0;
      return tb - ta;
    });
    map.set(hub.slug, matched);
  }
  return map;
}

function getHubItemsMap(allItems: UpdateItem[]): Map<string, UpdateItem[]> {
  const existing = hubItemsCache.get(allItems);
  if (existing) return existing;
  const computed = computeHubItems(allItems);
  hubItemsCache.set(allItems, computed);
  return computed;
}

export function getHubItems(hubSlug: string, allItems: UpdateItem[]): UpdateItem[] {
  return getHubItemsMap(allItems).get(hubSlug) || [];
}

export function getValidHubs(allItems: UpdateItem[], minItems = MIN_HUB_ITEMS): KeywordHub[] {
  const map = getHubItemsMap(allItems);
  return ALL_CURATED_HUBS.filter((h) => (map.get(h.slug)?.length || 0) >= minItems);
}

export function isValidHub(hubSlug: string, allItems: UpdateItem[]): boolean {
  return getHubItems(hubSlug, allItems).length >= MIN_HUB_ITEMS;
}

export function getRelatedHubsForItem(item: UpdateItem, allItems: UpdateItem[], limit = 10): KeywordHub[] {
  const valid = new Set(getValidHubs(allItems).map((h) => h.slug));
  const priority: Record<HubGroup, number> = {
    board: 1,
    scheme: 2,
    qualification: 3,
    state: 4,
    topic: 5,
  };
  const matched = ALL_CURATED_HUBS.filter((h) => valid.has(h.slug) && hubMatchesItem(h, item));
  matched.sort((a, b) => {
    // Curated exact acronym matches in title rank ahead of generic mentions
    const aExact = new RegExp(`\\b${a.shortEn.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\b`, "i").test(item.titleEn + " " + item.originalTitle) ? 0 : 1;
    const bExact = new RegExp(`\\b${b.shortEn.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\b`, "i").test(item.titleEn + " " + item.originalTitle) ? 0 : 1;
    if (aExact !== bExact) return aExact - bExact;
    const gDiff = priority[a.group] - priority[b.group];
    if (gDiff !== 0) return gDiff;
    return a.slug.localeCompare(b.slug);
  });
  return matched.slice(0, limit);
}

export function getHubFaqs(hub: KeywordHub, items: UpdateItem[], lang: Lang): { q: string; a: string }[] {
  const count = items.length;
  const short = lang === "hi" ? hub.shortHi : hub.shortEn;
  const year = new Date().getFullYear();
  const jobs = items.filter((i) => i.category === "jobs").length;
  const results = items.filter((i) => i.category === "results").length;
  const admit = items.filter((i) => i.category === "admit-cards").length;

  if (lang === "hi") {
    return [
      {
        q: `${short} के नवीनतम अपडेट ${year} कहाँ देखें?`,
        a: `इस पेज पर ${short} से जुड़े कुल ${count} अपडेट सूचीबद्ध हैं, जिनमें ${jobs} भर्ती/नौकरी, ${results} रिजल्ट और ${admit} प्रवेश पत्र अपडेट शामिल हैं। सूची हर 30 मिनट में अपने आप अपडेट होती है।`,
      },
      {
        q: `${short} रिजल्ट, एडमिट कार्ड और उत्तर कुंजी कैसे चेक करें?`,
        a: `नीचे दी गई सूची में संबंधित अपडेट पर क्लिक करें — खुलने वाले पेज पर प्रवेश पत्र/रिजल्ट लिंक, नोटिफिकेशन PDF, अंतिम तिथि, शुल्क और योग्यता का विवरण साथ में दिया गया है।`,
      },
      {
        q: `${short} भर्ती की अंतिम तिथि और आवेदन शुल्क कैसे पता करें?`,
        a: `हर कार्ड पर प्रकाशन तिथि और अंतिम तिथि (Last Date) दिखाई जाती है। पूरा विवरण खोलने पर Application Fee, Age Limit और शैक्षणिक योग्यता अलग-अलग कार्ड में मिलती है।`,
      },
    ];
  }

  return [
    {
      q: `Where can I check the latest ${short} updates for ${year}?`,
      a: `This page lists ${count} matching updates for ${short}, including ${jobs} job/recruitment notices, ${results} result announcements and ${admit} admit card releases. The list refreshes automatically every 30 minutes.`,
    },
    {
      q: `How do I check ${short} results, admit cards and answer keys?`,
      a: `Click any card in the list below to open its detail page, where you will find direct result/admit card links, notification PDFs, last dates, fees and eligibility side by side.`,
    },
    {
      q: `How can I find ${short} last date and application fee?`,
      a: `Each card shows publication and last dates. Open the detail page to view the Application Fee, Age Limit and Educational Qualification cards extracted from the source tables.`,
    },
  ];
}
