'use client';

import { PracticeBadge } from '../shared/PracticePresentation';
import { VocabularyPractice } from '../shared/VocabularyPractice';
import { topicItems, type Topic, type TopicItem } from './content';
import './topics.css';

const topics = {
  animals: {
    title: 'English Animals', sectionTitle: 'Animals', icon: '🐾', mark: '🦊',
    kicker: 'Animal kingdom', itemLabel: 'Animal', itemPlural: 'Animals',
    categories: ['All', 'Pets & Farm', 'Wild', 'Birds & Sea'],
  },
  days: {
    title: 'Days of the Week', sectionTitle: 'Days of the Week', icon: '🗓️', mark: '7d',
    kicker: 'Time & routine', itemLabel: 'Day', itemPlural: 'Days',
    categories: ['All', 'Weekdays', 'Weekend'],
  },
  months: {
    title: 'Months of the Year', sectionTitle: 'Months of the Year', icon: '📅', mark: '12m',
    kicker: 'The year in English', itemLabel: 'Month', itemPlural: 'Months',
    categories: ['All', 'Spring', 'Summer', 'Autumn', 'Winter'],
  },
} as const;

export default function VocabularyTopic({ topic }: { topic: Topic }) {
  const config = topics[topic];
  const items: readonly TopicItem[] = topicItems[topic];
  const noun = config.itemLabel.toLowerCase();

  return (
    <VocabularyPractice {...config} slug={topic} theme={`eq-${topic}`}
      description={`Listen to the English name and pick the matching ${noun}.`}
      filterLabel={`${config.itemLabel} category`} playLabel={`Play ${config.itemPlural}`}
      quizPrompt={`Which ${noun} did you hear?`} choicePrompt={`Choose the ${noun}`}
      items={items} showExampleIcon={false}
      visibleItems={category => category === 'All' ? items :
        items.filter(item => item.category === (category === 'Weekdays' ? 'Weekday' : category))}
      label={(item, accent, part = 'name') => {
        const field = part === 'name' ? 'word' : 'phrase';
        return item[accent]?.[field] ?? item[field];
      }}
      clipSource={(item, accent, part) => process.env.NODE_ENV === 'development'
        ? `/learning/${topic}/audio/${accent}/${part === 'name' ? 'words' : 'phrases'}/${item.id}.mp3`
        : undefined}
      renderVisual={item => {
        const marker = item.number === undefined ? item.abbreviation : `#${String(item.number).padStart(2, '0')}`;
        return (
          <span className="eq-practice-swatch eq-practice-emoji-panel" aria-hidden="true"
            style={{ backgroundColor: item.pastel }}>
            {item.icon}
            {marker && <PracticeBadge className="eq-practice-panel-marker">{marker}</PracticeBadge>}
          </span>
        );
      }} />
  );
}
