export type JournalEntry = {
  id: string;
  petId: string;
  title: string;
  excerpt: string;
  body: string;
  mood: string;
  timestamp: string;
  shared: boolean;
  tags: string[];
};

export const sampleJournalEntries: JournalEntry[] = [
  {
    id: 'entry-forest',
    petId: 'bailey',
    title: 'Forest sunrise patrol',
    excerpt: 'We chased the fog along the ridgeline and met two new pups.',
    body:
      'Bailey woke up before sunrise demanding trail time. We climbed the Firelane and watched the fog roll over the ridge. Met Scout & Willow near the ridge. Logged 3.2 miles and collected pinecones.',
    mood: 'Grateful',
    timestamp: 'Today · 6:42 AM',
    shared: false,
    tags: ['memorydrop', 'trail', 'sunrise'],
  },
  {
    id: 'entry-beach',
    petId: 'meiomi',
    title: 'Magnuson beach dash',
    excerpt: 'Sand zoomies unlocked and a surprise swim with the crew.',
    body:
      'Meiomi sprinted the full stretch of the beach and convinced Bailey to splash around. Logged 2.1 miles, water break at the dock, and earned the Explorer Bonus badge.',
    mood: 'Playful',
    timestamp: 'Yesterday · 5:12 PM',
    shared: true,
    tags: ['zoomies', 'saltwater', 'badge'],
  },
];


