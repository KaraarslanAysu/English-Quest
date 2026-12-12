
import { supabase } from "@/lib/supabase";

// =========================================
// TYPES
// =========================================

export interface Character {
  id: number | string;
  name: string;

  imagePath: string;
  imageUrl: string;

  hairColor: string;
  eyeColor: string;
  gender: string;

  hasGlasses: boolean;
  hasHat: boolean;

  hairType: string;
  hairLength: string;

  hasBeard: boolean;
  hasMustache: boolean;

  skinTone: string;

  isActive: boolean;
  sortOrder: number;
}

export interface Question {
  id: string;
  text: string;
  property: keyof Character;
  expectedValue: string | boolean;
}

// =========================================
// QUESTIONS
// =========================================

export const questions: Question[] = [
  // GLASSES & ACCESSORIES

  {
    id: "glasses",
    text: "Does your character wear glasses?",
    property: "hasGlasses",
    expectedValue: true,
  },
  {
    id: "hat",
    text: "Is your character wearing a hat?",
    property: "hasHat",
    expectedValue: true,
  },

  // HAIR COLOR

  {
    id: "brown-hair",
    text: "Does your character have brown hair?",
    property: "hairColor",
    expectedValue: "brown",
  },
  {
    id: "blonde-hair",
    text: "Does your character have blonde hair?",
    property: "hairColor",
    expectedValue: "blonde",
  },
  {
    id: "black-hair",
    text: "Does your character have black hair?",
    property: "hairColor",
    expectedValue: "black",
  },
  {
    id: "red-hair",
    text: "Does your character have red hair?",
    property: "hairColor",
    expectedValue: "red",
  },
  {
    id: "gray-hair",
    text: "Does your character have gray or white hair?",
    property: "hairColor",
    expectedValue: "gray",
  },

  // EYE COLOR

  {
    id: "blue-eyes",
    text: "Does your character have blue eyes?",
    property: "eyeColor",
    expectedValue: "blue",
  },
  {
    id: "green-eyes",
    text: "Does your character have green eyes?",
    property: "eyeColor",
    expectedValue: "green",
  },
  {
    id: "brown-eyes",
    text: "Does your character have brown eyes?",
    property: "eyeColor",
    expectedValue: "brown",
  },

  // GENDER

  {
    id: "male",
    text: "Is your character male?",
    property: "gender",
    expectedValue: "male",
  },
  {
    id: "female",
    text: "Is your character female?",
    property: "gender",
    expectedValue: "female",
  },

  // HAIR TYPE

  {
    id: "straight-hair",
    text: "Does your character have straight hair?",
    property: "hairType",
    expectedValue: "straight",
  },
  {
    id: "wavy-hair",
    text: "Does your character have wavy hair?",
    property: "hairType",
    expectedValue: "wavy",
  },
  {
    id: "curly-hair",
    text: "Does your character have curly hair?",
    property: "hairType",
    expectedValue: "curly",
  },

  // HAIR LENGTH

  {
    id: "short-hair",
    text: "Does your character have short hair?",
    property: "hairLength",
    expectedValue: "short",
  },
  {
    id: "medium-hair",
    text: "Does your character have medium-length hair?",
    property: "hairLength",
    expectedValue: "medium",
  },
  {
    id: "long-hair",
    text: "Does your character have long hair?",
    property: "hairLength",
    expectedValue: "long",
  },

  // BEARD

  {
    id: "has-beard",
    text: "Does your character have a beard?",
    property: "hasBeard",
    expectedValue: true,
  },
  {
    id: "no-beard",
    text: "Is your character clean-shaven?",
    property: "hasBeard",
    expectedValue: false,
  },

  // MUSTACHE

  {
    id: "has-mustache",
    text: "Does your character have a mustache?",
    property: "hasMustache",
    expectedValue: true,
  },
  {
    id: "no-mustache",
    text: "Does your character have no mustache?",
    property: "hasMustache",
    expectedValue: false,
  },

  // SKIN TONE

  {
    id: "light-skin",
    text: "Does your character have light skin?",
    property: "skinTone",
    expectedValue: "light",
  },
  {
    id: "medium-skin",
    text: "Does your character have medium skin tone?",
    property: "skinTone",
    expectedValue: "medium",
  },
  {
    id: "dark-skin",
    text: "Does your character have dark skin?",
    property: "skinTone",
    expectedValue: "dark",
  },
];

// =========================================
// FETCH CHARACTERS FROM SUPABASE
// =========================================

export async function fetchWhoIsItCharacters(): Promise<Character[]> {
  const { data, error } = await supabase
    .from("who_is_it_characters")
    .select("id, name, image_path, hair_color, eye_color, gender, has_glasses, has_hat, hair_type, hair_length, has_beard, has_mustache, skin_tone, is_active, sort_order")
    .eq("is_active", true)
    .order("sort_order", { ascending: true });

  if (error) {
    throw new Error(error.message || "Unknown Supabase error");
  }
  if (!data) {
    return [];
  }

  return data.map((person) => ({
    id: person.id,
    name: person.name,

    imagePath: person.image_path,
    imageUrl: supabase.storage
    .from("who-is-it")
    .getPublicUrl(person.image_path).data.publicUrl,

    hairColor: person.hair_color ?? "unknown",
    eyeColor: person.eye_color ?? "unknown",
    gender: person.gender ?? "unknown",

    hasGlasses: person.has_glasses ?? false,
    hasHat: person.has_hat ?? false,

    hairType: person.hair_type ?? "unknown",
    hairLength: person.hair_length ?? "unknown",

    hasBeard: person.has_beard ?? false,
    hasMustache: person.has_mustache ?? false,

    skinTone: person.skin_tone ?? "unknown",

    isActive: person.is_active,
    sortOrder: person.sort_order,
  }));
}

// =========================================
// GET ANSWER
// =========================================

export function getAnswer(
  character: Character,
  question: Question
): boolean {
  const characterValue = character[question.property];

  // Unknown values must not produce a YES answer.
  if (
    characterValue === "unknown" ||
    characterValue === null ||
    characterValue === undefined
  ) {
    return false;
  }

  return (
    String(characterValue).toLowerCase() ===
    String(question.expectedValue).toLowerCase()
  );
}
