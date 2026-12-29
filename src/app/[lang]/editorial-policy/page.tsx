import type { Metadata } from "next";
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
        ? "Opportunity की संपादकीय नीति — सूचना केवल .gov.in, .nic.in और अन्य आधिकारिक स्रोतों से कैसे ली जाती है, हम किसी जॉब पोर्टल से कॉपी क्यों नहीं करते।"
        : "How Opportunity sources and verifies information — official whitelist (.gov.in, .nic.in, official bodies) only, zero copying from job aggregators.",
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
          ? "Opportunity पर प्रकाशित हर जानकारी कैसे बनती है — इसके पीछे के नियम।"
          : "How information is sourced, categorized and presented on Opportunity."
      }
    >
      {lang === "hi" ? (
        <>
          <h2>1. स्रोतों की श्वेत-सूची (Whitelist)</h2>
          <p>
            हमारा स्वचालित डेटा इंजन केवल उन्हीं स्रोतों से जानकारी लेता है जो सरकारी या सरकारी संगठनों की आधिकारिक वेबसाइट हों — उदाहरणतः UPSC (`upsc.gov.in`), NTA (`nta.ac.in`), IBPS (`ibps.in`), SBI (`sbi.co.in`) और प्रेस सूचना ब्यूरो (`pib.gov.in`)।
          </p>
          <h2>2. क्या हम Sarkari Result से डेटा लेते हैं?</h2>
          <p>
            <strong>नहीं।</strong> हम किसी भी अनौपचारिक सरकारी नौकरी एग्रीगेटर वेबसाइट से स्क्रैपिंग या कॉपी नहीं करते। सरकारी परिणाम-श्रेणी साइटों से केवल इस बात की प्रेरणा ली गई है कि उपयोगकर्ता श्रेणियों को एक बोर्ड के रूप में कैसे देखना पसंद करते हैं — सामग्री 100% मूल आधिकारिक स्रोतों से आती है।
          </p>
          <h2>3. Google Trends का उपयोग</h2>
          <p>
            Google Trends India RSS का उपयोग केवल यह समझने के लिए किया जाता है कि अभ्यर्थी किस विषय में रुचि रख रहे हैं। ट्रेंड किसी तथ्य का स्रोत नहीं होता — ट्रेंडिंग विषयों से जुड़े सत्य केवल सरकारी स्रोतों से ही लिए जाते हैं।
          </p>
          <h2>4. शीर्षक, सारांश और अनुवाद की ईमानदारी</h2>
          <ul>
            <li>मूल आधिकारिक शीर्षक (`originalTitle`) को बिना बदले सुरक्षित रखा जाता है और पृष्ठ पर दिखाया जाता है।</li>
            <li>हम अनुमान से संख्याएं, तारीखें या रिक्तियां नहीं बनाते — सारांश में केवल स्रोत से निकाले गए फील्ड दोहराए जाते हैं।</li>
            <li>हिन्दी पोर्टल पर जहां अंग्रेज़ी मूल सूचना होती है, वहाँ मूल भाषा के उद्धरण और आधिकारिक शीर्षक स्पष्ट रूप से दर्शाए जाते हैं।</li>
          </ul>
          <h2>5. Evergreen गाइड बनाम लाइव सूचनाएं</h2>
          <p>
            पेज पर स्पष्ट रूप से <strong>&ldquo;Official Guide / आधिकारिक गाइड&rdquo;</strong> बैज के साथ दिखने वाली सामग्री संपादकीय संदर्भ गाइड है — यह किसी नई भर्ती या नई तारीख की घोषणा नहीं है। लाइव अपडेट गाइड से अलग रखे जाते हैं ताकि पाठक को कोई भ्रम न हो।
          </p>
        </>
      ) : (
        <>
          <h2>1. Whitelisted Official Sources Only</h2>
          <p>
            Our automated ingestion engine pulls data exclusively from official domains of government bodies and public-sector institutions — such as UPSC (`upsc.gov.in`), NTA (`nta.ac.in`), IBPS (`ibps.in`), SBI (`sbi.co.in`), and the Press Information Bureau (`pib.gov.in`).
          </p>
          <h2>2. No Scraping of Aggregator Sites</h2>
          <p>
            <strong>We never scrape or republish content from sites like Sarkari Result.</strong> While Sarkari Result popularized the multi-column category-board layout that job seekers find intuitive, 100% of our facts and links originate from official sources.
          </p>
          <h2>3. How We Use Google Trends</h2>
          <p>
            Google Trends India RSS is used strictly for trend discovery — identifying what students and aspirants are actively searching for right now. A trending keyword is never treated as factual evidence; the underlying facts are only published if verified on an official source.
          </p>
          <h2>4. Honest Titles, Dates &amp; Summaries</h2>
          <ul>
            <li>We preserve the verbatim official title (`originalTitle`) and display it transparently on every detail page.</li>
            <li>We never invent vacancy counts, application fees, salaries, or dates. Summaries restate only fields extracted from the official source.</li>
            <li>On Hindi pages where the official release exists only in English, we show the original excerpt alongside a clear note rather than an unreliable machine translation of legal terms.</li>
          </ul>
          <h2>5. Separating Live Notices from Evergreen Guides</h2>
          <p>
            Reference guides (such as how to apply for PM-KISAN or NSP) carry a distinct <strong>&ldquo;Official Guide / आधिकारिक गाइड&rdquo;</strong> badge and are displayed in separate guide sections — never mixed in as if they were a brand-new recruitment notification with a fabricated date.
          </p>
        </>
      )}
    </ProsePage>
  );
}
