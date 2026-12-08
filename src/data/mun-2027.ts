// Global Youth Governance Summit — Model United Nations, 2027.
export interface MunCommittee {
  id: string;
  name: string;
  short: string;
  logo: string;
  topic: string;
  kids?: boolean;
  gradeNote?: string;
}

export const mun2027 = {
  title: "Global Youth Governance Summit",
  subtitle: "Model United Nations",
  year: "2027",
  tagline:
    "Three days of debate and diplomacy across ten committees, in partnership with FICCI and Avichi College of Arts & Science.",
  dateRange: "8–10 January 2027",
  venue: "Avichi College of Arts & Science",
  partners: [
    { name: "FICCI", logo: "/brand/ficci.png" },
    { name: "Avichi College of Arts & Science", logo: "/brand/avichi-college.png" },
  ],
  registrationUrl: "https://maduratravel.com/mun",
  fees: [
    {
      label: "Registration",
      amount: "₹1,785",
      note: "Per delegate · Inc. 5% GST",
      includes: [
        "Online training sessions (ROP & committee)",
        "Delegate kit",
        "Lunch & refreshments",
        "Pass to attend the MUN conference",
      ],
    },
    {
      label: "Registration + Hotel Accommodation",
      amount: "₹4,725",
      note: "Per delegate · Inc. 5% GST",
      includes: [
        "Online training sessions (ROP & committee)",
        "Delegate kit",
        "Lunch & refreshments",
        "Pass to attend the MUN conference",
        "2 nights of hotel accommodation with breakfast",
      ],
    },
  ],
  awards: [
    { title: "Top Delegate", prize: "₹4 lakhs worth fully funded Australia Student Ambassador Programme, including Australian Parliament participation" },
    { title: "Best Delegate", prize: "Exclusive 2-night stay in Canberra, Australia, with an opportunity to address the Australian Parliament" },
    { title: "High Commendation", prize: "Exclusive scholarship discounts for the Australia Student Ambassador Programme" },
    { title: "Special Mention", prize: "Exclusive scholarship discounts for the Australia Student Ambassador Programme" },
    { title: "Verbal Mention — 1", prize: "Exclusive scholarship discounts for the Australia Student Ambassador Programme" },
    { title: "Verbal Mention — 2", prize: "Exclusive scholarship discounts for the Australia Student Ambassador Programme" },
  ],
  itinerary: [
    {
      day: "Day 1",
      date: "Friday, 8 January 2027",
      dressCode: "Indian Traditionals",
      sessions: [
        { time: "3:30pm – 3:45pm", activity: "Registrations & verifications" },
        { time: "3:45pm – 4:00pm", activity: "Assemble for the inauguration ceremony" },
        { time: "4:00pm – 4:30pm", activity: "Refreshments" },
        { time: "4:30pm – 6:00pm", activity: "Inauguration ceremony" },
        { time: "6:00pm – 6:15pm", activity: "Dispersal" },
      ],
    },
    {
      day: "Day 2",
      date: "Saturday, 9 January 2027",
      dressCode: "Western Formals",
      sessions: [
        { time: "8:30am – 9:00am", activity: "Registrations & verifications" },
        { time: "9:00am – 10:45am", activity: "Committee session 1" },
        { time: "10:45am – 11:00am", activity: "Refreshments" },
        { time: "11:00am – 12:30pm", activity: "Committee session 2" },
        { time: "12:30pm – 1:30pm", activity: "Lunch" },
        { time: "1:30pm – 3:30pm", activity: "Committee session 3" },
        { time: "3:30pm – 3:45pm", activity: "Refreshments" },
        { time: "3:45pm – 5:00pm", activity: "Committee session 4" },
      ],
    },
    {
      day: "Day 3",
      date: "Sunday, 10 January 2027",
      dressCode: "Western Formals",
      sessions: [
        { time: "8:45am – 9:00am", activity: "Assemble" },
        { time: "9:00am – 10:45am", activity: "Committee session 1" },
        { time: "10:45am – 11:00am", activity: "Refreshments" },
        { time: "11:00am – 12:30pm", activity: "Committee session 2" },
        { time: "12:30pm – 1:30pm", activity: "Lunch" },
        { time: "1:30pm – 3:30pm", activity: "Committee session 3" },
        { time: "3:30pm – 3:45pm", activity: "Refreshments" },
        { time: "3:45pm – 4:00pm", activity: "Assemble for the valedictory ceremony" },
        { time: "4:00pm – 5:30pm", activity: "Valedictory ceremony" },
      ],
    },
  ],
  committees: [
    {
      id: "tnppm",
      name: "Tamilnadu Political Parties Meet",
      short: "TNPPM",
      logo: "/committees/tnppm.png",
      topic: "Deliberation on the Revision and Strengthening of Tamil Nadu's Law and Order Framework",
    },
    {
      id: "aippm",
      name: "All India Political Parties Meet",
      short: "AIPPM",
      logo: "/committees/aippm-2027.png",
      topic: "Deliberation on the Implementation of a Uniform Civil Code (UCC) in India",
    },
    {
      id: "unsc",
      name: "United Nations Security Council",
      short: "UNSC",
      logo: "/committees/unsc.png",
      topic: "The Russia–Ukraine War: Addressing Territorial Sovereignty and the Threat of a Wider Global Conflict",
    },
    {
      id: "uncsw",
      name: "United Nations Commission on the Status of Women",
      short: "UNCSW",
      logo: "/committees/uncsw.png",
      topic: "Should Governments Be Allowed to Restrict Women's Rights in the Name of Religion, Culture and Tradition?",
    },
    {
      id: "who",
      name: "World Health Organisation",
      short: "WHO",
      logo: "/committees/who-2027.png",
      topic: "Should Pharmaceutical Companies Have the Right to Profit from Life Saving Medicines During Global Health Emergencies?",
    },
    {
      id: "imf",
      name: "International Monetary Fund",
      short: "IMF",
      logo: "/committees/imf.png",
      topic: "Is the US Dollar Dominance Over the Global Economy Coming to an End?",
    },
    {
      id: "unhrc",
      name: "United Nations Human Rights Council",
      short: "UNHRC",
      logo: "/committees/unhrc-2027.png",
      topic: "Afghanistan's Ban on Women's Education: National Sovereignty vs Fundamental Human Rights",
    },
    {
      id: "disec",
      name: "Disarmament and International Security Committee",
      short: "DISEC",
      logo: "/committees/disec.png",
      topic: "Should Artificial Intelligence Be Allowed to Control Weapons and Make Decisions on the Battlefield?",
    },
    {
      id: "marvel-kids",
      name: "Marvel Kids Fictional Committee",
      short: "Marvel",
      logo: "/committees/marvel-kids.png",
      topic: "Who Can Defeat Doctor Doom?",
      kids: true,
      gradeNote: "For Grades 6 to 8",
    },
    {
      id: "harry-potter-kids",
      name: "Harry Potter Kids Fictional Committee",
      short: "Harry Potter",
      logo: "/committees/harry-potter-kids.png",
      topic: "The Fall of the Ministry: Addressing the Rise of Voldemort, Institutional Corruption and the Fight for the Survival of the Wizarding World",
      kids: true,
      gradeNote: "For Grades 6 to 8",
    },
  ] as MunCommittee[],
  contacts: [
    { name: "Sanjay A.R.", role: "Founder-President, The Valora Foundation", phone: "+91 95007 12322", phoneLabel: "+91 95007 12322 (WhatsApp)", email: "president.valorafoundation@gmail.com" },
    { name: "Neha G.", role: "Founder-Executive Director, The Valora Foundation", phone: "+91 96006 59820", phoneLabel: "+91 96006 59820 (WhatsApp)", email: "neha.valorafoundation@gmail.com" },
  ],
};
