'use client';

import { VocabularyPractice } from '../shared/VocabularyPractice';
import { categories, foodClip, foodIn, foodItems, foodLabel, foodPastel } from './content';
import './food-and-drinks.css';

export default function FoodAndDrinks() {
  return (
    <VocabularyPractice slug="food-and-drinks" theme="eq-food-and-drinks" title="English Food & Drinks"
      icon="🍽️" mark="🍎" description="Listen to the word and pick the matching food or drink."
      kicker="Let's learn together" sectionTitle="Food & Drinks" itemLabel="Item" itemPlural="Items"
      filterLabel="Food and drink category" playLabel="Play All" quizPrompt="Which word did you hear?"
      choicePrompt="Choose the food or drink" items={foodItems} categories={categories}
      visibleItems={foodIn} label={foodLabel} clipSource={foodClip} showExampleIcon={false}
      renderVisual={item => <span className="eq-practice-swatch eq-practice-emoji-panel" aria-hidden="true"
        style={{ backgroundColor: foodPastel(item) }}>{item.icon}</span>} />
  );
}
