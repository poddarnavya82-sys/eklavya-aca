import { createFileRoute } from "@tanstack/react-router";
import { Clock, Instagram, Mail, MapPin, MessageCircle, Navigation, Phone, Send, Youtube } from "lucide-react";

import { PageIntro, useStudent } from "@/components/bits";
import { Button } from "@/components/ui/button";
import { INSTITUTE, whatsappLink } from "@/lib/institute";
import { pageHead } from "@/lib/seo";

export const Route = createFileRoute("/contact")({
  head: () => pageHead("Location & Contact", "Address, map, timings and phone numbers of Eklavya Coaching Institute, Nangloi, New Delhi."),
  component: ContactPage,
});

function ContactPage() {
  const { profile, t } = useStudent();
  const socials = [
    { label: "YouTube", href: INSTITUTE.socials.youtube, icon: Youtube },
    { label: "Telegram", href: INSTITUTE.socials.telegram, icon: Send },
    { label: "Instagram", href: INSTITUTE.socials.instagram, icon: Instagram },
  ];
  return (
    <>
      <PageIntro
        icon={MapPin}
        title={t("Location & Contact", "पता और संपर्क")}
        desc={t("Come and meet us, or call any time we are open.", "हमसे मिलने आएं, या खुले समय में कभी भी कॉल करें।")}
      />
      <div className="grid gap-5 lg:grid-cols-2">
        <section className="glass space-y-5 rounded-4xl p-6 sm:p-8">
          <div className="flex items-start gap-3">
            <MapPin className="mt-1 size-6 shrink-0 text-blush-deep" aria-hidden />
            <div>
              <h2 className="text-lg font-black">{t("Address", "पता")}</h2>
              <p className="font-semibold">{INSTITUTE.address}</p>
              <p className="text-sm font-bold text-muted-foreground">{INSTITUTE.landmark}</p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <Clock className="mt-1 size-6 shrink-0 text-primary" aria-hidden />
            <div>
              <h2 className="text-lg font-black">{t("Timings", "समय")}</h2>
              <p className="font-semibold">{INSTITUTE.hours}</p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <Phone className="mt-1 size-6 shrink-0 text-sun-foreground" aria-hidden />
            <div>
              <h2 className="text-lg font-black">{t("Phone", "फोन")}</h2>
              {INSTITUTE.phones.map((phone) => (
                <a key={phone.tel} href={`tel:${phone.tel}`} className="block font-bold text-primary underline underline-offset-4">
                  {phone.label}
                </a>
              ))}
            </div>
          </div>
          <div className="flex items-start gap-3">
            <Mail className="mt-1 size-6 shrink-0 text-primary" aria-hidden />
            <div className="min-w-0">
              <h2 className="text-lg font-black">{t("Email", "ईमेल")}</h2>
              <a href={`mailto:${INSTITUTE.email}`} className="block break-all font-bold text-primary underline underline-offset-4">
                {INSTITUTE.email}
              </a>
            </div>
          </div>
          <div className="flex flex-wrap gap-3 pt-2">
            <Button asChild variant="sky" className="h-11 px-6">
              <a
                href={whatsappLink(`Hello, I am ${profile.name} from Class ${profile.classLevel}. I want to know about admission.`)}
                target="_blank"
                rel="noopener noreferrer"
              >
                <MessageCircle aria-hidden /> WhatsApp
              </a>
            </Button>
            <Button asChild variant="sun" className="h-11 px-6">
              <a href={INSTITUTE.mapsLink} target="_blank" rel="noopener noreferrer">
                <Navigation aria-hidden /> {t("Get directions", "रास्ता देखें")}
              </a>
            </Button>
          </div>
          <div className="flex flex-wrap gap-2">
            {socials.map((social) => (
              <a
                key={social.label}
                href={social.href}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-full bg-paper/80 px-4 py-2 text-sm font-extrabold shadow-soft hover:bg-accent"
              >
                <social.icon className="size-4 text-blush-deep" aria-hidden /> {social.label}
              </a>
            ))}
          </div>
        </section>
        <section className="glass overflow-hidden rounded-4xl p-2">
          <iframe
            title={t("Map of Eklavya Coaching Institute", "एकलव्य कोचिंग इंस्टिट्यूट का नक्शा")}
            src={INSTITUTE.mapsEmbed}
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            className="h-96 w-full rounded-3xl border-0 lg:h-full lg:min-h-[28rem]"
          />
        </section>
      </div>
    </>
  );
}
