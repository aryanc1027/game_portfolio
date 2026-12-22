import React from 'react';
import { LevelLayout, LevelHeading } from '../components/LevelLayout';
import { SakuraPetals } from '../scenes/SakuraPetals';

const chapters = [
            {
              title: "Speedi Delivery",
              content: "As Chief Technology Officer, I've spearheaded numerous technological initiatives that have transformed our delivery operations. Through innovative solutions and strategic implementation, we've achieved remarkable growth, successfully completing over 10,000 deliveries in our first six months. This milestone not only demonstrates our operational efficiency but also highlights our commitment to providing reliable and swift delivery services to our community."
            },
            {
              title: "TechX",
              content: "In my role as Engineering Manager, I've taken on the responsibility of nurturing and developing the next generation of tech talent. I work closely with members to guide them through the complexities of full-stack development, ensuring they have the skills and confidence needed for successful demo day presentations. My approach combines hands-on technical mentorship with strategic project management, helping teams navigate challenges and deliver impressive results. Previously as Rush Chair, I played a crucial role in identifying and recruiting exceptional talent, contributing to the organization's growth and diversity."
            },
            {
              title: "The Art of Coffee",
              content: "My journey as a barista was more than just making coffee – it was an exploration into the artistry of beverage crafting. Each drink was a canvas where I could experiment with different flavors, textures, and presentations. From perfecting the delicate balance of a hand-crafted latte to creating custom drink combinations that delighted customers, I discovered that making coffee was as much about creativity as it was about precision. Training others became an opportunity to share this passion, showing them how small adjustments in technique could transform an ordinary drink into something extraordinary. This experience taught me that even in seemingly routine tasks, there's always room for innovation and personal expression."
            },
            {
              title: "Beyond School & Work",
              content: "Outside the world of technology, I find balance and creativity in swimming and cooking. The pool provides a space for reflection and physical challenge, while the kitchen has become my laboratory for creativity. In cooking, I've discovered parallels with programming – both require precision, creativity, and the ability to combine different elements into a harmonious whole. Whether I'm experimenting with new spice combinations or perfecting traditional recipes, I approach cooking with the same attention to detail and passion for innovation that I bring to my technical work."
            }
          ];

const SakuraBackdrop = () => (
  <>
    <div className="absolute inset-0 sakura-sky" />
    <div className="absolute inset-x-0 bottom-0 h-[35vh] sakura-hills" />
    <SakuraPetals />
  </>
);

export const About = () => (
  <LevelLayout path="/about" backdrop={<SakuraBackdrop />}>
    <LevelHeading
      eyebrow="PLAYER PROFILE"
      title="Hey there! I'm Aryan Choudhary"
      subtitle="Computer Science and Applied Mathematics double major at UNC Chapel Hill"
    />

    <div className="max-w-4xl mx-auto space-y-6 sm:space-y-10 text-left">
      {chapters.map((chapter, index) => (
        <article key={chapter.title} className="level-card p-6 sm:p-8">
          <p className="font-pixel text-[10px] tracking-widest text-[var(--accent)] mb-3">
            CHAPTER {String(index + 1).padStart(2, '0')}
          </p>
          <h2 className="text-2xl sm:text-3xl font-bold text-white mb-3 sm:mb-4">
            {chapter.title}
          </h2>
          <p className="text-white/80 text-base sm:text-lg leading-relaxed">{chapter.content}</p>
        </article>
      ))}
    </div>
  </LevelLayout>
);

export default About;
