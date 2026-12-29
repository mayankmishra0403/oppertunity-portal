import type { Metadata } from "next";
import { ProsePage } from "@/components/prose-page";
import { buildPageMetadata } from "@/lib/seo";
import type { Lang } from "@/lib/types";

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const { lang: raw } = await params;
  const lang: Lang = raw === "hi" ? "hi" : "en";
  return buildPageMetadata({
    lang,
    suffix: "/about",
    title: lang === "hi" ? "हमारे बारे में (About Opportunity)" : "About Us",
    description:
      lang === "hi"
        ? "Opportunity (oppertunity.xyz) के बारे में जानें — छात्रों और अभ्यर्थियों के लिए स्वतंत्र द्विभाषी सरकारी सूचना पोर्टल, जहाँ जानकारी सीधे आधिकारिक स्रोतों से ली जाती है।"
        : "Learn about Opportunity (oppertunity.xyz) — an independent bilingual portal bringing sarkari jobs, results, admit cards and schemes directly from official sources.",
  });
}

export default async function AboutPage({ params }: { params: Promise<{ lang: string }> }) {
  const { lang: raw } = await params;
  const lang: Lang = raw === "hi" ? "hi" : "en";

  return (
    <ProsePage
      lang={lang}
      currentHref={`/${lang}/about`}
      title={lang === "hi" ? "Opportunity (oppertunity.xyz) के बारे में" : "About Opportunity (oppertunity.xyz)"}
      subtitle={
        lang === "hi"
          ? "भारत के छात्रों, अभ्यर्थियों और नागरिकों के लिए स्वतंत्र, द्विभाषी सरकारी सूचना पोर्टल।"
          : "An independent, bilingual information portal for India's students, job aspirants and citizens."
      }
    >
      {lang === "hi" ? (
        <>
          <h2>हमारा उद्देश्य</h2>
          <p>
            भारत में रोज़ सैकड़ों सरकारी परीक्षा सूचनाएं, रिजल्ट, प्रवेश पत्र और कल्याणकारी योजनाओं के अपडेट अलग-अलग आधिकारिक वेबसाइटों पर जारी होते हैं। अक्सर अभ्यर्थियों को सही जानकारी तक पहुँचने में देरी होती है या उन्हें तीसरे पक्ष की वेबसाइटों पर भ्रामक लिंक देखने को मिलते हैं।
          </p>
          <p>
            <strong>Opportunity (oppertunity.xyz)</strong> इसी समस्या को सरल बनाने के लिए बनाया गया है — सूचना सीधे आधिकारिक स्रोतों से स्वचालित रूप से प्राप्त करके, हिन्दी और English दोनों भाषाओं में स्पष्ट और सीधे आधिकारिक लिंक के साथ पेश करना।
          </p>
          <h2>हम क्या करते हैं और क्या नहीं</h2>
          <ul>
            <li>हम केवल सरकारी और संगठनात्मक आधिकारिक स्रोतों (जैसे UPSC, NTA, IBPS, SBI, PIB) से सार्वजनिक सूचनाएं लेते हैं।</li>
            <li>हम किसी अन्य सरकारी नौकरी वेबसाइट (जैसे Sarkari Result) से डेटा कॉपी या स्क्रैप नहीं करते।</li>
            <li>हम किसी योजना के लाभ या आवेदन का दावा नहीं करते — सभी आवेदन संबंधित सरकारी विभाग की आधिकारिक वेबसाइट पर ही होते हैं।</li>
            <li>हम किसी भी तरह से भारत सरकार या किसी सरकारी संगठन से संबद्ध नहीं हैं।</li>
          </ul>
          <h2>द्विभाषी पहुंच (Hindi + English)</h2>
          <p>
            हमारा पूरा इंटरफ़ेस हिन्दी और English में उपलब्ध है। PIB (प्रेस सूचना ब्यूरो) की हिन्दी प्रेस विज्ञप्तियां मूल हिन्दी रूप में दिखाई जाती हैं, जबकि अन्य सूचनाओं में मूल आधिकारिक शीर्षक भी स्पष्ट रूप से सुरक्षित रखा जाता है ताकि कोई जानकारी बदलने का आरोप न लगे।
          </p>
        </>
      ) : (
        <>
          <h2>Our Mission</h2>
          <p>
            Every day, hundreds of exam notices, results, admit cards and welfare scheme announcements are published across dozens of separate government websites in India. Aspirants often struggle to find accurate information on time or end up on third-party pages with confusing download buttons.
          </p>
          <p>
            <strong>Opportunity (oppertunity.xyz)</strong> was built to solve that: fetch updates directly from official government and public-sector portals, organize them into familiar categories, and present them in both English and Hindi with transparent links back to the original source.
          </p>
          <h2>What We Do — and Don&apos;t Do</h2>
          <ul>
            <li>We source facts only from official domains (such as UPSC, NTA, IBPS, SBI, and the Press Information Bureau).</li>
            <li>We never scrape or copy other job aggregator websites like Sarkari Result.</li>
            <li>We do not process applications ourselves. Every application link on our pages takes you directly to the official recruiting organization.</li>
            <li>We are completely independent and not affiliated with, endorsed by, or operated by any government body.</li>
          </ul>
          <h2>Built for Hindi &amp; English Readers</h2>
          <p>
            Our entire interface is available in English and हिन्दी. Native Hindi press releases from PIB are shown verbatim in Hindi, and for other notices we preserve the exact official English title alongside clear bilingual summaries so there is never confusion about what the source actually published.
          </p>
        </>
      )}
    </ProsePage>
  );
}
