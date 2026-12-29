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
            यदि आपको किसी पोस्ट की तारीख, विवरण या आधिकारिक लिंक में त्रुटि दिखे, तो कृपया पोस्ट का लिंक और संबंधित आधिकारिक नोटिस का लिंक भेजें। हम प्राप्त स्रोत से मिलान कर जल्द ही सुधार करते हैं।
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
              हम कोई सरकारी भर्ती या परीक्षा संस्था नहीं हैं — इसलिए आवेदन स्थिति, प्रवेश पत्र या परिणाम से जुड़े व्यक्तिगत प्रश्नों का उत्तर देने की हमारी संस्थागत हैसियत नहीं है। कृपया संबंधित विभाग की आधिकारिक हेल्पलाइन पर संपर्क करें।
            </span>
          </div>
        </>
      ) : (
        <>
          <h2>Corrections &amp; Feedback</h2>
          <p>
            Found an incorrect date, broken link, or missing detail on a listing? Email us the URL of the page on oppertunity.xyz along with a link to the official notice showing the correct detail. Verified corrections are prioritized.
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
              We are not the recruiting authority, exam board, or scheme administrator. For personal queries about your application status, admit card, marks or scheme eligibility, please use the helpline published in the official notification.
            </span>
          </div>
        </>
      )}
    </ProsePage>
  );
}
