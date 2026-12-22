import React from 'react';
import { experiences } from '../constants/index';
import { SectionLayout, SectionHeading } from '../components/SectionLayout';

const logosThatFillTheIcon = new Set(['CERN', 'Plaid']);

const CompanyIcon = ({ experience }) => (
  <img
    src={experience.icon}
    alt=""
    className={
      logosThatFillTheIcon.has(experience.company_name)
        ? 'w-full h-full object-cover rounded-full'
        : 'w-[70%] h-[70%] object-contain'
    }
  />
);

export const About = () => (
  <SectionLayout path="/about">
    <SectionHeading
      title="Hey there! I'm Aryan Choudhary"
      subtitle="Computer Science and Applied Mathematics double major at UNC Chapel Hill. Here's where I've worked, newest first."
    />

    <ol className="trail">
      {experiences.map((experience) => (
        <li key={experience.company_name} className="trail__stop">
          <p className="trail__date">{experience.date}</p>
          <div className="trail__marker">
            <CompanyIcon experience={experience} />
          </div>
          <article className="trail__card section-card">
            <h2 className="text-lg sm:text-xl font-semibold">{experience.title}</h2>
            <p className="mt-1 font-medium text-[var(--torii-text)] text-sm sm:text-base">
              {experience.company_name}
            </p>
            {experience.points.length > 0 && (
              <ul className="trail__points">
                {experience.points.map((point) => (
                  <li key={point}>{point}</li>
                ))}
              </ul>
            )}
          </article>
        </li>
      ))}
    </ol>
  </SectionLayout>
);

export default About;
