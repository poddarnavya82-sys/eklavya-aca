// The stream finder: a short quiz whose answers each point at one stream.
import type { Bilingual } from "./institute";

export type Stream = "pcm" | "pcb" | "commerce" | "arts";

// Order also decides ties: the earlier stream wins.
export const STREAMS: Stream[] = ["pcm", "pcb", "commerce", "arts"];

export type Question = { id: string; text: Bilingual; options: { stream: Stream; text: Bilingual }[] };

export const QUESTIONS: Question[] = [
  {
    id: "q1",
    text: { en: "Which subject do you enjoy the most?", hi: "आपको कौन सा विषय सबसे अच्छा लगता है?" },
    options: [
      { stream: "pcm", text: { en: "Maths and solving sums", hi: "गणित और सवाल हल करना" } },
      { stream: "pcb", text: { en: "Science about the body, plants and animals", hi: "शरीर, पौधों और जानवरों का विज्ञान" } },
      { stream: "commerce", text: { en: "Anything about money, shops and business", hi: "पैसे, दुकान और बिज़नेस से जुड़ी बातें" } },
      { stream: "arts", text: { en: "History, stories, languages and society", hi: "इतिहास, कहानियाँ, भाषा और समाज" } },
    ],
  },
  {
    id: "q2",
    text: { en: "What would you love to do in free time?", hi: "खाली समय में आप क्या करना पसंद करेंगे?" },
    options: [
      { stream: "pcm", text: { en: "Build or fix a gadget, code a game", hi: "कोई मशीन बनाना/ठीक करना या गेम कोड करना" } },
      { stream: "pcb", text: { en: "Care for a pet or a garden, learn first aid", hi: "पालतू जानवर या पौधों की देखभाल, फर्स्ट एड सीखना" } },
      { stream: "commerce", text: { en: "Sell something and count the profit", hi: "कुछ बेचना और मुनाफ़ा गिनना" } },
      { stream: "arts", text: { en: "Write, draw, debate or act", hi: "लिखना, चित्र बनाना, बहस या अभिनय करना" } },
    ],
  },
  {
    id: "q3",
    text: { en: "Which kind of question feels easy to you?", hi: "कौन से सवाल आपको आसान लगते हैं?" },
    options: [
      { stream: "pcm", text: { en: "Numerical problems with formulas", hi: "फॉर्मूले वाले न्यूमेरिकल सवाल" } },
      { stream: "pcb", text: { en: "Diagrams and how living things work", hi: "डायग्राम और जीव कैसे काम करते हैं" } },
      { stream: "commerce", text: { en: "Percentages, profit-loss and interest", hi: "प्रतिशत, लाभ-हानि और ब्याज" } },
      { stream: "arts", text: { en: "Long answers where I explain my view", hi: "लंबे उत्तर जहाँ मैं अपनी बात समझाऊँ" } },
    ],
  },
  {
    id: "q4",
    text: { en: "Which job sounds most exciting?", hi: "कौन सा काम सबसे रोमांचक लगता है?" },
    options: [
      { stream: "pcm", text: { en: "Engineer, pilot or software developer", hi: "इंजीनियर, पायलट या सॉफ़्टवेयर डेवलपर" } },
      { stream: "pcb", text: { en: "Doctor, nurse or scientist of life", hi: "डॉक्टर, नर्स या जीव-वैज्ञानिक" } },
      { stream: "commerce", text: { en: "CA, banker or business owner", hi: "CA, बैंकर या बिज़नेस मालिक" } },
      { stream: "arts", text: { en: "IAS officer, lawyer, teacher or journalist", hi: "IAS अफ़सर, वकील, शिक्षक या पत्रकार" } },
    ],
  },
  {
    id: "q5",
    text: { en: "In a school fair, which stall would you run?", hi: "स्कूल मेले में आप कौन सा स्टॉल चलाएँगे?" },
    options: [
      { stream: "pcm", text: { en: "A working model or robot", hi: "चलता हुआ मॉडल या रोबोट" } },
      { stream: "pcb", text: { en: "A health check-up or plant corner", hi: "हेल्थ चेक-अप या पौधों का कोना" } },
      { stream: "commerce", text: { en: "A food stall — I handle the cash", hi: "खाने का स्टॉल — हिसाब मैं संभालूँगा/गी" } },
      { stream: "arts", text: { en: "A play, poster or quiz on our country", hi: "नाटक, पोस्टर या देश पर क्विज़" } },
    ],
  },
  {
    id: "q6",
    text: { en: "What do people praise you for?", hi: "लोग आपकी किस बात की तारीफ़ करते हैं?" },
    options: [
      { stream: "pcm", text: { en: "Logical thinking and quick calculation", hi: "तर्क और तेज़ हिसाब" } },
      { stream: "pcb", text: { en: "Being caring and patient", hi: "दूसरों का ख़याल रखना और धैर्य" } },
      { stream: "commerce", text: { en: "Planning, saving and bargaining", hi: "प्लानिंग, बचत और मोल-भाव" } },
      { stream: "arts", text: { en: "Speaking, writing and understanding people", hi: "बोलना, लिखना और लोगों को समझना" } },
    ],
  },
  {
    id: "q7",
    text: { en: "Which video would you click first?", hi: "आप सबसे पहले कौन सा वीडियो देखेंगे?" },
    options: [
      { stream: "pcm", text: { en: "How rockets and machines work", hi: "रॉकेट और मशीनें कैसे चलती हैं" } },
      { stream: "pcb", text: { en: "How the heart and brain work", hi: "दिल और दिमाग़ कैसे काम करते हैं" } },
      { stream: "commerce", text: { en: "How a small shop became a big company", hi: "छोटी दुकान बड़ी कंपनी कैसे बनी" } },
      { stream: "arts", text: { en: "Stories of kings, freedom and elections", hi: "राजाओं, आज़ादी और चुनावों की कहानियाँ" } },
    ],
  },
  {
    id: "q8",
    text: { en: "How do you like to study?", hi: "आपको किस तरह पढ़ना पसंद है?" },
    options: [
      { stream: "pcm", text: { en: "Practise many sums again and again", hi: "बार-बार ढेर सारे सवाल लगाना" } },
      { stream: "pcb", text: { en: "Learn with diagrams, labels and experiments", hi: "डायग्राम, लेबल और प्रयोग से सीखना" } },
      { stream: "commerce", text: { en: "Use tables, accounts and real-life examples", hi: "टेबल, हिसाब और असली ज़िंदगी के उदाहरण" } },
      { stream: "arts", text: { en: "Read, make notes and discuss", hi: "पढ़ना, नोट्स बनाना और चर्चा करना" } },
    ],
  },
  {
    id: "q9",
    text: { en: "If you got ₹10,000, what would you do?", hi: "अगर आपको ₹10,000 मिलें तो क्या करेंगे?" },
    options: [
      { stream: "pcm", text: { en: "Buy parts and build something", hi: "पुर्ज़े ख़रीदकर कुछ बनाऊँगा/गी" } },
      { stream: "pcb", text: { en: "Help someone who is unwell", hi: "किसी बीमार की मदद करूँगा/गी" } },
      { stream: "commerce", text: { en: "Invest it and make it grow", hi: "निवेश करके बढ़ाऊँगा/गी" } },
      { stream: "arts", text: { en: "Travel, buy books or start a blog", hi: "घूमना, किताबें लेना या ब्लॉग शुरू करना" } },
    ],
  },
  {
    id: "q10",
    text: { en: "Which problem do you want to solve for India?", hi: "आप भारत की कौन सी समस्या हल करना चाहेंगे?" },
    options: [
      { stream: "pcm", text: { en: "Better technology, roads and energy", hi: "बेहतर तकनीक, सड़कें और ऊर्जा" } },
      { stream: "pcb", text: { en: "Better health and clean environment", hi: "बेहतर सेहत और साफ़ पर्यावरण" } },
      { stream: "commerce", text: { en: "More jobs and stronger businesses", hi: "ज़्यादा नौकरियाँ और मज़बूत बिज़नेस" } },
      { stream: "arts", text: { en: "Fair laws, good education and culture", hi: "सही क़ानून, अच्छी शिक्षा और संस्कृति" } },
    ],
  },
];

