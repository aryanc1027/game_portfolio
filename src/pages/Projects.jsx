import React from 'react';
import { projects } from '../constants/index';
import { arrow } from '../assets/icons';
import { WireTerrain } from '../scenes/WireTerrain';
import { SectionLayout, SectionHeading } from '../components/SectionLayout';

export const Projects = () => (
  <SectionLayout path="/projects" backdrop={<WireTerrain />}>
    <SectionHeading
      eyebrow="Projects"
      title="Things I've Built"
      subtitle="A few projects I've worked on. Each one links to its source on GitHub."
    />

    <div className="max-w-7xl mx-auto grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-8 text-left">
      {projects.map((project) => (
        <a
          key={project.name}
          href={project.link}
          target="_blank"
          rel="noopener noreferrer"
          className="section-card section-card--interactive group p-5 sm:p-6 flex flex-col no-underline"
        >
          <div className="mb-4">
            <div className="w-11 h-11 sm:w-12 sm:h-12 rounded-lg border border-white/20 bg-black/30 flex justify-center items-center">
              <img src={project.iconUrl} alt="" className="w-1/2 h-1/2 object-contain" />
            </div>
          </div>
          <h2 className="text-lg sm:text-xl font-semibold text-white mb-2">{project.name}</h2>
          <p className="text-white/75 text-sm sm:text-base mb-5 flex-1">{project.description}</p>
          <span className="inline-flex items-center text-sm font-semibold text-[var(--accent)]">
            View on GitHub
            <img
              src={arrow}
              alt=""
              className="ml-2 w-3 h-3 object-contain transition-transform duration-300 group-hover:translate-x-1"
            />
          </span>
        </a>
      ))}
    </div>
  </SectionLayout>
);

export default Projects;
