import './agent-profile.css';
import { useRef, useState } from 'react';
import { copyText } from '../src/browserSharing';
import { portfolioMarkdown } from '../src/data/portfolioMarkdown';

export function AgentProfile() {
  const content = useRef<HTMLPreElement>(null);
  const [message, setMessage] = useState('');

  async function copyProfile() {
    const result = await copyText(portfolioMarkdown);
    if (!content.current) return;
    if (result === 'copied') {
      setMessage('Copied.');
      return;
    }
    const selection = window.getSelection();
    if (!selection) {
      setMessage('Select the text below and use Copy.');
      return;
    }
    selection.selectAllChildren(content.current);
    setMessage('Text selected. Use Copy.');
  }

  return (
    <main className="agent-profile">
      <header>
        <h1>portfolio.md</h1>
        <button type="button" onClick={() => void copyProfile()}>
          Copy Markdown
        </button>
      </header>
      <p role="status">{message}</p>
      <pre ref={content}>{portfolioMarkdown}</pre>
    </main>
  );
}
