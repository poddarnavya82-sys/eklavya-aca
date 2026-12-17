import { Link, createFileRoute } from "@tanstack/react-router";
import { ArrowRight, Check, Clock, MapPin, Phone } from "lucide-react";

import { OfferCard, useStudent } from "@/components/bits";
import { Button } from "@/components/ui/button";
import { HIGHLIGHTS, INSTITUTE, offeringsForClass } from "@/lib/institute";
import { NAV } from "@/lib/nav";

// The home route ships no og:image, so serve-time hosting can inject the
// project's social preview (explicit og:image or latest screenshot).
export const Route = createFileRoute("/")({
  component: Index,
});

const TINTS = ["bg-sky/50", "bg-sun/70", "bg-blush/60"];

function Index() {
  const { profile, t, tb } = useStudent();
  const offers = offeringsForClass(profile.classLevel).slice(0, 3);
  const tools = NAV.filter((item) => item.to !== "/");

  return (
    <div className="space-y-12">
      <section className="pt-4 text-center sm:pt-10">
        <p className="mx-auto w-fit rounded-full bg-paper/70 px-4 py-1.5 text-sm font-extrabold text-primary shadow-soft">
          {t(`Namaste, ${profile.name}! Class ${profile.classLevel}`, `नमस्ते, ${profile.name}! कक्षा ${profile.classLevel}`)}
        </p>
        <h1 className="text-watercolor mx-auto mt-5 max-w-3xl text-5xl font-black leading-[1.05] sm:text-7xl">
          {INSTITUTE.motto}
        </h1>
        <p className="mx-auto mt-4 max-w-xl text-lg font-bold text-foreground/80 sm:text-xl">
          {t(
            "Aspire, Learn & Succeed. Your coaching, your doubts and your study tools in one place.",
            "सपने देखो, सीखो और सफल हो। आपकी कोचिंग, आपके डाउट और पढ़ाई के टूल, सब एक जगह।",
          )}
        </p>
        <div className="mt-7 flex flex-wrap justify-center gap-3">
          <Button asChild variant="sky" className="h-12 px-7 text-base">
            <Link to="/doubts">
              {t("Ask a doubt", "डाउट पूछें")} <ArrowRight aria-hidden />
            </Link>
          </Button>
          <Button asChild variant="sun" className="h-12 px-7 text-base">
            <Link to="/stream-finder">{t("Find my stream", "मेरी स्ट्रीम बताओ")}</Link>
          </Button>
        </div>
      </section>

      <section aria-labelledby="tools-title">
        <h2 id="tools-title" className="mb-4 text-2xl font-black sm:text-3xl">
          {t("Your study tools", "आपके पढ़ाई के टूल")}
        </h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {tools.map((item, index) => (
            <Link
              key={item.to}
              to={item.to}
              className="glass group flex items-start gap-4 rounded-3xl p-5 transition-transform hover:-translate-y-1"
            >
              <span className={`blob grid size-14 shrink-0 place-items-center text-primary ${TINTS[index % TINTS.length] ?? ""}`}>
                <item.icon className="size-7" aria-hidden />
              </span>
              <span className="min-w-0">
                <span className="block font-display text-xl font-black">{t(item.en, item.hi)}</span>
                <span className="mt-1 block text-sm font-semibold text-muted-foreground">{t(item.descEn, item.descHi)}</span>
              </span>
            </Link>
          ))}
        </div>
      </section>

      {offers.length > 0 && (
        <section aria-labelledby="offers-title">
          <div className="mb-4 flex flex-wrap items-end justify-between gap-2">
            <h2 id="offers-title" className="text-2xl font-black sm:text-3xl">
              {t(`For Class ${profile.classLevel}`, `कक्षा ${profile.classLevel} के लिए`)}
            </h2>
            <Link to="/courses" className="text-sm font-extrabold text-primary underline underline-offset-4">
              {t("See all courses & fees", "सारे कोर्स और फीस देखें")}
            </Link>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {offers.map((offer) => (
              <OfferCard key={offer.id} offer={offer} />
            ))}
          </div>
        </section>
      )}

      <section aria-labelledby="why-title" className="glass rounded-4xl p-6 sm:p-8">
        <h2 id="why-title" className="text-2xl font-black sm:text-3xl">
          {t("Why students love Eklavya", "बच्चों को एकलव्य क्यों पसंद है")}
        </h2>
        <ul className="mt-4 grid gap-3 sm:grid-cols-2">
          {HIGHLIGHTS.map((item) => (
            <li key={item.en} className="flex items-start gap-3 font-bold">
              <span className="mt-0.5 grid size-6 shrink-0 place-items-center rounded-full bg-sun text-sun-foreground">
                <Check className="size-4" aria-hidden />
              </span>
              {tb(item)}
            </li>
          ))}
        </ul>
      </section>

      <section className="glass grid gap-4 rounded-4xl p-6 sm:grid-cols-3 sm:p-8">
        <p className="flex items-start gap-3 font-bold">
          <MapPin className="mt-0.5 size-5 shrink-0 text-blush-deep" aria-hidden /> {INSTITUTE.address}
        </p>
        <p className="flex items-start gap-3 font-bold">
          <Clock className="mt-0.5 size-5 shrink-0 text-primary" aria-hidden />
          {t("Open every day", "रोज़ खुला")} {INSTITUTE.hours}
        </p>
        <p className="flex items-start gap-3 font-bold">
          <Phone className="mt-0.5 size-5 shrink-0 text-sun-foreground" aria-hidden />
          <span>
            {INSTITUTE.phones.map((phone) => (
              <a key={phone.tel} href={`tel:${phone.tel}`} className="block underline underline-offset-4">
                {phone.label}
              </a>
            ))}
          </span>
        </p>
      </section>
    </div>
  );
}
