import type { Metadata } from "next";
import { ProsePage } from "@/components/prose-page";
import { buildPageMetadata } from "@/lib/seo";
import type { Lang } from "@/lib/types";

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const { lang: raw } = await params;
  const lang: Lang = raw === "hi" ? "hi" : "en";
  return buildPageMetadata({
    lang,
    suffix: "/privacy",
    title: lang === "hi" ? "गोपनीयता नीति (Privacy Policy)" : "Privacy Policy",
    description:
      lang === "hi"
        ? "Opportunity की गोपनीयता नीति — हम कौन सी जानकारी एकत्र करते हैं, भाषा कुकी, PostHog एनालिटिक्स और Google AdSense विज्ञापन कुकीज़ के बारे में पूरी जानकारी।"
        : "Privacy Policy of Opportunity (oppertunity.xyz) — what data we collect, language cookies, PostHog analytics and Google AdSense advertising cookies.",
  });
}

export default async function PrivacyPage({ params }: { params: Promise<{ lang: string }> }) {
  const { lang: raw } = await params;
  const lang: Lang = raw === "hi" ? "hi" : "en";

  return (
    <ProsePage
      lang={lang}
      currentHref={`/${lang}/privacy`}
      title={lang === "hi" ? "गोपनीयता नीति (Privacy Policy)" : "Privacy Policy"}
      subtitle="oppertunity.xyz"
    >
      {lang === "hi" ? (
        <>
          <h2>1. हम कौन सी जानकारी एकत्र करते हैं?</h2>
          <p>
            आपको हमारी वेबसाइट ब्राउज़ करने के लिए किसी भी पंजीकरण या व्यक्तिगत जानकारी की आवश्यकता नहीं है। हम सीधे किसी भी उपयोगकर्ता से Aadhaar, बैंक विवरण या आधार किताब जैसी संवेदनशील जानकारी नहीं माँगते।
          </p>
          <ul>
            <li><strong>भाषा पसंद कुकी:</strong> हम केवल आपकी भाषा पसंद (`opp_lang` — Hindi या English) याद रखने के लिए एक छोटी कुकी सेट करते हैं।</li>
            <li><strong>उपयोग एनालिटिक्स (PostHog):</strong> हम PostHog (US Cloud) का उपयोग करके अनाम ब्राउज़िंग आँकड़े — जैसे कौन से पेज देखे गए, पेज पर बिताया समय और क्लिक — एकत्र कर सकते हैं ताकि पोर्टल को बेहतर बनाया जा सके। इसके लिए छोटी कुकी / localStorage का उपयोग होता है; हम PostHog पर व्यक्तिगत सरकारी आवेदन विवरण नहीं भेजते।</li>
            <li><strong>सामान्य तकनीकी लॉग:</strong> हमारा होस्टिंग प्रदाता (Cloudflare) सुरक्षा और प्रदर्शन के लिए मानक सर्वर लॉग (IP पता, ब्राउज़र प्रकार, अनुरोधित पेज) रख सकता है।</li>
          </ul>
          <h2>2. विज्ञापन और कुकी (Google AdSense)</h2>
          <p>
            यदि Google AdSense सक्रिय है, तो तीसरे पक्ष के विक्रेता (Google सहित) उपयोगकर्ता की पिछली वेबसाइट गतिविधि के आधार पर विज्ञापन दिखाने के लिए कुकी का उपयोग कर सकते हैं। उपयोगकर्ता Google की विज्ञापन सेटिंग (Ads Settings) में जाकर वैयक्तिकृत विज्ञापन बंद कर सकते हैं।
          </p>
          <h2>3. बाहरी वेबसाइटों की गोपनीयता</h2>
          <p>
            जब आप हमारे पोर्टल से किसी आधिकारिक सरकारी वेबसाइट या PDF पर जाते हैं, तब से आपकी गोपनीयता उस संबंधित वेबसाइट की अपनी गोपनीयता नीति के अंतर्गत आती है।
          </p>
          <h2>4. संपर्क</h2>
          <p>गोपनीयता से जुड़े किसी भी प्रश्न के लिए हमारे संपर्क पेज के माध्यम से संपर्क करें।</p>
        </>
      ) : (
        <>
          <h2>1. Information We Collect</h2>
          <p>
            You can browse oppertunity.xyz freely without creating an account. We never ask you to submit Aadhaar numbers, bank account details, or application passwords on our pages.
          </p>
          <ul>
            <li><strong>Language preference cookie:</strong> We store a single cookie (`opp_lang`) solely to remember whether you prefer Hindi or English.</li>
            <li><strong>Usage analytics (PostHog):</strong> We use PostHog (US Cloud) to collect aggregate, anonymous usage analytics — such as pages viewed, time on page, and link/button interactions — so we can improve the portal. It uses a small cookie/localStorage entry to recognize a browser session; we do not send application credentials or government-form personal details to PostHog. You can block analytics cookies via your browser settings or content blockers.</li>
            <li><strong>Standard server logs:</strong> Our hosting provider (Cloudflare) may maintain standard technical logs (IP address, browser user agent, requested URL) for security and reliability.</li>
          </ul>
          <h2>2. Cookies &amp; Google AdSense</h2>
          <p>
            When Google AdSense is enabled, third-party vendors including Google may use cookies to serve ads based on a user&apos;s prior visits to this or other websites. Visitors can opt out of personalized advertising by visiting Google Ads Settings.
          </p>
          <h2>3. Third-Party &amp; Government Websites</h2>
          <p>
            When you click through to an external official portal or PDF from our pages, you leave oppertunity.xyz. Any data you submit there is governed by that organization&apos;s own privacy policy.
          </p>
          <h2>4. Contact</h2>
          <p>For any privacy-related questions, please reach out through our Contact page.</p>
        </>
      )}
    </ProsePage>
  );
}
