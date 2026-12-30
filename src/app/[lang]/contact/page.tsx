import type { Metadata } from "next";
import { Mail, ShieldAlert, CheckCircle2 } from "lucide-react";
import { ProsePage } from "@/components/prose-page";
import { buildPageMetadata } from "@/lib/seo";
import type { Lang } from "@/lib/types";

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const { lang: raw } = await params;
  const lang: Lang = raw === "hi" ? "hi" : "en";
  return buildPageMetadata({
    lang,
    suffix: "/contact",
    title: lang === "hi" ? "संपर्क करें (Contact Us)" : "Contact Us",
    description:
      lang === "hi"
        ? "Opportunity से संपर्क करें — सूचना में सुधार, सुझाव या विज्ञापन संबंधी पूछताछ के लिए हमारी संपर्क जानकारी देखें।"
        : "Get in touch with Opportunity — corrections, feedback and advertising inquiries for oppertunity.xyz.",
  });
}

export default async function ContactPage({ params }: { params: Promise<{ lang: string }> }) {
  const { lang: raw } = await params;
  const lang: Lang = raw === "hi" ? "hi" : "en";

  return (
    <ProsePage
      lang={lang}
      currentHref={`/${lang}/contact`}
      title={lang === "hi" ? "हमसे संपर्क करें" : "Contact Us"}
      subtitle={
        lang === "hi"
          ? "किसी जानकारी में सुधार, सुझाव या विज्ञापन संबंधी पूछताछ के लिए हमसे लिखें।"
          : "Reach out for corrections, feedback, or advertising inquiries."
      }
    >
      <div className="flex items-center gap-3 rounded-2xl bg-blue-50 border border-blue-100 p-5">
        <Mail className="w-6 h-6 text-blue-700 shrink-0" />
        <div>
          <div className="text-xs text-slate-500 font-medium">{lang === "hi" ? "ईमेल" : "Email"}</div>
          <a href="mailto:contact@oppertunity.xyz" className="text-base font-bold text-blue-700">
            contact@oppertunity.xyz
          </a>
        </div>
      </div>

      {lang === "hi" ? (
        <>
          <h2>जानकारी में सुधार (Corrections)</h2>
          <p>
            यदि आपको किसी पोस्ट की तारीख, विवरण या लिंक में त्रुटि दिखे, तो कृपया पोस्ट का लिंक और संबंधित नोटिस/स्रोत पेज का लिंक भेजें। हम स्रोत से मिलान कर जल्द ही सुधार करते हैं।
          </p>
          <div className="rounded-xl bg-emerald-50 border border-emerald-100 p-4 text-sm text-emerald-900">
            <div className="flex items-center gap-2 font-bold mb-1">
              <CheckCircle2 className="w-4 h-4" /> सूचना से पहले ध्यान दें
            </div>
            कृपया हमें आपका Aadhaar नंबर, परीक्षा पासवर्ड या बैंक OTP कभी ईमेल न करें।
          </div>
          <h2>भर्ती / योजना संबंधित प्रश्न</h2>
          <div className="rounded-xl bg-amber-50 border border-amber-200 p-4 text-sm text-amber-950 flex gap-3">
            <ShieldAlert className="w-5 h-5 shrink-0 text-amber-600" />
            <span>
              आवेदन स्थिति, प्रवेश पत्र डाउनलोड या अंक-सत्यापन जैसे व्यक्तिगत खाता प्रश्नों के लिए संबंधित भर्ती/परीक्षा नोटिफिकेशन में दी गई हेल्पलाइन नंबर या ईमेल आईडी का उपयोग करना सबसे तेज़ तरीका है।
            </span>
          </div>
        </>
      ) : (
        <>
          <h2>Corrections &amp; Feedback</h2>
          <p>
            Found an incorrect date, broken link, or missing detail on a listing? Email us the URL of the page on oppertunity.xyz along with a link to the source page or notice showing the correct detail. Source-backed corrections are prioritized.
          </p>
          <div className="rounded-xl bg-emerald-50 border border-emerald-100 p-4 text-sm text-emerald-900">
            <div className="flex items-center gap-2 font-bold mb-1">
              <CheckCircle2 className="w-4 h-4" /> Never share sensitive credentials
            </div>
            Please do not send us your Aadhaar number, exam portal passwords, bank details, or OTPs.
          </div>
          <h2>Recruitment &amp; Exam Inquiries</h2>
          <div className="rounded-xl bg-amber-50 border border-amber-200 p-4 text-sm text-amber-950 flex gap-3">
            <ShieldAlert className="w-5 h-5 shrink-0 text-amber-600" />
            <span>
              For candidate-specific queries such as application status, admit card login issues or marks verification, the fastest route is the helpline number or email address published inside the concerned recruitment/exam notification.
            </span>
          </div>
        </>
      )}
    </ProsePage>
  );
}
