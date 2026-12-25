import { createFileRoute } from "@tanstack/react-router";
import { Timer } from "lucide-react";

import StudyTimer from "@/components/StudyTimer";
import { PageIntro, useStudent } from "@/components/bits";
import { pageHead } from "@/lib/seo";

export const Route = createFileRoute("/study-timer")({
  head: () =>
    pageHead(
      "Study Timer",
      "A smart focus and break timer matched to your class, with daily goals and streaks.",
    ),
  component: StudyTimerPage,
});

function StudyTimerPage() {
  const { profile, t } = useStudent();

  return (
    <div className="space-y-6">
      <PageIntro
        icon={Timer}
        title={t("Study Timer", "स्टडी टाइमर")}
        desc={t(
          "Focus and break sessions suggested for your class, with your daily streak.",
          "आपकी क्लास के हिसाब से पढ़ाई और ब्रेक का समय, और रोज़ की स्ट्रीक।",
        )}
      />
      <StudyTimer studentClass={profile.classLevel} lang={profile.lang} />
    </div>
  );
}
