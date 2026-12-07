export const foundation = {
  name: "Valora Foundation",
  values: "Knowledge. Growth. Empathy.",
  mission:
    "Learning and leadership opportunities for young people, guided by knowledge, growth and empathy.",
  instagram: "https://www.instagram.com/valora_foundation/",
  initiatives: [
    {
      id: "dialogue",
      number: "01",
      name: "Dialogue & leadership",
      label: "FIRST EVENT HELD",
      description:
        "Practical opportunities to build communication, confidence and collaborative leadership.",
      status: "Conducted · 5 Dec 2026",
      href: "/media#one-filter-coffee-one-conversation",
      icon: "globe",
    },
    {
      id: "learning",
      number: "02",
      name: "Learning & development",
      label: "PLANNED",
      description:
        "Education and skills programmes for young people.",
      status: "In development",
      href: "/initiatives#learning",
      icon: "book",
    },
    {
      id: "community",
      number: "03",
      name: "Community & impact",
      label: "PLANNED",
      description:
        "Opportunities for young people to contribute to their communities.",
      status: "In development",
      href: "/initiatives#community",
      icon: "heart",
    },
  ],
  team: [] as { name: string; role: string; bio: string }[],
  partners: [] as { name: string; role: string; url: string; logo: string }[],
  announcements: [
    {
      id: "one-filter-coffee-one-conversation",
      date: "5 December 2026",
      title: "One Filter Coffee, One Conversation",
      description:
        "Our first youth forum event, held in collaboration with Annapoorna, brought young people together over conversation and filter coffee.",
      href: "/media#one-filter-coffee-one-conversation",
    },
  ],
  media: [
    {
      id: "one-filter-coffee-one-conversation",
      title: "One Filter Coffee, One Conversation",
      category: "A YOUTH FORUM INITIATIVE · WITH ANNAPOORNA",
      image: "/media/one-filter-coffee-one-conversation.jpg",
      description:
        "Held on 5 December 2026 in collaboration with Annapoorna, this youth forum brought people together over a shared filter coffee and open conversation.",
    },
    {
      id: "vision",
      title: "The Valora vision",
      category: "FROM THE FOUNDATION",
      image: "/brand/vision.webp",
      description:
        "The foundation’s approach to learning and leadership.",
    },
    {
      id: "values",
      title: "Knowledge. Growth. Empathy.",
      category: "OUR IDENTITY",
      image: "/brand/values.webp",
      description:
        "The three values behind Valora Foundation.",
    },
  ],
};
