import type { Metadata } from "next";
import Link from "next/link";
import { ProsePage } from "@/components/prose-page";
import { buildPageMetadata } from "@/lib/seo";
import type { Lang } from "@/lib/types";

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const { lang: raw } = await params;
  const lang: Lang = raw === "hi" ? "hi" : "en";
  return buildPageMetadata({
    lang,
    suffix: "/editorial-policy",
    title: lang === "hi" ? "संपादकीय और स्रोत नीति" : "Editorial & Sourcing Policy",
    description:
      lang === "hi"
        ? "Opportunity की संपादकीय नीति — सरकारी पोर्टल और SarkariResult.com से अपडेट कैसे लिए जाते हैं, डुप्लिकेट कैसे हटते हैं और गाइड कैसे बनाई जाती हैं।"
        : "How Opportunity sources updates from government portals and SarkariResult.com, deduplicates listings and writes scheme guides.",
    keywords: ["editorial policy", "sarkari result source policy", "Opportunity data sources"],
  });
}

export default async function EditorialPolicyPage({ params }: { params: Promise<{ lang: string }> }) {
  const { lang: raw } = await params;
  const lang: Lang = raw === "hi" ? "hi" : "en";

  return (
    <ProsePage
      lang={lang}
      currentHref={`/${lang}/editorial-policy`}
      title={lang === "hi" ? "संपादकीय और स्रोत नीति" : "Editorial & Sourcing Policy"}
      subtitle={
        lang === "hi"
          ? "Opportunity पर प्रकाशित हर अपडेट कैसे एकत्र, वर्गीकृत और प्रस्तुत किया जाता है।"
          : "How updates are collected, categorized, deduplicated and presented on Opportunity."
      }
    >
      {lang === "hi" ? (
        <>
          <h2>1. दो-स्तरीय लाइव डेटा स्रोत</h2>
          <p>
            हमारा स्वचालित इंजन हर 30 मिनट में चलता है और दो प्रकार के स्रोतों से सूचनाएं लाता है:
          </p>
          <ul>
            <li><strong>प्रत्यक्ष सरकारी/संस्था पोर्टल:</strong> UPSC (<code>upsc.gov.in</code>), NTA (<code>nta.ac.in</code>), IBPS (<code>ibps.in</code>), SBI (<code>sbi.co.in</code>), PIB (<code>pib.gov.in</code>) और अन्य सरकारी पोर्टलों की सूची, PDF नोटिफिकेशन और विज्ञप्तियाँ।</li>
            <li><strong>SarkariResult.com कनेक्टर:</strong> SarkariResult.com के नवीनतम पोस्ट और श्रेणी बोर्ड से भर्ती, रिजल्ट, एडमिट कार्ड और परीक्षा अपडेट। इससे निकाले गए फील्ड (शीर्षक, संगठन, तिथियाँ, शुल्क, आयु सीमा, योग्यता, कुल पद, लिंक) स्रोत पेज की जानकारी तालिका से लिए जाते हैं।</li>
          </ul>

          <h2>2. डुप्लिकेट हटाना और स्रोत प्राथमिकता</h2>
          <p>
            जब कोई ही भर्ती या रिजल्ट सरकारी पोर्टल और Sarkari Result दोनों पर उपलब्ध होता है, तो समान नोटिस/लिंक URL वाले या उच्च शीर्षक-समानता वाले डुप्लिकेट अपडेट को एकीकृत कर दिया जाता है ताकि पाठक को एक ही सूचना बार-बार न दिखे। SarkariResult.com से आए आइटम के पेज पर संबंधित Sarkari Result रेफ़रेंस लिंक अलग से दिया जाता है, और आवेदन/डाउनलोड बटन के बगल में लिंक का वास्तविक होस्टनेम लिखा होता है।
          </p>

          <h2>3. Google Trends का उपयोग</h2>
          <p>
            Google Trends India RSS का उपयोग केवल यह समझने के लिए किया जाता है कि अभ्यर्थी इस समय किन परीक्षाओं, योजनाओं और रिजल्ट के बारे में खोज रहे हैं। ट्रेंड खुद कोई भर्ती घोषणा नहीं होता — उसे अलग ट्रेंडिंग सेक्शन में दिखाया जाता है।
          </p>

          <h2>4. शीर्षक, सारांश और अनुवाद की ईमानदारी</h2>
          <ul>
            <li>मूल शीर्षक (`originalTitle`) को सुरक्षित रखकर डिटेल पेज पर दिखाया जाता है।</li>
            <li>हम अनुमान से संख्याएं, तारीखें या रिक्तियां नहीं बनाते — सारांश और मुख्य विवरण स्रोत से निकाले गए फील्ड पर ही आधारित होते हैं।</li>
            <li>जहाँ स्रोत जानकारी अंग्रेज़ी में होती है, वहाँ हिन्दी सारांश के साथ मूल शब्द/शीर्षक भी दिखाए जाते हैं।</li>
          </ul>

          <h2>5. लाइव सूचनाएं बनाम गाइड</h2>
          <p>
            संपादकीय संदर्भ गाइड पर <strong>&ldquo;Guide / गाइड&rdquo;</strong> बैज दिखाया जाता है और वे सूची में लाइव अपडेट के बाद अलग रखी जाती हैं। गाइड का उद्देश्य किसी योजना या प्रक्रिया के नियम, पात्रता, दस्तावेज़ और चरणों को सरल भाषा में समझाना है — ये किसी नई भर्ती की घोषणा नहीं हैं।
          </p>
          <p>
            सभी सक्रिय स्रोतों की लाइव स्थिति और अंतिम सिंक समय <Link href={`/${lang}/sources`}>स्रोत स्थिति पेज</Link> पर देखें।
          </p>
        </>
      ) : (
        <>
          <h2>1. Two-Tier Live Data Sources</h2>
          <p>
            Our automated pipeline runs every 30 minutes and collects updates from two kinds of sources:
          </p>
          <ul>
            <li><strong>Direct government &amp; institutional portals:</strong> Official listings, PDF notices and press releases from UPSC (<code>upsc.gov.in</code>), NTA (<code>nta.ac.in</code>), IBPS (<code>ibps.in</code>), SBI (<code>sbi.co.in</code>), PIB (<code>pib.gov.in</code>) and other department portals.</li>
            <li><strong>SarkariResult.com connector:</strong> Newest recruitment, result, admit card and exam postings and category boards on SarkariResult.com. Fields such as title, organization, important dates, application fee, age limit, qualification, post count and links are parsed from the source page&apos;s information tables.</li>
          </ul>

          <h2>2. Cross-Source Deduplication &amp; Source Labels</h2>
          <p>
            When the same recruitment or result appears on both an official portal and Sarkari Result, matching canonical notice/apply URLs and high title-similarity matches are merged so readers do not see the same notice repeatedly. Items sourced from Sarkari Result show a Sarkari Result reference link separately, and every action button displays its real target hostname.
          </p>

          <h2>3. How We Use Google Trends</h2>
          <p>
            Google Trends India RSS is used for trend discovery — understanding what exams, schemes and results aspirants are searching for right now. Trends appear in a separate trending section and are never presented as a recruitment notification on their own.
          </p>

          <h2>4. Honest Titles, Dates &amp; Summaries</h2>
          <ul>
            <li>We preserve the original title (`originalTitle`) and show it transparently on every detail page.</li>
            <li>We do not invent vacancy counts, fees, salaries or dates. Summaries and key detail cards restate fields extracted from the source page.</li>
            <li>Where source tables are in English, Hindi summaries are shown alongside the original labels and terms.</li>
          </ul>

          <h2>5. Live Notices vs. Evergreen Guides</h2>
          <p>
            Editorial reference guides carry a distinct <strong>&ldquo;Guide / गाइड&rdquo;</strong> badge and are listed separately from fresh live updates. Guides explain scheme rules, eligibility, documents and application steps in plain language — they are not time-stamped as new recruitment alerts.
          </p>
          <p>
            Live status, item counts and last sync timestamps for every feed are available on our <Link href={`/${lang}/sources`}>Sources Status page</Link>.
          </p>
        </>
      )}
    </ProsePage>
  );
}