export type AssessmentResult = {
  top: Stream;
  /** Share of answers per stream, 0–100, rounded. */
  percent: Record<Stream, number>;
  counts: Record<Stream, number>;
};

/** Scores the quiz. Returns null until every question has an answer. */
export function scoreAssessment(answers: Record<string, Stream | undefined>): AssessmentResult | null {
  const counts: Record<Stream, number> = { pcm: 0, pcb: 0, commerce: 0, arts: 0 };
  for (const q of QUESTIONS) {
    const a = answers[q.id];
    if (!a) return null;
    counts[a] += 1;
  }
  let top: Stream = "pcm";
  for (const s of STREAMS) if (counts[s] > counts[top]) top = s;
  const total = QUESTIONS.length;
  const percent = {
    pcm: Math.round((counts.pcm / total) * 100),
    pcb: Math.round((counts.pcb / total) * 100),
    commerce: Math.round((counts.commerce / total) * 100),
    arts: Math.round((counts.arts / total) * 100),
  };
  return { top, percent, counts };
}

export type StreamInfo = {
  name: Bilingual;
  about: Bilingual;
  subjects: string[];
  careers: string[];
  exams: string[];
  /** Ids from OFFERINGS worth suggesting for this stream. */
  offeringIds: string[];
  resources: { label: string; url: string }[];
};

