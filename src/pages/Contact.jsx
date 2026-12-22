import React, { Suspense } from 'react';
import { Canvas } from '@react-three/fiber';
import Bird from '../models/Bird';
import Loader from '../components/Loader';
import { LevelLayout, LevelHeading } from '../components/LevelLayout';

const contactLinks = [
  {
    label: 'Email',
    links: [
      { href: 'mailto:aryanc@unc.edu', text: 'aryanc@unc.edu' },
      { href: 'mailto:aryanc1027@gmail.com', text: 'aryanc1027@gmail.com' },
    ],
  },
  {
    label: 'LinkedIn',
    links: [{ href: 'https://www.linkedin.com/in/aryanc1027/', text: 'Connect with me →', external: true }],
  },
  {
    label: 'GitHub',
    links: [{ href: 'https://github.com/aryanc1027', text: 'View my projects →', external: true }],
  },
  {
    label: 'Quick Message',
    links: [{ href: 'mailto:aryanc1027@gmail.com', text: 'Send a hello! ✨ →' }],
  },
];

const StarlightBackdrop = () => (
  <>
    <div className="absolute inset-0 night-sky" />
    <div className="absolute inset-0 night-stars" />
    <div className="absolute inset-0 night-stars night-stars--far" />
    <div className="absolute inset-x-0 bottom-0 h-[28vh] night-summit" />
    <div className="absolute inset-0">
      <Canvas
        orthographic
        camera={{
          zoom: window.innerWidth < 768 ? 30 : 50,
          position: [0, 0, 100],
          near: 0.1,
          far: 1000,
        }}
      >
        <Suspense fallback={<Loader />}>
          <directionalLight position={[-1, 5, 2]} intensity={1.5} />
          <ambientLight intensity={0.5} />
          <Bird />
        </Suspense>
      </Canvas>
    </div>
  </>
);

const Contact = () => (
  <LevelLayout path="/contact" backdrop={<StarlightBackdrop />}>
    <LevelHeading
      eyebrow="SAVE POINT"
      title="Let's Connect!"
      subtitle="You made it to the summit. Leave a message and I'll get back to you."
    />

    <div className="max-w-4xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6 text-left">
      {contactLinks.map((card) => (
        <div key={card.label} className="level-card level-card--interactive p-6 sm:p-8">
          <h2 className="text-2xl md:text-3xl font-semibold mb-4">{card.label}</h2>
          <div className="space-y-2">
            {card.links.map((link) => (
              <a
                key={link.href + link.text}
                href={link.href}
                {...(link.external && { target: '_blank', rel: 'noopener noreferrer' })}
                className="block text-lg md:text-xl hover:text-[var(--accent)] transition-colors break-all"
              >
                {link.text}
              </a>
            ))}
          </div>
        </div>
      ))}
    </div>
  </LevelLayout>
);

export default Contact;
