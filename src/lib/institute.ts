// Facts about the institute, taken from the owner's WhatsApp Business profile and catalog.
// Client-safe: shown on pages and also given to the AI as background knowledge.

export type Bilingual = { en: string; hi: string };

export const INSTITUTE = {
  name: "Eklavya Coaching Institute",
  motto: 'Be An "Eklavya"',
  tagline: "Aspire, Learn & Succeed",
  phones: [
    { label: "+91 83769 76688", tel: "+918376976688" },
    { label: "+91 93105 33915", tel: "+919310533915" },
  ],
  whatsapp: "918376976688",
  email: "eklavyacoachinginstitute.22922@gmail.com",
  address: "H-2/B-39, Galli No. 23, Kunwar Singh Nagar, Nangloi, New Delhi, Delhi 110041, India",
  landmark: "Near Sarvodaya Kanya Vidyalaya, Ranhaula",
  hours: "6:00 AM – 10:00 PM",
  boards: "CBSE | ICSE | State Boards",
  mapsEmbed:
    "https://www.google.com/maps?q=" +
    encodeURIComponent(
      "Eklavya Coaching Institute, H-2/B-39, Galli No. 23, Kunwar Singh Nagar, Nangloi, New Delhi 110041",
    ) +
    "&output=embed",
  mapsLink:
    "https://www.google.com/maps/search/?api=1&query=" +
    encodeURIComponent(
      "Eklavya Coaching Institute, H-2/B-39, Galli No. 23, Kunwar Singh Nagar, Nangloi, New Delhi 110041",
    ),
  socials: {
    youtube: "https://youtube.com/@eklavyacoachinginstitute",
    telegram: "https://t.me/eklavyacoachinginstitute",
    instagram: "https://instagram.com/eklavyacoachinginstitute",
  },
} as const;

export const HIGHLIGHTS: Bilingual[] = [
  { en: "Best teachers with individual care", hi: "बेहतरीन शिक्षक और हर बच्चे पर ध्यान" },
  { en: "Notes, books & sample papers provided", hi: "नोट्स, किताबें और सैंपल पेपर मिलते हैं" },
  { en: "Weekly topic & pattern tests", hi: "हर हफ्ते टॉपिक और पैटर्न टेस्ट" },
  { en: "Syllabus completed on time", hi: "सिलेबस समय पर पूरा" },
  { en: "Equipped science lab", hi: "साइंस लैब की सुविधा" },
  { en: "Demo classes available", hi: "डेमो क्लास उपलब्ध" },
  { en: "English speaking & learning classes", hi: "इंग्लिश स्पीकिंग क्लास" },
  { en: "Real classroom experience, minimum fees", hi: "असली क्लासरूम अनुभव, कम फीस" },
];

export type Offering = {
  id: string;
  kind: "batch" | "classroom" | "exam" | "book" | "extra";
  title: Bilingual;
  desc: Bilingual;
  price: number | null;
  oldPrice: number | null;
  /** Classes this is meant for. */
  classes: number[];
};

const range = (a: number, b: number) => Array.from({ length: b - a + 1 }, (_, i) => a + i);

