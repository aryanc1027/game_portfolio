import React, { useEffect, useState } from 'react';
import { SectionLayout, SectionHeading } from '../components/SectionLayout';
import { ToriiMark } from '../components/ToriiMark';

const EMAIL = 'aryanc1027@gmail.com';
const COPIED_MESSAGE_MS = 1800;

const addressLines = [
  { label: 'School email', href: 'mailto:aryanc@unc.edu', text: 'aryanc@unc.edu' },
  { label: 'LinkedIn', href: 'https://www.linkedin.com/in/aryanc1027/', text: 'in/aryanc1027', external: true },
  { label: 'GitHub', href: 'https://github.com/aryanc1027', text: 'aryanc1027', external: true },
];

const CopyEmailButton = () => {
  const [status, setStatus] = useState('Copy');

  useEffect(() => {
    if (status === 'Copy') return;
    const timer = setTimeout(() => setStatus('Copy'), COPIED_MESSAGE_MS);
    return () => clearTimeout(timer);
  }, [status]);

  const copyEmail = () =>
    navigator.clipboard
      .writeText(EMAIL)
      .then(() => setStatus('Copied'))
      .catch(() => setStatus('Copy failed'));

  return (
    <button type="button" className="postcard__copy" onClick={copyEmail} aria-live="polite">
      {status}
    </button>
  );
};

const Contact = () => (
  <SectionLayout path="/contact">
    <SectionHeading title="Get in Touch" />

    <article className="postcard">
      <div className="postcard__note">
        <p>
          Thanks for walking around camp. I'm a software engineer at Plaid on the Intelligent
          Tooling team.
        </p>
        <p>
          I'm always happy to talk about developer tools, 3D on the web, or whatever you're
          building. Email is the fastest way to reach me.
        </p>
        <p className="postcard__signature">Aryan</p>
      </div>

      <div className="postcard__address">
        <div className="postcard__stamp" aria-hidden="true">
          <ToriiMark />
        </div>

        <div className="postcard__line">
          <span className="postcard__label">Email</span>
          <span className="postcard__value">
            <a href={`mailto:${EMAIL}`}>{EMAIL}</a>
            <CopyEmailButton />
          </span>
        </div>

        {addressLines.map((line) => (
          <div key={line.label} className="postcard__line">
            <span className="postcard__label">{line.label}</span>
            <a
              href={line.href}
              className="postcard__value"
              {...(line.external && { target: '_blank', rel: 'noopener noreferrer' })}
            >
              {line.text}
            </a>
          </div>
        ))}
      </div>
    </article>
  </SectionLayout>
);

export default Contact;
