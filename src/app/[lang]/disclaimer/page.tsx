import type { Metadata } from "next";
import { ProsePage } from "@/components/prose-page";
import { buildPageMetadata } from "@/lib/seo";
import type { Lang } from "@/lib/types";

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const { lang: raw } = await params;
  const lang: Lang = raw === "hi" ? "hi" : "en";
  return buildPageMetadata({
    lang,
    suffix: "/disclaimer",
    title: lang === "hi" ? "अस्वीकरण (Disclaimer)" : "Disclaimer",
    description:
      lang === "hi"
        ? "Opportunity (oppertunity.xyz) किसी सरकारी संगठन से संबद्ध नहीं है — आधिकारिक लिंक, मूल सूचना की प्राथमिकता और विज्ञापन संबंधी अस्वीकरण पढ़ें।"
        : "Opportunity (oppertunity.xyz) is not a government website. Read our full disclaimer on official links, source accuracy and advertisements.",
  });
}

export default async function DisclaimerPage({ params }: { params: Promise<{ lang: string }> }) {
  const { lang: raw } = await params;
  const lang: Lang = raw === "hi" ? "hi" : "en";

  return (
    <ProsePage
      lang={lang}
      currentHref={`/${lang}/disclaimer`}
      title={lang === "hi" ? "अस्वीकरण (Disclaimer)" : "Disclaimer"}
      subtitle={lang === "hi" ? "कृपया हमारी वेबसाइट उपयोग करने से पहले यह महत्वपूर्ण सूचना ध्यान से पढ़ें।" : "Please read this notice carefully before using oppertunity.xyz."}
    >
      <div className="rounded-2xl bg-amber-50 border border-amber-200 p-4 text-amber-950 font-semibold text-base">
        {lang === "hi"
          ? "oppertunity.xyz कोई सरकारी वेबसाइट नहीं है और न ही किसी सरकारी संगठन से संबद्ध है।"
          : "oppertunity.xyz is NOT a government website and is not affiliated with any government organization."}
      </div>

      {lang === "hi" ? (
        <>
          <h2>1. स्वतंत्र सूचना सेवा</h2>
          <p>
            Opportunity एक स्वतंत्र निजी सूचना मंच है। इसका उद्देश्य सरकारी आधिकारिक स्रोतों पर पहले से सार्वजनिक रूप से उपलब्ध जानकारी को एक स्थान पर संकलित करना और आसान भाषा में सारांश देना है। इस पोर्टल का नाम, लोगो या डिजाइन किसी सरकारी संगठन की आधिकारिक पहचान का प्रतिनिधित्व नहीं करता।
          </p>
          <h2>2. मूल सूचना ही अंतिम है</h2>
          <p>
            हम सटीक जानकारी देने के लिए पूरी कोशिश करते हैं, लेकिन ऑटोमेटेड संकलन और सारांश में कभी-कभी शीर्षक संक्षिप्तकरण या तारीख पढ़ने की अंतर हो सकती है। भर्ती नियम, पात्रता, आयु सीमा, शुल्क, अंतिम तिथि और परीक्षा तिथि के लिए <strong>केवल संबंधित विभाग द्वारा जारी मूल PDF / आधिकारिक वेबसाइट</strong> ही मान्य होगी।
          </p>
          <h2>3. बाहरी लिंक और भुगतान</h2>
          <p>
            हमारे पेजों पर दिए गए &ldquo;Official&rdquo;, &ldquo;Apply&rdquo; और &ldquo;Notice/PDF&rdquo; बटन आपको सीधे बाहरी आधिकारिक वेबसाइटों पर ले जाते हैं। किसी भी प्रकार का आवेदन शुल्क या व्यक्तिगत जानकारी केवल उसी आधिकारिक डोमेन (जैसे .gov.in, .nic.in या संबंधित संगठन का आधिकारिक डोमेन) पर ही दें जिसे आप पढ़ चुके हैं।
          </p>
          <h2>4. विज्ञापन (Advertisements)</h2>
          <p>
            यह वेबसाइट विज्ञापनों (जैसे Google AdSense) के माध्यम से संचालित होती है। विज्ञापनों को स्पष्ट रूप से &ldquo;Advertisement&rdquo; लेबल किया जाता है और उन्हें आधिकारिक आवेदन या डाउनलोड बटन के रूप में प्रस्तुत नहीं किया जाता। विज्ञापनदाताओं के उत्पाद या दावों के लिए हमारा पोर्टल जिम्मेदार नहीं है।
          </p>
        </>
      ) : (
        <>
          <h2>1. Independent Information Portal</h2>
          <p>
            Opportunity is an independent, privately operated information portal. It compiles and summarizes information that is already publicly available on official government websites. Neither our brand name, logo, nor design represents or imitates an official government seal or identity.
          </p>
          <h2>2. Original Notification is Authoritative</h2>
          <p>
            We strive for accuracy, but automated collection and summarization can occasionally condense titles or dates. For all eligibility criteria, age limits, fees, last dates, exam schedules and rules, the <strong>original PDF notification and official website of the issuing authority</strong> alone are authoritative.
          </p>
          <h2>3. External Links &amp; Payments</h2>
          <p>
            Buttons labelled &ldquo;Official&rdquo;, &ldquo;Apply Online&rdquo; and &ldquo;Notice/PDF&rdquo; link directly to external official websites operated by the respective authorities. We never collect application fees on our domain. Always confirm the domain in your browser address bar before making any payment or entering Aadhaar / personal details.
          </p>
          <h2>4. Advertising Disclosure</h2>
          <p>
            This website is supported by advertising (such as Google AdSense) to keep the service free for readers. Ads are clearly labelled &ldquo;Advertisement&rdquo; and are never disguised as official Apply or Download buttons. We are not responsible for third-party products or claims made in advertisements.
          </p>
        </>
      )}
    </ProsePage>
  );
}
