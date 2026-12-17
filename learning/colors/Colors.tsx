'use client';

import { categories, clipSource, colors, colorsIn, label, type Color } from './content';
import { VocabularyPractice } from '../shared/VocabularyPractice';
import './colors.css';

function PaletteIcon() {
  return <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"
    strokeLinecap="round" strokeLinejoin="round">
    <path d="M4 20a3 3 0 0 1-2-3V6a3 3 0 0 1 6 0v11a3 3 0 0 1-4 3zm4-9 5-6a3 3 0 0 1 5 4l-7 9m2-3h5a3 3 0 0 1 0 6H5M5 17h.01" />
  </svg>;
}

function Swatch({ color }: { color: Color }) {
  return <span aria-hidden="true" className="eq-practice-swatch"
    style={{ backgroundImage: `linear-gradient(145deg, ${color.shades[0]}, ${color.shades[1]})` }} />;
}

export default function Colors() {
  return (
    <VocabularyPractice slug="colors" theme="eq-colors" title="English Colors" icon={<PaletteIcon />}
      mark="🎨" description="Listen to the color name and pick the matching shade!" kicker="Let's learn together"
      sectionTitle="The Colors" itemLabel="Color" itemPlural="Colors" filterLabel="Color category"
      playLabel="Play Colors" quizPrompt="Which color did you hear?" choicePrompt="Choose the color"
      items={colors} categories={categories} visibleItems={colorsIn} label={label} clipSource={clipSource}
      renderVisual={color => <Swatch color={color} />} />
  );
}
