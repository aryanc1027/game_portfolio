import React from 'react';
import { skills } from '../constants/index';
import { SectionLayout, SectionHeading } from '../components/SectionLayout';

export const Technologies = () => (
  <SectionLayout path="/technologies">
    <SectionHeading
      title="What I Work With"
      subtitle="Languages, frameworks, and tools I've used across projects and jobs."
    />

    <div className="max-w-6xl mx-auto section-card p-4 sm:p-8">
      <div className="grid grid-cols-4 sm:grid-cols-6 lg:grid-cols-8 gap-2 sm:gap-3">
        {skills.map((skill) => (
          <div key={skill.name} className="skill-tile" title={skill.name}>
            <img
              src={skill.imageUrl}
              alt={skill.name}
              className="w-3/5 h-3/5 object-contain"
            />
            <span className="skill-tile__label" aria-hidden="true">{skill.name}</span>
          </div>
        ))}
      </div>
    </div>
  </SectionLayout>
);

export default Technologies;
