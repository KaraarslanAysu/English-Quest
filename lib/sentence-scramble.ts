
export type SentenceQuestion = {
  id: number;
  level: string;
  words: string[];
  answer: string[];
  hint: string;
  translation: string;
};

export const sentenceQuestions: SentenceQuestion[] = [
  {
    id: 1,
    level: "Easy",
    words: ["apple", "I", "an", "eat"],
    answer: ["I", "eat", "an", "apple."],
    hint: "Who is doing the action? Start with that word.",
    translation: "Ben bir elma yerim.",
  },
  {
    id: 2,
    level: "Easy",
    words: ["school", "goes", "She", "to"],
    answer: ["She", "goes", "to", "school."],
    hint: "Start with the person.",
    translation: "O okula gider.",
  },
  {
    id: 3,
    level: "Easy",
    words: ["is", "The", "blue", "sky"],
    answer: ["The", "sky", "is", "blue."],
    hint: "Start with what you are describing.",
    translation: "Gökyüzü mavidir.",
  },
  {
    id: 4,
    level: "Medium",
    words: ["football", "yesterday", "played", "We"],
    answer: ["We", "played", "football", "yesterday."],
    hint: "Who played? What did they play? When?",
    translation: "Dün futbol oynadık.",
  },
  {
    id: 5,
    level: "Medium",
    words: ["you", "Where", "live", "do"],
    answer: ["Where", "do", "you", "live?"],
    hint: "Question word comes first.",
    translation: "Nerede yaşıyorsun?",
  },
  {
    id: 6,
    level: "Medium",
    words: ["because", "stayed", "raining", "It", "was", "home", "I"],
    answer: ["I", "stayed", "home", "because", "it", "was", "raining."],
    hint: "Start with I, then explain why.",
    translation: "Yağmur yağdığı için evde kaldım.",
  },
  {
    id: 7,
    level: "Hard",
    words: ["although", "tired", "was", "she", "she", "finished", "homework", "her"],
    answer: ["Although", "she", "was", "tired", "she", "finished", "her", "homework."],
    hint: "Begin with the contrasting conjunction.",
    translation: "Yorgun olmasına rağmen ödevini bitirdi.",
  },
  {
    id: 8,
    level: "Hard",
    words: ["would", "travel", "if", "I", "could", "I", "the", "world", "around"],
    answer: ["If", "I", "could", "I", "would", "travel", "around", "the", "world."],
    hint: "Start with the condition.",
    translation: "Yapabilseydim dünyayı gezerdim.",
  },
  {
    id: 9,
    level: "Hard",
    words: ["has", "never", "visited", "before", "London", "she"],
    answer: ["She", "has", "never", "visited", "London", "before."],
    hint: "Start with the subject, followed by has.",
    translation: "O daha önce hiç Londra'yı ziyaret etmedi.",
  },
];
