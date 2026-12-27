import React from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { clean } from '../store';

export default function ArticleBody({ content = '', format }) {
  if (format !== 'markdown')
    return <div className="prose" dangerouslySetInnerHTML={{ __html: clean(content) }} />;
  return (
    <div className="prose markdown">
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        skipHtml
        components={{
          table: ({ children }) => (
            <div className="tableScroll">
              <table>{children}</table>
            </div>
          ),
          img: ({ src, alt }) => (
            <img loading="lazy" referrerPolicy="no-referrer" src={src} alt={alt || ''} />
          ),
        }}
      >
        {content}
      </ReactMarkdown>
    </div>
  );
}