export const OFFERINGS: Offering[] = [
  {
    id: "c10-eklavya",
    kind: "batch",
    title: { en: "Class 10th — Eklavya 2026 Batch", hi: "कक्षा 10 — एकलव्य 2026 बैच" },
    desc: {
      en: "Full complete course for Class 10 board preparation.",
      hi: "कक्षा 10 बोर्ड की तैयारी के लिए पूरा कोर्स।",
    },
    price: 1800,
    oldPrice: 3000,
    classes: [10],
  },
  {
    id: "c9-arjuna",
    kind: "batch",
    title: { en: "Class 9th — Arjuna 2026 Batch", hi: "कक्षा 9 — अर्जुन 2026 बैच" },
    desc: { en: "Full complete course for Class 9.", hi: "कक्षा 9 के लिए पूरा कोर्स।" },
    price: 1500,
    oldPrice: 3000,
    classes: [9],
  },
  {
    id: "c11-pcb",
    kind: "batch",
    title: {
      en: "Class 11th Science Medical (PCB) — Lakshya 2026 Batch",
      hi: "कक्षा 11 साइंस मेडिकल (PCB) — लक्ष्य 2026 बैच",
    },
    desc: {
      en: "Full complete course for Class 11 Physics, Chemistry and Biology.",
      hi: "कक्षा 11 फिजिक्स, केमिस्ट्री और बायोलॉजी का पूरा कोर्स।",
    },
    price: 2000,
    oldPrice: 3000,
    classes: [11],
  },
  {
    id: "c11-arts",
    kind: "batch",
    title: { en: "Class 11th Arts Stream — Neev 2026 Batch", hi: "कक्षा 11 आर्ट्स — नींव 2026 बैच" },
    desc: { en: "Full complete course for Class 11 Arts.", hi: "कक्षा 11 आर्ट्स का पूरा कोर्स।" },
    price: 2000,
    oldPrice: 3000,
    classes: [11],
  },
  {
    id: "c12-arts",
    kind: "batch",
    title: { en: "Class 12th Arts Stream — Udaan 2026 Batch", hi: "कक्षा 12 आर्ट्स — उड़ान 2026 बैच" },
    desc: { en: "Full complete course for Class 12 Arts.", hi: "कक्षा 12 आर्ट्स का पूरा कोर्स।" },
    price: 2000,
    oldPrice: 3000,
    classes: [12],
  },
  {
    id: "c1-5",
    kind: "classroom",
    title: { en: "Classes 1st to 5th", hi: "कक्षा 1 से 5" },
    desc: {
      en: "All subjects with best teachers, individual care, assignments and notes.",
      hi: "सभी विषय — अच्छे शिक्षक, हर बच्चे पर ध्यान, असाइनमेंट और नोट्स।",
    },
    price: 500,
    oldPrice: null,
    classes: range(1, 5),
  },
  {
    id: "c6-10",
    kind: "classroom",
    title: { en: "Classes 6th to 10th", hi: "कक्षा 6 से 10" },
    desc: {
      en: "Science, English, Mathematics, Social Studies and all other subjects.",
      hi: "साइंस, इंग्लिश, गणित, सामाजिक विज्ञान और बाकी सभी विषय।",
    },
    price: 1000,
    oldPrice: null,
    classes: range(6, 10),
  },
  {
    id: "c11-12",
    kind: "classroom",
    title: { en: "Classes 11th & 12th", hi: "कक्षा 11 और 12" },
    desc: {
      en: "Physics, Chemistry, Biology, Maths, Economics, Business Studies, Accounts, Political Science, History and English.",
      hi: "फिजिक्स, केमिस्ट्री, बायोलॉजी, गणित, इकोनॉमिक्स, बिज़नेस स्टडीज़, अकाउंट्स, राजनीति विज्ञान, इतिहास और इंग्लिश।",
    },
    price: 1000,
    oldPrice: null,
    classes: [11, 12],
  },
  {
    id: "cuet",
    kind: "exam",
    title: { en: "CUET (UG) — 2026", hi: "CUET (UG) — 2026" },
    desc: {
      en: "Preparation for the CUET undergraduate entrance exam with notes, practice papers and mock tests.",
      hi: "CUET प्रवेश परीक्षा की तैयारी — नोट्स, प्रैक्टिस पेपर और मॉक टेस्ट।",
    },
    price: null,
    oldPrice: null,
    classes: [11, 12],
  },
  {
    id: "math-formula",
    kind: "book",
    title: { en: "Mathematics Formula Book", hi: "गणित फॉर्मूला बुक" },
    desc: {
      en: "All formulas and theorems in one handy book for quick revision.",
      hi: "सारे फॉर्मूले और प्रमेय एक ही किताब में — जल्दी रिवीज़न के लिए।",
    },
    price: 100,
    oldPrice: 149,
    classes: [9, 10],
  },
  {
    id: "science-revision",
    kind: "book",
    title: { en: "Science Rapid Revision Book", hi: "साइंस रैपिड रिवीज़न बुक" },
    desc: {
      en: "Formulas, laws and important points of Science for fast revision.",
      hi: "साइंस के फॉर्मूले, नियम और ज़रूरी पॉइंट — तेज़ रिवीज़न के लिए।",
    },
    price: 100,
    oldPrice: 149,
    classes: [9, 10],
  },
  {
    id: "science-lab",
    kind: "extra",
    title: { en: "Science Lab", hi: "साइंस लैब" },
    desc: {
      en: "Learn by doing experiments in the institute's own science lab.",
      hi: "इंस्टिट्यूट की अपनी साइंस लैब में प्रयोग करके सीखें।",
    },
    price: 500,
    oldPrice: null,
    classes: range(6, 12),
  },
  {
    id: "admission",
    kind: "extra",
    title: { en: "Admission Open", hi: "एडमिशन चालू हैं" },
    desc: {
      en: "Admissions are open for Classes 1st to 12th, all boards.",
      hi: "कक्षा 1 से 12, सभी बोर्ड के लिए एडमिशन चालू हैं।",
    },
    price: 500,
    oldPrice: null,
    classes: range(1, 12),
  },
  {
    id: "tshirt",
    kind: "extra",
    title: { en: "Coaching T-shirt", hi: "कोचिंग टी-शर्ट" },
    desc: { en: "Enroll now and get the Eklavya T-shirt.", hi: "एडमिशन लें और एकलव्य टी-शर्ट पाएं।" },
    price: 250,
    oldPrice: null,
    classes: range(1, 12),
  },
];

export function offeringsForClass(classLevel: number): Offering[] {
  return OFFERINGS.filter((o) => o.classes.includes(classLevel));
}

export function whatsappLink(message: string): string {
  return `https://wa.me/${INSTITUTE.whatsapp}?text=${encodeURIComponent(message)}`;
}

export function formatRupees(amount: number): string {
  return `₹${amount.toLocaleString("en-IN")}`;
}

export function subjectsForClass(classLevel: number): string[] {
  if (classLevel <= 5) return ["English", "Hindi", "Mathematics", "EVS"];
  if (classLevel <= 10) return ["Science", "Mathematics", "Social Studies", "English", "Hindi"];
  return [
    "Physics",
    "Chemistry",
    "Biology",
    "Mathematics",
    "Economics",
    "Business Studies",
    "Accountancy",
    "Political Science",
    "History",
    "English",
  ];
}
