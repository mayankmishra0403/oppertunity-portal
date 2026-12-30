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
        ? "Opportunity की गोपनीयता नीति — वेबसाइट और Android app पर हम कौन सी जानकारी एकत्र करते हैं, भाषा कुकी, PostHog एनालिटिक्स, Google AdSense विज्ञापन कुकीज़ और डेटा हटाने का अनुरोध।"
        : "Privacy Policy of Opportunity (oppertunity.xyz and Android app) — what data we collect, language cookies, PostHog analytics, Google AdSense advertising cookies, and data deletion requests.",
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
          <p>
            यह गोपनीयता नीति Opportunity वेबसाइट (<strong>oppertunity.xyz</strong>) और हमारे Android mobile app पर लागू होती है। हमारा app वही वेबसाइट सामग्री दिखाता है जो oppertunity.xyz पर उपलब्ध है।
          </p>
          <h2>1. हम कौन सी जानकारी एकत्र करते हैं?</h2>
          <p>
            आपको हमारी वेबसाइट या app ब्राउज़ करने के लिए किसी भी पंजीकरण या व्यक्तिगत जानकारी की आवश्यकता नहीं है। हम सीधे किसी भी उपयोगकर्ता से Aadhaar, बैंक विवरण, OTP, पासवर्ड या सरकारी आवेदन की संवेदनशील जानकारी नहीं माँगते।
          </p>
          <ul>
            <li><strong>भाषा पसंद कुकी:</strong> हम केवल आपकी भाषा पसंद (`opp_lang` — Hindi या English) याद रखने के लिए एक छोटी कुकी सेट करते हैं।</li>
            <li><strong>उपयोग एनालिटिक्स (PostHog):</strong> हम PostHog (US Cloud) का उपयोग करके अनाम ब्राउज़िंग आँकड़े — जैसे कौन से पेज देखे गए, पेज पर बिताया समय और क्लिक/इंटरैक्शन — एकत्र कर सकते हैं ताकि पोर्टल को बेहतर बनाया जा सके। इसके लिए छोटी कुकी / localStorage का उपयोग होता है; हम PostHog पर व्यक्तिगत सरकारी आवेदन विवरण नहीं भेजते।</li>
            <li><strong>सामान्य तकनीकी लॉग:</strong> हमारा होस्टिंग प्रदाता (Cloudflare) सुरक्षा और प्रदर्शन के लिए मानक सर्वर लॉग (IP पता, ब्राउज़र प्रकार, अनुरोधित पेज) रख सकता है।</li>
          </ul>
          <h2>2. विज्ञापन और कुकी (Google AdSense)</h2>
          <p>
            यदि Google AdSense सक्रिय है, तो तीसरे पक्ष के विक्रेता (Google सहित) विज्ञापन दिखाने/मापने के लिए कुकी या डिवाइस पहचानकर्ता का उपयोग कर सकते हैं। विज्ञापन आपकी पिछली वेबसाइट गतिविधि के आधार पर वैयक्तिकृत हो सकते हैं। उपयोगकर्ता Google की विज्ञापन सेटिंग (Ads Settings) में जाकर वैयक्तिकृत विज्ञापन बंद कर सकते हैं, या अपने ब्राउज़र/app में कुकी/साइट डेटा साफ़ कर सकते हैं।
          </p>
          <h2>3. बाहरी वेबसाइटों की गोपनीयता</h2>
          <p>
            जब आप हमारे पोर्टल/app से किसी बाहरी सरकारी वेबसाइट, Sarkari Result पेज या PDF पर जाते हैं, तब से आपकी गोपनीयता उस संबंधित वेबसाइट की अपनी गोपनीयता नीति के अंतर्गत आती है।
          </p>
          <h2>4. डेटा हटाने का अनुरोध (Data Deletion Request)</h2>
          <p>
            Opportunity पर कोई उपयोगकर्ता खाता (account) नहीं बनता। फिर भी, यदि आप अपने ब्राउज़र/app से जुड़ा एनालिटिक्स डेटा हटवाने का अनुरोध करना चाहते हैं, तो <a href="mailto:contact@oppertunity.xyz">contact@oppertunity.xyz</a> पर ईमेल करें। हम अनुरोध मिलने पर 30 दिनों के भीतर यथासंभव सहायता करेंगे। आप अपने डिवाइस पर app/browser का लोकल डेटा (cookies/local storage/cache) भी खुद साफ़ कर सकते हैं।
          </p>
          <h2>5. संपर्क</h2>
          <p>
            गोपनीयता से जुड़े किसी भी प्रश्न के लिए ईमेल करें: <a href="mailto:contact@oppertunity.xyz">contact@oppertunity.xyz</a>
          </p>
        </>
      ) : (
        <>
          <p>
            This Privacy Policy applies to the Opportunity website (<strong>oppertunity.xyz</strong>) and our Android mobile app. The app displays the same website content available on oppertunity.xyz.
          </p>
          <h2>1. Information We Collect</h2>
          <p>
            You can browse oppertunity.xyz and the app freely without creating an account. We never ask you to submit Aadhaar numbers, bank account details, OTPs, passwords, or government-application personal details on our pages.
          </p>
          <ul>
            <li><strong>Language preference cookie:</strong> We store a single cookie (`opp_lang`) solely to remember whether you prefer Hindi or English.</li>
            <li><strong>Usage analytics (PostHog):</strong> We use PostHog (US Cloud) to collect aggregate, anonymous usage analytics — such as pages viewed, time on page, and link/button interactions — so we can improve the portal. It uses a small cookie/localStorage entry to recognize a browser session; we do not send application credentials or government-form personal details to PostHog. You can block analytics cookies via your browser or device settings.</li>
            <li><strong>Standard server logs:</strong> Our hosting provider (Cloudflare) may maintain standard technical logs (IP address, browser user agent, requested URL) for security and reliability.</li>
          </ul>
          <h2>2. Cookies &amp; Google AdSense</h2>
          <p>
            When Google AdSense is enabled, third-party vendors including Google may use cookies or device identifiers to serve and measure ads. Ads may be personalized based on prior visits to this or other websites. You can opt out of personalized advertising in Google Ads Settings, or clear cookies/site data in your browser/app settings.
          </p>
          <h2>3. Third-Party &amp; Government Websites</h2>
          <p>
            When you click through to an external government portal, reference site (such as SarkariResult.com) or PDF from our pages/app, you leave oppertunity.xyz. Any data you submit there is governed by that website&apos;s own privacy policy.
          </p>
          <h2>4. Data Deletion Request</h2>
          <p>
            Opportunity does not create user accounts. If you want to request deletion of analytics-related data associated with your browser/app usage, email <a href="mailto:contact@oppertunity.xyz">contact@oppertunity.xyz</a>. We will make reasonable efforts to assist within 30 days. You can also clear local app/browser data (cookies/local storage/cache) on your device at any time.
          </p>
          <h2>5. Contact</h2>
          <p>
            For privacy-related questions, email: <a href="mailto:contact@oppertunity.xyz">contact@oppertunity.xyz</a>
          </p>
        </>
      )}
    </ProsePage>
  );
}
