import React, { Suspense } from 'react';
import { Canvas } from '@react-three/fiber';
import Monster from '../models/Monster';
import { projects } from '../constants/index';
import { arrow } from '../assets/icons';
import Loader from '../components/Loader';
import { LevelLayout, LevelHeading } from '../components/LevelLayout';

const NeonBackdrop = () => (
  <>
    <div className="absolute inset-0 neon-sky" />
    <div className="neon-sun" />
    <div className="neon-grid" />
    <div className="absolute inset-0">
      <Canvas
        orthographic
        camera={{ zoom: 50, position: [0, 0, 100], near: 0.1, far: 1000 }}
      >
        <Suspense fallback={<Loader />}>
          <directionalLight position={[-1, 5, 2]} intensity={1.5} />
          <ambientLight intensity={0.5} />
          <Monster />
        </Suspense>
      </Canvas>
    </div>
  </>
);

export const Projects = () => (
  <LevelLayout path="/projects" backdrop={<NeonBackdrop />}>
    <LevelHeading
      eyebrow="QUEST BOARD"
      title="Projects I've Built"
      subtitle="Pick a quest. Each one links to its source on GitHub."
    />

    <div className="max-w-7xl mx-auto grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-8 text-left">
      {projects.map((project, index) => (
        <a
          key={project.name}
          href={project.link}
          target="_blank"
          rel="noopener noreferrer"
          className="level-card level-card--interactive group p-5 sm:p-6 flex flex-col no-underline"
        >
          <div className="flex items-center justify-between mb-4">
            <div className="w-11 h-11 sm:w-12 sm:h-12 rounded-lg border border-white/20 bg-black/30 flex justify-center items-center">
              <img src={project.iconUrl} alt="" className="w-1/2 h-1/2 object-contain" />
            </div>
            <span className="font-pixel text-[9px] tracking-widest text-[var(--accent)]">
              QUEST {String(index + 1).padStart(2, '0')}
            </span>
          </div>
          <h2 className="text-lg sm:text-xl font-semibold text-white mb-2">{project.name}</h2>
          <p className="text-white/75 text-sm sm:text-base mb-5 flex-1">{project.description}</p>
          <span className="inline-flex items-center font-pixel text-[10px] tracking-widest text-[var(--accent)]">
            START QUEST
            <img
              src={arrow}
              alt=""
              className="ml-2 w-3 h-3 object-contain transition-transform duration-300 group-hover:translate-x-1"
            />
          </span>
        </a>
      ))}
    </div>
  </LevelLayout>
);

export default Projects;
