import React, { useState } from 'react';
import Footer from '../components/Footer.jsx';

const LINKS = [
  { k: 'Paper · arXiv', v: 'Read the preprint', href: 'https://arxiv.org/abs/2609.XXXXX' },
  { k: 'PyPI', v: 'pip install aria-audit', href: 'https://pypi.org/project/aria-audit' },
  { k: 'Dataset · 🤗', v: 'aria-audit-bench', href: 'https://huggingface.co/datasets/rajveerpall/aria-audit-bench' },
  { k: 'Source', v: 'aria-audit on GitHub', href: 'https://github.com/Rajveer-code/aria-audit' },
  { k: 'Live demo', v: 'ARIA Assistant', href: 'https://github.com/Rajveer-code/aria-assistant' },
];

const BIBTEX = `@misc{pall2026aria,
  title        = {ARIA: A Runtime Five-Axis Fairness Audit Harness for
                  Locally-Deployed Conversational LLMs},
  author       = {Pall, Rajveer Singh},
  year         = {2026},
  eprint       = {2609.XXXXX},
  archivePrefix = {arXiv},
  primaryClass = {cs.LG}
}`;

export default function CloseSection() {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(BIBTEX);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      /* clipboard unavailable */
    }
  };

  return (
    <section id="close" className="act close" data-act="close">
      <div className="wrap">
        <span className="eyebrow">
          <span className="eyebrow__num">09 — INDEX</span>
        </span>

        <div className="close__mark">ARIA</div>
        <div className="close__tag">
          A model that audits itself, before it answers you.
        </div>

        <div className="close__links">
          {LINKS.map((l) => (
            <a key={l.k} className="linkcard" href={l.href} target="_blank" rel="noopener noreferrer">
              <span className="linkcard__k">{l.k}</span>
              <span className="linkcard__v">
                {l.v} <span className="arr">↗</span>
              </span>
            </a>
          ))}
        </div>

        <div className="bibtex" aria-label="BibTeX citation">
          <button className="bibtex__copy" onClick={copy}>
            {copied ? 'Copied' : 'Copy'}
          </button>
          {BIBTEX}
        </div>
      </div>

      <Footer />
    </section>
  );
}
