export type Character = {
  id: string;
  name: string;
  hairColor: string;
  eyeColor: string;
  wearsGlasses: boolean;
  wearsHat: boolean;
  isGirl: boolean;
  skinColor: string;
};

export type Question = {
  id: string;
  text: string;
  property: keyof Pick<
    Character,
    "hairColor" | "eyeColor" | "wearsGlasses" | "wearsHat" | "isGirl"
  >;
  value: string | boolean;
};

export const characters: Character[] = [
  { id: "emma", name: "Emma", hairColor: "red", eyeColor: "blue", wearsGlasses: false, wearsHat: false, isGirl: true, skinColor: "#f4c7a1" },
  { id: "noah", name: "Noah", hairColor: "brown", eyeColor: "brown", wearsGlasses: false, wearsHat: false, isGirl: false, skinColor: "#d99b72" },
  { id: "olivia", name: "Olivia", hairColor: "black", eyeColor: "brown", wearsGlasses: false, wearsHat: false, isGirl: true, skinColor: "#e8b18a" },
  { id: "liam", name: "Liam", hairColor: "blond", eyeColor: "blue", wearsGlasses: true, wearsHat: false, isGirl: false, skinColor: "#f1c59c" },
  { id: "ava", name: "Ava", hairColor: "brown", eyeColor: "brown", wearsGlasses: false, wearsHat: false, isGirl: true, skinColor: "#b87550" },
  { id: "mason", name: "Mason", hairColor: "brown", eyeColor: "brown", wearsGlasses: false, wearsHat: true, isGirl: false, skinColor: "#e9b18a" },
  { id: "sophia", name: "Sophia", hairColor: "blond", eyeColor: "blue", wearsGlasses: false, wearsHat: false, isGirl: true, skinColor: "#f3c9a7" },
  { id: "lucas", name: "Lucas", hairColor: "red", eyeColor: "green", wearsGlasses: false, wearsHat: false, isGirl: false, skinColor: "#c98c65" },
  { id: "isabella", name: "Isabella", hairColor: "brown", eyeColor: "brown", wearsGlasses: true, wearsHat: false, isGirl: true, skinColor: "#f0c4a0" },
  { id: "ethan", name: "Ethan", hairColor: "red", eyeColor: "blue", wearsGlasses: false, wearsHat: false, isGirl: false, skinColor: "#f0c19a" },
  { id: "mia", name: "Mia", hairColor: "brown", eyeColor: "brown", wearsGlasses: false, wearsHat: false, isGirl: true, skinColor: "#d99d77" },
  { id: "alexander", name: "Alexander", hairColor: "brown", eyeColor: "green", wearsGlasses: false, wearsHat: true, isGirl: false, skinColor: "#e8b18a" },
  { id: "charlotte", name: "Charlotte", hairColor: "brown", eyeColor: "blue", wearsGlasses: false, wearsHat: true, isGirl: true, skinColor: "#f1c6a2" },
  { id: "henry", name: "Henry", hairColor: "brown", eyeColor: "brown", wearsGlasses: false, wearsHat: false, isGirl: false, skinColor: "#dca27c" },
  { id: "amelia", name: "Amelia", hairColor: "blond", eyeColor: "blue", wearsGlasses: false, wearsHat: false, isGirl: true, skinColor: "#f4c9a5" },
];

export const questions: Question[] = [
  { id: "glasses", text: "Does your character wear glasses?", property: "wearsGlasses", value: true },
  { id: "hat", text: "Does your character wear a hat?", property: "wearsHat", value: true },
  { id: "brown-hair", text: "Does your character have brown hair?", property: "hairColor", value: "brown" },
  { id: "blond-hair", text: "Does your character have blond hair?", property: "hairColor", value: "blond" },
  { id: "red-hair", text: "Does your character have red hair?", property: "hairColor", value: "red" },
  { id: "black-hair", text: "Does your character have black hair?", property: "hairColor", value: "black" },
  { id: "blue-eyes", text: "Does your character have blue eyes?", property: "eyeColor", value: "blue" },
  { id: "brown-eyes", text: "Does your character have brown eyes?", property: "eyeColor", value: "brown" },
  { id: "green-eyes", text: "Does your character have green eyes?", property: "eyeColor", value: "green" },
  { id: "girl", text: "Is your character a girl?", property: "isGirl", value: true },
];

export function getAnswer(character: Character, question: Question): boolean {
  return character[question.property] === question.value;
}