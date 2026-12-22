import React from 'react';
import {
  VerticalTimeline,
  VerticalTimelineElement,
} from 'react-vertical-timeline-component';
import 'react-vertical-timeline-component/style.min.css';
import { experiences } from '../constants/index';
import { SectionLayout, SectionHeading } from '../components/SectionLayout';

const logosThatFillTheIcon = new Set(['CERN', 'Plaid']);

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

export const About = () => (
  <SectionLayout path="/about">
    <SectionHeading
      title="Hey there! I'm Aryan Choudhary"
      subtitle="Computer Science and Applied Mathematics double major at UNC Chapel Hill. Here's where I've worked, newest first."
    />

    <div className="max-w-7xl mx-auto">
      <VerticalTimeline lineColor="rgba(217, 212, 230, 0.3)">
        {experiences.map((experience) => (
          <VerticalTimelineElement
            key={experience.company_name}
            date={experience.date}
            dateClassName="timeline-date"
            iconStyle={{
              background: 'white',
              boxShadow: '0 0 0 3px var(--torii)',
            }}
            contentStyle={{
              background: 'rgba(26, 31, 53, 0.9)',
              borderRadius: '10px',
              border: '1px solid rgba(217, 212, 230, 0.14)',
              boxShadow: 'none',
            }}
            contentArrowStyle={{ borderRight: '7px solid rgba(26, 31, 53, 0.9)' }}
            icon={<CompanyIcon experience={experience} />}
          >
            <div className="text-white text-left space-y-3">
              <h3 className="text-lg sm:text-xl font-semibold">{experience.title}</h3>
              <p className="font-medium text-[var(--torii-text)] text-sm sm:text-base">
                {experience.company_name}
              </p>
              {experience.points.length > 0 && (
                <ul className="space-y-2 sm:space-y-3 mt-4 list-none p-0">
                  {experience.points.map((point) => (
                    <li
                      key={point}
                      className="text-xs sm:text-sm text-[var(--stone)] pl-3 sm:pl-4 border-l border-[var(--torii)]/40 leading-relaxed"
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
  </SectionLayout>
);

export default About;
