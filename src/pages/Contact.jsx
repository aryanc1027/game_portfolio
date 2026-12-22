import React from 'react';
import { SectionLayout, SectionHeading } from '../components/SectionLayout';

const contactRows = [
  { label: 'Email', href: 'mailto:aryanc1027@gmail.com', text: 'aryanc1027@gmail.com' },
  { label: 'School email', href: 'mailto:aryanc@unc.edu', text: 'aryanc@unc.edu' },
  { label: 'LinkedIn', href: 'https://www.linkedin.com/in/aryanc1027/', text: 'linkedin.com/in/aryanc1027', external: true },
  { label: 'GitHub', href: 'https://github.com/aryanc1027', text: 'github.com/aryanc1027', external: true },
];

const Contact = () => (
  <SectionLayout path="/contact">
    <SectionHeading
      title="Get in Touch"
      subtitle="I work on Intelligent Tooling at Plaid. Email is the fastest way to reach me."
    />

    <div className="section-card max-w-2xl mx-auto px-6 sm:px-8 py-2 text-left" data-perch>
      {contactRows.map((row) => (
        <div key={row.label} className="contact-row">
          <span className="text-[var(--stone)] text-base">{row.label}</span>
          <a
            href={row.href}
            {...(row.external && { target: '_blank', rel: 'noopener noreferrer' })}
            className="text-base sm:text-xl font-medium"
          >
            {row.text}
          </a>
        </div>
      ))}
    </div>
  </SectionLayout>
);

export default Contact;