export const STREAM_INFO: Record<Stream, StreamInfo> = {
  pcm: {
    name: { en: "Science — Non-Medical (PCM)", hi: "साइंस — नॉन-मेडिकल (PCM)" },
    about: {
      en: "You enjoy logic, numbers and how things work. Physics, Chemistry and Maths open doors to engineering, technology and research.",
      hi: "आपको तर्क, संख्याएँ और चीज़ें कैसे चलती हैं यह पसंद है। फिजिक्स, केमिस्ट्री और गणित से इंजीनियरिंग, टेक्नोलॉजी और रिसर्च के रास्ते खुलते हैं।",
    },
    subjects: ["Physics", "Chemistry", "Mathematics", "English", "Computer Science / Physical Education"],
    careers: ["Engineer", "Software Developer", "Architect", "Pilot", "Data Scientist", "Defence Officer (NDA)"],
    exams: ["JEE Main & Advanced", "CUET (UG)", "NDA", "BITSAT"],
    offeringIds: ["c11-12", "cuet", "math-formula", "science-lab"],
    resources: [
      { label: "NCERT textbooks (free)", url: "https://ncert.nic.in/textbook.php" },
      { label: "JEE Main official site", url: "https://jeemain.nta.nic.in/" },
      { label: "Khan Academy — Maths & Physics", url: "https://www.khanacademy.org/" },
    ],
  },
  pcb: {
    name: { en: "Science — Medical (PCB)", hi: "साइंस — मेडिकल (PCB)" },
    about: {
      en: "You are curious about life and care about people. Physics, Chemistry and Biology lead to medicine, healthcare and life sciences.",
      hi: "आपको जीवन के बारे में जानना और लोगों की मदद करना पसंद है। फिजिक्स, केमिस्ट्री और बायोलॉजी से डॉक्टरी, हेल्थकेयर और लाइफ़ साइंस के रास्ते खुलते हैं।",
    },
    subjects: ["Physics", "Chemistry", "Biology", "English", "Psychology / Physical Education"],
    careers: ["Doctor (MBBS)", "Dentist", "Nurse", "Pharmacist", "Biotechnologist", "Physiotherapist"],
    exams: ["NEET (UG)", "CUET (UG)", "Nursing & paramedical entrances"],
    offeringIds: ["c11-pcb", "c11-12", "cuet", "science-revision", "science-lab"],
    resources: [
      { label: "NCERT textbooks (free)", url: "https://ncert.nic.in/textbook.php" },
      { label: "NEET official site", url: "https://neet.nta.nic.in/" },
      { label: "Khan Academy — Biology", url: "https://www.khanacademy.org/science/biology" },
    ],
  },
  commerce: {
    name: { en: "Commerce", hi: "कॉमर्स" },
    about: {
      en: "You think about money, planning and business. Accountancy, Business Studies and Economics lead to finance, management and entrepreneurship.",
      hi: "आप पैसे, प्लानिंग और बिज़नेस के बारे में सोचते हैं। अकाउंटेंसी, बिज़नेस स्टडीज़ और इकोनॉमिक्स से फ़ाइनेंस, मैनेजमेंट और अपना काम शुरू करने के रास्ते खुलते हैं।",
    },
    subjects: ["Accountancy", "Business Studies", "Economics", "English", "Mathematics / Informatics Practices"],
    careers: ["Chartered Accountant (CA)", "Banker", "Company Secretary", "Business Owner", "Financial Analyst", "Marketing Manager"],
    exams: ["CA Foundation", "CUET (UG)", "CS Executive Entrance", "IPMAT"],
    offeringIds: ["c11-12", "cuet"],
    resources: [
      { label: "NCERT textbooks (free)", url: "https://ncert.nic.in/textbook.php" },
      { label: "ICAI — CA course", url: "https://www.icai.org/" },
      { label: "Khan Academy — Economics & Finance", url: "https://www.khanacademy.org/economics-finance-domain" },
    ],
  },
  arts: {
    name: { en: "Arts / Humanities", hi: "आर्ट्स / ह्यूमैनिटीज़" },
    about: {
      en: "You love ideas, people, language and society. History, Political Science and more lead to civil services, law, teaching, media and design.",
      hi: "आपको विचार, लोग, भाषा और समाज पसंद हैं। इतिहास, राजनीति विज्ञान जैसे विषयों से सिविल सर्विस, क़ानून, शिक्षण, मीडिया और डिज़ाइन के रास्ते खुलते हैं।",
    },
    subjects: ["History", "Political Science", "Geography / Economics", "English", "Hindi / Sociology / Psychology"],
    careers: ["IAS / IPS Officer", "Lawyer", "Teacher / Professor", "Journalist", "Psychologist", "Designer"],
    exams: ["CUET (UG)", "CLAT (Law)", "UPSC (after graduation)", "NIFT / NID (Design)"],
    offeringIds: ["c11-arts", "c12-arts", "c11-12", "cuet"],
    resources: [
      { label: "NCERT textbooks (free)", url: "https://ncert.nic.in/textbook.php" },
      { label: "CUET (UG) official site", url: "https://cuet.nta.nic.in/" },
      { label: "DIKSHA — free lessons", url: "https://diksha.gov.in/" },
    ],
  },
};
