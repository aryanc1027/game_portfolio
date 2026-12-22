import React from 'react';
import { skills, experiences } from '../constants/index';
import {
  VerticalTimeline,
  VerticalTimelineElement,
} from 'react-vertical-timeline-component';
import 'react-vertical-timeline-component/style.min.css';
import { LevelLayout, LevelHeading } from '../components/LevelLayout';
import { SkyIslands } from '../scenes/SkyIslands';

const logosThatFillTheIcon = new Set(['CERN', 'Plaid']);

const SkyBackdrop = () => (
  <>
    <div className="absolute inset-0 sky-gradient" />
    <SkyIslands />
  </>
);

const CompanyIcon = ({ experience }) =>
  logosThatFillTheIcon.has(experience.company_name) ? (
    <div className="flex justify-center items-center w-full h-full overflow-hidden rounded-full">
      <img src={experience.icon} alt={experience.company_name} className="w-full h-full object-cover" />
    </div>
  ) : (
    <div className="flex justify-center items-center w-full h-full p-1.5">
      <img src={experience.icon} alt={experience.company_name} className="w-[72%] h-[72%] object-contain" />
    </div>
  );

export const Experience = () => (
  <LevelLayout path="/experience" backdrop={<SkyBackdrop />}>
    <LevelHeading
      eyebrow="INVENTORY"
      title="Skills & Experience"
      subtitle="Technologies, frameworks, and languages I've picked up along the way."
    />

    <div className="max-w-6xl mx-auto level-card p-4 sm:p-8">
      <div className="grid grid-cols-4 sm:grid-cols-6 lg:grid-cols-8 gap-2 sm:gap-3">
        {skills.map((skill) => (
          <div key={skill.name} className="inventory-slot group" title={skill.name}>
            <img
              src={skill.imageUrl}
              alt={skill.name}
              className="w-3/5 h-3/5 object-contain transition-transform duration-300 group-hover:scale-110"
            />
            <span className="inventory-slot__label">{skill.name}</span>
          </div>
        ))}
      </div>
    </div>

    <div className="max-w-7xl mx-auto mt-20 sm:mt-28">
      <LevelHeading
        as="h2"
        eyebrow="QUEST LOG"
        title="Work Experience"
        subtitle="Checkpoints I've cleared so far, newest first."
      />

      <VerticalTimeline lineColor="rgba(255, 255, 255, 0.35)">
        {experiences.map((experience) => (
          <VerticalTimelineElement
            key={experience.company_name}
            date={experience.date}
            dateClassName="text-white/80 font-pixel text-[10px] tracking-widest"
            iconStyle={{
              background: 'white',
              boxShadow: '0 0 0 4px var(--accent)',
            }}
            contentStyle={{
              background: 'rgba(15, 23, 42, 0.72)',
              backdropFilter: 'blur(10px)',
              borderRadius: '12px',
              border: '1px solid rgba(255, 255, 255, 0.15)',
              boxShadow: '0 8px 32px 0 rgba(0, 0, 0, 0.25)',
            }}
            contentArrowStyle={{ borderRight: '7px solid rgba(15, 23, 42, 0.72)' }}
            icon={<CompanyIcon experience={experience} />}
          >
            <div className="text-white text-left space-y-3">
              <h3 className="text-lg sm:text-xl font-semibold">{experience.title}</h3>
              <p className="font-medium text-[var(--accent)] text-sm sm:text-base">
                {experience.company_name}
              </p>
              {experience.points.length > 0 && (
                <ul className="space-y-2 sm:space-y-3 mt-4 list-none p-0">
                  {experience.points.map((point) => (
                    <li
                      key={point}
                      className="text-xs sm:text-sm text-white/75 pl-3 sm:pl-4 border-l border-white/25 leading-relaxed"
                    >
                      {point}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </VerticalTimelineElement>
        ))}
      </VerticalTimeline>
    </div>
  </LevelLayout>
);

export default Experience;
