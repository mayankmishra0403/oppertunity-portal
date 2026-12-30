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
    suffix: "/about",
    title: lang === "hi" ? "हमारे बारे में (About Opportunity)" : "About Opportunity — Sarkari Result, Jobs & Yojana",
    description:
      lang === "hi"
        ? "Opportunity (oppertunity.xyz) के बारे में जानें — सरकारी नौकरी, सरकारी रिजल्ट, प्रवेश पत्र, उत्तर कुंजी और योजनाओं के अपडेट हिन्दी और English में, हर 30 मिनट ऑटो-सिंक।"
        : "Learn about Opportunity (oppertunity.xyz) — bilingual Sarkari Result, govt jobs, admit cards, answer keys and scheme updates from official portals and Sarkari Result.",
    keywords: [
      "about Opportunity", "oppertunity.xyz", "sarkari result hindi", "sarkari naukri hindi english",
      "sarkari bharti portal", "सरकारी नौकरी वेबसाइट हिन्दी",
    ],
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
          ? "भारत के छात्रों और अभ्यर्थियों के लिए Sarkari Result, नौकरी भर्ती, रिजल्ट और योजनाओं का द्विभाषी अपडेट हब।"
          : "A bilingual hub for Sarkari Result, government jobs, admit cards, answer keys and welfare scheme updates."
      }
    >
      {lang === "hi" ? (
        <>
          <h2>हमारा उद्देश्य</h2>
          <p>
            भारत में रोज़ सैकड़ों सरकारी परीक्षा सूचनाएं, रिजल्ट, प्रवेश पत्र (Admit Card), उत्तर कुंजी (Answer Key) और कल्याणकारी योजनाओं के अपडेट जारी होते हैं। <strong>Opportunity (oppertunity.xyz)</strong> इन्हीं अपडेट को एक जगह, साफ श्रेणियों और सीधे लिंक के साथ हिन्दी व English दोनों भाषाओं में पेश करता है ताकि अभ्यर्थी को भर्ती तिथि, अंतिम तारीख, शुल्क और आवेदन लिंक जल्दी मिल सके।
          </p>
          <h2>जानकारी कहाँ से आती है?</h2>
          <p>
            हमारा ऑटोमेटेड इंजन हर 30 मिनट में दो प्रकार के स्रोतों से लाइव अपडेट एकत्र करता है:
          </p>
          <ul>
            <li><strong>सरकारी और संस्थागत पोर्टल:</strong> UPSC (<code>upsc.gov.in</code>), NTA (<code>nta.ac.in</code>), SSC, IBPS, SBI, रेलवे भर्ती पोर्टल, PIB (<code>pib.gov.in</code>) और अन्य सरकारी विभागों की वेबसाइटें।</li>
            <li><strong>SarkariResult.com फ़ीड:</strong> Sarkari Result की नवीनतम भर्ती, रिजल्ट, एडमिट कार्ड और परीक्षा सूची — ताकि उन राज्य भर्तियों और परीक्षा अपडेट की भी जानकारी मिले जो मुख्य पोर्टल फ़ीड में शामिल न हों। इससे आए आइटम पर <Link href={`/${lang}/sources`}>स्रोत</Link> और SarkariResult.com रेफ़रेंस लिंक दिखाया जाता है।</li>
            <li><strong>संपादकीय गाइड:</strong> PM Kisan, Ayushman Card, Kanya Sumangala जैसी प्रमुख योजनाओं की सरल भाषा में विस्तृत गाइड।</li>
          </ul>
          <h2>हम क्या प्रदान करते हैं</h2>
          <ul>
            <li><strong>छह मुख्य श्रेणियाँ:</strong> नौकरी भर्ती (Jobs), सरकारी रिजल्ट (Results), एडमिट कार्ड (Admit Cards), सरकारी योजनाएँ (Schemes), परीक्षा तिथि व उत्तर कुंजी (Exams) और सूचनाएँ (Notifications)।</li>
            <li><strong>100+ कीवर्ड हब और टैग पेज:</strong> SSC, UPSC, Railway, 10th Pass, 12th Pass, राज्यवार भर्ती, उत्तर कुंजी, सिलेबस, अंतिम तिथि जैसे हब एक क्लिक में। पूरी सूची <Link href={`/${lang}/keywords`}>कीवर्ड हब डायरेक्टरी</Link> में देखें।</li>
            <li><strong>सीधे लिंक और मूल विवरण:</strong> हर पेज पर आवेदन/डाउनलोड लिंक, नोटिफिकेशन PDF, शुल्क, आयु सीमा, योग्यता और लिंक के बाहरी डोमेन नाम स्पष्ट रूप से दिखाए जाते हैं।</li>
            <li><strong>सार्वजनिक JSON API:</strong> डेवलपर्स <code>/api/sarkari/latest.json</code> और <code>/api/sarkari/search?q=ssc</code> से लाइव डेटा प्राप्त कर सकते हैं।</li>
          </ul>
          <h2>द्विभाषी पहुंच (Hindi + English)</h2>
          <p>
            हमारा पूरा इंटरफ़ेस हिन्दी और English में उपलब्ध है। PIB की हिन्दी प्रेस विज्ञप्तियाँ मूल हिन्दी में दिखाई जाती हैं, और अन्य अपडेट में मूल शीर्षक (`originalTitle`) भी सुरक्षित रखा जाता है ताकि संगठन, पदनाम और परीक्षा का सटीक नाम कभी अधूरा न हो।
          </p>
        </>
      ) : (
        <>
          <h2>Our Mission</h2>
          <p>
            Every day, hundreds of exam notices, results, admit cards, answer keys and welfare scheme updates are published across India. <strong>Opportunity (oppertunity.xyz)</strong> brings them together into one fast, bilingual (English + हिन्दी) portal organized around the categories job seekers check every day — Sarkari Jobs, Sarkari Result, Admit Cards, Schemes, Exam Dates &amp; Answer Keys, and Notifications.
          </p>
          <h2>Where Our Data Comes From</h2>
          <p>
            Our automated engine syncs every 30 minutes from two main streams plus original editorial guides:
          </p>
          <ul>
            <li><strong>Government &amp; institutional portals:</strong> UPSC (<code>upsc.gov.in</code>), NTA (<code>nta.ac.in</code>), SSC, IBPS, SBI, railway recruitment portals, the Press Information Bureau (<code>pib.gov.in</code>) and other department websites.</li>
            <li><strong>SarkariResult.com listings:</strong> Latest job, result, admit card and exam postings from SarkariResult.com so state-level recruitments and niche exam updates are covered alongside direct portal feeds. Items from this feed carry a <Link href={`/${lang}/sources`}>Sarkari Result</Link> source label and a reference link to the SarkariResult.com listing.</li>
            <li><strong>Editorial guides:</strong> Plain-language step-by-step guides for major schemes such as PM Kisan, Ayushman Card and UP Kanya Sumangala.</li>
          </ul>
          <h2>What You Can Do Here</h2>
          <ul>
            <li><strong>Browse 6 categories:</strong> Jobs, Results, Admit Cards, Schemes, Exams (dates &amp; answer keys) and Notifications.</li>
            <li><strong>Explore 100+ keyword hubs &amp; tags:</strong> SSC, UPSC, Railway RRB, 10th pass, 12th pass, state-wise bharti, answer key, syllabus, last date and more — see the full <Link href={`/${lang}/keywords`}>Keyword Hubs directory</Link>.</li>
            <li><strong>See real links and details:</strong> Every detail page shows apply/download links, notification PDFs, fees, age limits, qualifications and the actual target domain of external links.</li>
            <li><strong>Use the public JSON API:</strong> Developers can query <code>/api/sarkari/latest.json</code>, <code>/api/sarkari/all.json</code> and <code>/api/sarkari/search?q=ssc</code>.</li>
          </ul>
          <h2>Built for Hindi &amp; English Readers</h2>
          <p>
            Our entire interface is available in English and हिन्दी. Native Hindi releases from PIB are shown in Hindi, and for other updates we preserve the exact original title (`originalTitle`) alongside bilingual summaries so organization names and post titles stay accurate.
          </p>
        </>
      )}
    </ProsePage>
  );
}
