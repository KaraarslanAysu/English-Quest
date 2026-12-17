import type { Accent } from '../../lib/pronunciation';

export type TopicItem = {
  id: string;
  word: string;
  phrase: string;
  category: string;
  icon: string;
  pastel: string;
  abbreviation?: string;
  number?: number;
} & Partial<Record<Accent, { word?: string; phrase?: string }>>;

// Words, phrases, categories and panel metadata mirror the local Azure manifests.
export const topicItems = {
  animals: [
    { id: "dog", word: "Dog", phrase: "The friendly dog wags its tail", category: "Pets & Farm", icon: "🐶", pastel: "#fcf5e1" },
    { id: "cat", word: "Cat", phrase: "The sleepy cat purrs softly", category: "Pets & Farm", icon: "🐱", pastel: "#faf0e4" },
    { id: "horse", word: "Horse", phrase: "A brown horse runs across the field", category: "Pets & Farm", icon: "🐴", pastel: "#f8efe0" },
    { id: "cow", word: "Cow", phrase: "The black and white cow eats grass", category: "Pets & Farm", icon: "🐮", pastel: "#f5f2eb" },
    { id: "sheep", word: "Sheep", phrase: "Fluffy white sheep graze on the hill", category: "Pets & Farm", icon: "🐑", pastel: "#f1f3f5" },
    { id: "pig", word: "Pig", phrase: "A pink pig rests in the mud", category: "Pets & Farm", icon: "🐷", pastel: "#fbeced" },
    { id: "rabbit", word: "Rabbit", phrase: "The little rabbit hops quietly", category: "Pets & Farm", icon: "🐰", pastel: "#f6edf3" },
    { id: "goat", word: "Goat", phrase: "A nimble goat climbs the rocks", category: "Pets & Farm", icon: "🐐", pastel: "#fbf3dc" },
    { id: "lion", word: "Lion", phrase: "The lion has a golden mane", category: "Wild", icon: "🦁", pastel: "#fcf2d8" },
    { id: "tiger", word: "Tiger", phrase: "A striped tiger walks through the jungle", category: "Wild", icon: "🐯", pastel: "#fbefe0" },
    { id: "elephant", word: "Elephant", phrase: "The big elephant uses its trunk", category: "Wild", icon: "🐘", pastel: "#eef1f4" },
    { id: "bear", word: "Bear", phrase: "A brown bear looks for berries", category: "Wild", icon: "🐻", pastel: "#f8eee3" },
    { id: "monkey", word: "Monkey", phrase: "The monkey swings from a branch", category: "Wild", icon: "🐵", pastel: "#f7eee3" },
    { id: "zebra", word: "Zebra", phrase: "A zebra has black and white stripes", category: "Wild", icon: "🦓", pastel: "#f0f2f4" },
    { id: "giraffe", word: "Giraffe", phrase: "The tall giraffe eats leaves", category: "Wild", icon: "🦒", pastel: "#fbf2da" },
    { id: "fox", word: "Fox", phrase: "A red fox runs through the forest", category: "Wild", icon: "🦊", pastel: "#faecdf" },
    { id: "owl", word: "Owl", phrase: "An owl hunts at night", category: "Birds & Sea", icon: "🦉", pastel: "#eef3e7" },
    { id: "eagle", word: "Eagle", phrase: "The eagle flies high in the sky", category: "Birds & Sea", icon: "🦅", pastel: "#f7f1df" },
    { id: "parrot", word: "Parrot", phrase: "A colourful parrot sits on a branch", category: "Birds & Sea", icon: "🦜", pastel: "#f3ecf7", "en-US": { phrase: "A colorful parrot sits on a branch" } },
    { id: "duck", word: "Duck", phrase: "A duck swims on the pond", category: "Birds & Sea", icon: "🦆", pastel: "#ebf3fa" },
    { id: "whale", word: "Whale", phrase: "A huge whale swims in the ocean", category: "Birds & Sea", icon: "🐳", pastel: "#e8f5f7" },
    { id: "dolphin", word: "Dolphin", phrase: "A dolphin jumps out of the water", category: "Birds & Sea", icon: "🐬", pastel: "#edf4fa" },
    { id: "shark", word: "Shark", phrase: "A shark swims beneath the waves", category: "Birds & Sea", icon: "🦈", pastel: "#f9eceb" },
    { id: "octopus", word: "Octopus", phrase: "An octopus has eight arms", category: "Birds & Sea", icon: "🐙", pastel: "#eaf4f8" },
  ],
  days: [
    { id: "monday", word: "Monday", phrase: "School starts on Monday morning", category: "Weekday", icon: "🌅", pastel: "#faf0f7", abbreviation: "MON" },
    { id: "tuesday", word: "Tuesday", phrase: "We have music class on Tuesday", category: "Weekday", icon: "📘", pastel: "#f4eefa", abbreviation: "TUE" },
    { id: "wednesday", word: "Wednesday", phrase: "Wednesday is the middle of the week", category: "Weekday", icon: "🌿", pastel: "#f7edf7", abbreviation: "WED" },
    { id: "thursday", word: "Thursday", phrase: "Art club meets on Thursday", category: "Weekday", icon: "🎨", pastel: "#f4eefa", abbreviation: "THU" },
    { id: "friday", word: "Friday", phrase: "Friday brings the end of the workweek", category: "Weekday", icon: "✨", pastel: "#faedf5", abbreviation: "FRI" },
    { id: "saturday", word: "Saturday", phrase: "We relax on Saturday afternoon", category: "Weekend", icon: "🧺", pastel: "#f5edfa", abbreviation: "SAT" },
    { id: "sunday", word: "Sunday", phrase: "Sunday is a calm family day", category: "Weekend", icon: "☀️", pastel: "#faf0f7", abbreviation: "SUN" },
  ],
  months: [
    { id: "january", word: "January", phrase: "New Year begins in January", category: "Winter", icon: "❄️", pastel: "#eaf6f5", number: 1 },
    { id: "february", word: "February", phrase: "February is a short winter month", category: "Winter", icon: "🌨️", pastel: "#e8f4f4", number: 2 },
    { id: "march", word: "March", phrase: "Fresh buds appear in March", category: "Spring", icon: "🌱", pastel: "#ebf7f3", number: 3 },
    { id: "april", word: "April", phrase: "Spring showers visit in April", category: "Spring", icon: "🌧️", pastel: "#e8f4f5", number: 4 },
    { id: "may", word: "May", phrase: "Flowers bloom brightly in May", category: "Spring", icon: "🌸", pastel: "#eff7f1", number: 5 },
    { id: "june", word: "June", phrase: "Warm summer days start in June", category: "Summer", icon: "☀️", pastel: "#eaf6f2", number: 6 },
    { id: "july", word: "July", phrase: "Many families travel in July", category: "Summer", icon: "🏖️", pastel: "#e8f5f6", number: 7 },
    { id: "august", word: "August", phrase: "Sunny afternoons continue in August", category: "Summer", icon: "🌻", pastel: "#edf5f2", number: 8 },
    { id: "september", word: "September", phrase: "Autumn breeze arrives in September", category: "Autumn", icon: "🍂", pastel: "#eaf4f4", number: 9 },
    { id: "october", word: "October", phrase: "Golden leaves fall in October", category: "Autumn", icon: "🍁", pastel: "#eaf4f5", number: 10 },
    { id: "november", word: "November", phrase: "Cooler evenings come in November", category: "Autumn", icon: "🌬️", pastel: "#edf4f5", number: 11 },
    { id: "december", word: "December", phrase: "The year closes in December", category: "Winter", icon: "🎄", pastel: "#e9f5f3", number: 12 },
  ],
} satisfies Record<string, readonly TopicItem[]>;

export type Topic = keyof typeof topicItems;
