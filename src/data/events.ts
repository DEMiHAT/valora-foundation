import type { FoundationEvent, RegistrationField } from "@/lib/models";
import {
  internationalPortfolios,
  lokSabhaPortfolios,
  aippmPortfolios,
  tnppmPortfolios,
  marvelKidsPortfolios,
  harryPotterKidsPortfolios,
} from "./portfolios";
const fields: RegistrationField[] = [
  { key: "name", label: "Full Name", type: "text", required: true },
  {
    key: "institution",
    label: "School/Institution",
    type: "text",
    required: true,
  },
  { key: "class", label: "Class/Grade", type: "text", required: true },
  { key: "email", label: "Email", type: "email", required: true },
  { key: "phone", label: "Contact Number", type: "tel", required: true },
  {
    key: "experience",
    label: "MUN experience",
    type: "select",
    required: true,
    options: ["Beginner", "Intermediate", "Experienced"],
  },
];
export const events: FoundationEvent[] = [
  {
    id: "gygs-2027",
    slug: "gygs-2027",
    title: "Global Youth Governance Summit — Model United Nations",
    shortTitle: "GYGS 2027",
    type: "Conference",
    date: "2027-01-08T15:30:00+05:30",
    validUntil: "2027-01-10T17:30:00+05:30",
    venue: "Avichi College of Arts & Science, Chennai",
    description:
      "A three-day Model United Nations conference across ten committees, in partnership with FICCI and Avichi College of Arts & Science.",
    tagline: "Model United Nations",
    categoryLabel: "committees",
    overview: {
      title: "Debate and diplomacy, at scale.",
      lead: "Represent a country, political party or fictional character, debate real policy and negotiate across ten committees over three days.",
      paragraphs: [
        "Online training sessions (Rules of Procedure and committee-specific) are included for every delegate ahead of the conference.",
        "Join us from 8 to 10 January 2027 at Avichi College of Arts & Science, Chennai, for committee sessions, an inauguration ceremony and a valedictory ceremony with awards.",
      ],
    },
    summaryIncludes: [
      "Online ROP & committee training",
      "Full committee participation across 3 days",
      "Inauguration & valedictory ceremonies",
      "Lunch + refreshments each day",
      "Complete delegate kit",
      "Official participation certificate",
    ],
    trainingNote:
      "Online training covers Rules of Procedure and your committee's background guide. Registration with hotel accommodation includes 2 nights' stay with breakfast.",
    fee: 1785,
    currency: "INR",
    preferenceCount: 3,
    fields,
    allocationRule: "ordered-preferences",
    idPrefix: "GYS27",
    formEnvKey: "GYGS_2027_FORM_URL",
    matrixApprovalEnvKey: "GYGS_2027_MATRIX_APPROVED",
    categories: [
      {
        id: "tnppm",
        name: "TNPPM",
        description:
          "Tamilnadu Political Parties Meet — Deliberation on the Revision and Strengthening of Tamil Nadu's Law and Order Framework",
        capacity: 30,
        portfolios: tnppmPortfolios,
      },
      {
        id: "aippm",
        name: "AIPPM",
        description:
          "All India Political Parties Meet — Deliberation on the Implementation of a Uniform Civil Code (UCC) in India",
        capacity: 30,
        portfolios: aippmPortfolios,
      },
      {
        id: "unsc",
        name: "UNSC",
        description:
          "United Nations Security Council — The Russia-Ukraine War: Addressing Territorial Sovereignty and the Threat of a Wider Global Conflict",
        capacity: 30,
        portfolios: [...internationalPortfolios],
      },
      {
        id: "uncsw",
        name: "UNCSW",
        description:
          "United Nations Commission on the Status of Women — Should Governments Be Allowed to Restrict Women's Rights in the Name of Religion, Culture and Tradition?",
        capacity: 30,
        portfolios: [...internationalPortfolios],
      },
      {
        id: "who",
        name: "WHO",
        description:
          "World Health Organisation — Should Pharmaceutical Companies Have the Right to Profit from Life Saving Medicines During Global Health Emergencies?",
        capacity: 30,
        portfolios: [...internationalPortfolios],
      },
      {
        id: "imf",
        name: "IMF",
        description:
          "International Monetary Fund — Is the US Dollar Dominance Over the Global Economy Coming to an End?",
        capacity: 30,
        portfolios: [...internationalPortfolios],
      },
      {
        id: "unhrc",
        name: "UNHRC",
        description:
          "United Nations Human Rights Council — Afghanistan's Ban on Women's Education: National Sovereignty vs Fundamental Human Rights",
        capacity: 30,
        portfolios: [...internationalPortfolios],
      },
      {
        id: "disec",
        name: "DISEC",
        description:
          "Disarmament and International Security Committee — Should Artificial Intelligence Be Allowed to Control Weapons and Make Decisions on the Battlefield?",
        capacity: 30,
        portfolios: [...internationalPortfolios],
      },
      {
        id: "marvel-kids",
        name: "Marvel Kids Fictional Committee",
        description:
          "For Grades 6 to 8 — Who Can Defeat Doctor Doom?",
        capacity: 20,
        portfolios: marvelKidsPortfolios,
      },
      {
        id: "harry-potter-kids",
        name: "Harry Potter Kids Fictional Committee",
        description:
          "For Grades 6 to 8 — The Fall of the Ministry: Addressing the Rise of Voldemort, Institutional Corruption and the Fight for the Survival of the Wizarding World",
        capacity: 20,
        portfolios: harryPotterKidsPortfolios,
      },
    ],
    includes: [
      {
        title: "Learn before you lead",
        items: [
          "Online Rules of Procedure training",
          "Committee-specific background guide session",
        ],
      },
      {
        title: "The full conference",
        items: [
          "Inauguration and valedictory ceremonies",
          "Full committee participation across 3 days",
        ],
      },
      {
        title: "Food & refreshments",
        items: ["Lunch and refreshments each conference day"],
      },
      {
        title: "Your delegate kit",
        items: [
          "Delegate kit, placard and delegate ID card",
        ],
      },
      {
        title: "Recognition",
        items: [
          "Official participation certificate",
          "Top Delegate, Best Delegate, High Commendation and Special/Verbal Mention awards",
        ],
      },
    ],
    faqs: [
      {
        question: "Is this my first MUN? Am I welcome?",
        answer:
          "Absolutely. Beginners are welcome, and registration includes online Rules of Procedure and committee-specific training before the conference.",
      },
      {
        question: "How are committees and portfolios assigned?",
        answer:
          "Register with your committee preferences at maduratravel.com/mun. After verification, we check your choices in order and assign the next available portfolio.",
      },
      {
        question: "Where will the conference take place?",
        answer:
          "Avichi College of Arts & Science, Chennai, from 8 to 10 January 2027.",
      },
      {
        question: "How do I pay and register?",
        answer:
          "Register at maduratravel.com/mun. Registration is ₹1,785 per delegate, or ₹4,725 with 2 nights of hotel accommodation.",
      },
      {
        question: "When will I receive my delegate ID?",
        answer:
          "After your registration is verified, you will receive your Valora E-ID with a secure QR code by email.",
      },
      {
        question: "What are the awards?",
        answer:
          "Top Delegate, Best Delegate, High Commendation, Special Mention and two Verbal Mentions are awarded, with Australia Student Ambassador Programme prizes for the top honours.",
      },
    ],
  },
  {
    id: "valora-mun-2026",
    slug: "valora-mun",
    title: "Valora Model United Nations",
    shortTitle: "Valora MUN",
    type: "Conference",
    date: "2026-11-14T09:00:00+05:30",
    validUntil: "2026-11-14T23:59:59+05:30",
    venue: "To be announced",
    description:
      "A one-day Model United Nations conference with six committees and two training sessions. Beginners and experienced delegates are welcome.",
    tagline: "Model United Nations",
    categoryLabel: "committees",
    overview: {
      title: "Debate and diplomacy.",
      lead: "Represent a country or political perspective, debate policy and negotiate with other delegates.",
      paragraphs: [
        "Beginners and returning delegates receive general and committee-specific training before the conference.",
        "Join us on 14 November 2026 for a full day of committee participation, supported by two training sessions before the conference.",
      ],
    },
    summaryIncludes: [
      "2 training sessions",
      "Full committee participation",
      "Opening & closing ceremonies",
      "Lunch + 2 refreshments",
      "Complete delegate kit",
      "Official participation certificate",
    ],
    trainingNote:
      "One general training session and one committee-specific session are included. Session timings will be shared with registered delegates.",
    fee: 999,
    currency: "INR",
    preferenceCount: 3,
    fields,
    allocationRule: "ordered-preferences",
    idPrefix: "VM26",
    formEnvKey: "VALORA_MUN_FORM_URL",
    matrixApprovalEnvKey: "VALORA_MUN_MATRIX_APPROVED",
    categories: [
      {
        id: "who",
        name: "WHO",
        description:
          "World Health Organization",
        capacity: 30,
        portfolios: [...internationalPortfolios],
      },
      {
        id: "unga",
        name: "UNGA",
        description:
          "United Nations General Assembly",
        capacity: 30,
        portfolios: [...internationalPortfolios],
      },
      {
        id: "unhrc",
        name: "UNHRC",
        description:
          "United Nations Human Rights Council",
        capacity: 30,
        portfolios: [...internationalPortfolios],
      },
      {
        id: "lok-sabha",
        name: "Lok Sabha",
        description: "House of the People",
        capacity: 30,
        portfolios: lokSabhaPortfolios,
      },
      {
        id: "aippm",
        name: "AIPPM",
        description:
          "All India Political Parties Meet",
        capacity: 30,
        portfolios: aippmPortfolios,
      },
      {
        id: "unfccc",
        name: "UNFCCC",
        description:
          "United Nations Framework Convention on Climate Change",
        capacity: 30,
        portfolios: [...internationalPortfolios],
      },
    ],
    includes: [
      {
        title: "Learn before you lead",
        items: [
          "1 general MUN training session",
          "1 committee-specific training session",
        ],
      },
      {
        title: "The full conference",
        items: [
          "Opening and closing ceremonies",
          "Full committee participation",
        ],
      },
      {
        title: "Food & refreshments",
        items: ["Lunch", "2 snack / refreshment servings"],
      },
      {
        title: "Your delegate kit",
        items: [
          "Biodegradable pen, notebook and file",
          "Placard and delegate ID card",
        ],
      },
      { title: "Recognition", items: ["Official participation certificate"] },
    ],
    faqs: [
      {
        question: "Is this my first MUN? Am I welcome?",
        answer:
          "Absolutely. Beginners are welcome, and your fee includes a general MUN training session and a committee-specific session to help you prepare.",
      },
      {
        question: "How are committees and portfolios assigned?",
        answer:
          "Choose your committee preferences in the registration form. After your payment is verified, we check your choices in order and assign the next available portfolio. If all choices are full, our team will arrange an allocation.",
      },
      {
        question: "Where will the conference take place?",
        answer:
          "The venue is to be announced. Confirmed details will be shared on this page and with registered delegates.",
      },
      {
        question: "How do I pay?",
        answer:
          "Register on this website and pay securely through Razorpay using the payment methods available at checkout. Your payment is confirmed automatically.",
      },
      {
        question: "When will I receive my delegate ID?",
        answer:
          "After payment verification, you will receive an email with your registration details. Your digital Valora E-ID will be emailed separately at a later date.",
      },
      {
        question: "Can I choose a country or portfolio?",
        answer:
          "You can indicate your committee preferences. Portfolios are assigned in the predefined committee sequence and cannot be requested through the form.",
      },
      {
        question: "What are the cancellation and refund terms?",
        answer:
          "The cancellation and refund policy is displayed on the registration page before payment. Please review it along with the event terms before registering.",
      },
    ],
  },
];
export function getEvent(slugOrId: string) {
  return events.find((e) => e.slug === slugOrId || e.id === slugOrId);
}
export function registrationOpen() {
  return process.env.VALORA_REGISTRATION_OPEN === "true";
}
export function formatFee(event: FoundationEvent) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: event.currency,
    maximumFractionDigits: 0,
  }).format(event.fee);
}
export function eventDate(event: FoundationEvent) {
  return new Intl.DateTimeFormat("en-IN", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "Asia/Kolkata",
  }).format(new Date(event.date));
}
export function eventFormUrl(event: FoundationEvent): string | undefined {
  const value = process.env[event.formEnvKey];
  if (!value) return;
  try {
    const u = new URL(value);
    if (u.protocol === "https:") return u.toString();
  } catch {}
}
