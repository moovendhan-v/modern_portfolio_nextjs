'use client';

import { useEffect, useRef, useState } from 'react';
import { FiCheck, FiCopy, FiMail } from 'react-icons/fi';

export default function CopyEmail({ email }: { email: string }) {
  const [feedback, setFeedback] = useState('');
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);

  async function copy() {
    try {
      await navigator.clipboard.writeText(email);
      setFeedback('Copied');
    } catch {
      setFeedback('Select the address to copy it');
    }
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setFeedback(''), 2800);
  }

  return (
    <div className="email glass">
      <a href={`mailto:${email}`}><FiMail />{email}</a>
      <button aria-label="Copy email" onClick={copy}>{feedback === 'Copied' ? <FiCheck /> : <FiCopy />}</button>
      <span role="status">{feedback}</span>
    </div>
  );
}
