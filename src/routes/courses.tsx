import { createFileRoute } from "@tanstack/react-router";
import { GraduationCap } from "lucide-react";
import { useState } from "react";

import { Chips, OfferCard, PageIntro, useStudent } from "@/components/bits";
import { OFFERINGS, offeringsForClass } from "@/lib/institute";
import { pageHead } from "@/lib/seo";

export const Route = createFileRoute("/courses")({
  head: () => pageHead("Courses & Fees", "Batches, classroom courses, books and fees at Eklavya Coaching Institute, Nangloi."),
  component: CoursesPage,
});

function CoursesPage() {
  const { profile, t } = useStudent();
  const [scope, setScope] = useState<"mine" | "all">("mine");
  const offers = scope === "mine" ? offeringsForClass(profile.classLevel) : OFFERINGS;
  return (
    <>
      <PageIntro
        icon={GraduationCap}
        title={t("Courses & Fees", "कोर्स और फीस")}
        desc={t("Tap Enquire to ask about admission on WhatsApp.", "एडमिशन के बारे में WhatsApp पर पूछने के लिए पूछताछ दबाएं।")}
      />
      <Chips
        label={t("Show", "दिखाएं")}
        value={scope}
        onChange={setScope}
        options={[
          { value: "mine", label: t(`For Class ${profile.classLevel}`, `कक्षा ${profile.classLevel} के लिए`) },
          { value: "all", label: t("All classes", "सभी कक्षाएं") },
        ]}
      />
      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {offers.map((offer) => (
          <OfferCard key={offer.id} offer={offer} />
        ))}
      </div>
    </>
  );
}
