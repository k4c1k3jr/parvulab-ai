"use client";

import React from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

interface MarkdownViewProps {
  content: string;
  primaryColor: string;
  borderColor: string;
  softBg?: string;
  mutedColor: string;
}

export default function MarkdownView({
  content,
  primaryColor,
  borderColor,
  softBg = "rgba(148, 163, 184, 0.12)",
  mutedColor
}: MarkdownViewProps) {
  return (
    <div className="whitespace-normal space-y-2.5 text-[13px] leading-relaxed break-words">
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        components={{
          h1: ({ children }) => (
            <h1 className="text-base font-bold mt-3 mb-1.5" style={{ color: primaryColor }}>
              {children}
            </h1>
          ),
          h2: ({ children }) => (
            <h2 className="text-sm font-bold mt-3 mb-1.5" style={{ color: primaryColor }}>
              {children}
            </h2>
          ),
          h3: ({ children }) => (
            <h3 className="text-[13px] font-bold mt-2.5 mb-1">
              {children}
            </h3>
          ),
          p: ({ children }) => <p className="leading-relaxed">{children}</p>,
          strong: ({ children }) => <strong className="font-bold">{children}</strong>,
          em: ({ children }) => <em className="italic">{children}</em>,
          ul: ({ children }) => <ul className="list-disc pl-5 space-y-1 my-1.5">{children}</ul>,
          ol: ({ children }) => <ol className="list-decimal pl-5 space-y-1 my-1.5">{children}</ol>,
          li: ({ children }) => <li className="leading-relaxed">{children}</li>,
          a: ({ href, children }) => (
            <a
              href={href}
              target="_blank"
              rel="noopener noreferrer"
              className="underline hover:opacity-80"
              style={{ color: primaryColor }}
            >
              {children}
            </a>
          ),
          blockquote: ({ children }) => (
            <blockquote
              className="pl-3 py-1 my-2 border-l-2 rounded-r-lg text-xs"
              style={{ borderColor: primaryColor, backgroundColor: softBg, color: mutedColor }}
            >
              {children}
            </blockquote>
          ),
          hr: () => <hr className="my-3 opacity-60" style={{ borderColor }} />,
          table: ({ children }) => (
            <div className="overflow-x-auto my-2.5 rounded-xl border" style={{ borderColor }}>
              <table className="w-full border-collapse text-xs">{children}</table>
            </div>
          ),
          thead: ({ children }) => (
            <thead style={{ backgroundColor: softBg }}>{children}</thead>
          ),
          th: ({ children }) => (
            <th
              className="text-left font-semibold px-3 py-2 border-b"
              style={{ borderColor, color: primaryColor }}
            >
              {children}
            </th>
          ),
          td: ({ children }) => (
            <td className="px-3 py-2 border-b align-top" style={{ borderColor }}>
              {children}
            </td>
          ),
          code: ({ children }) => (
            <code
              className="px-1.5 py-0.5 rounded-md text-[12px] font-mono"
              style={{ backgroundColor: softBg }}
            >
              {children}
            </code>
          ),
          pre: ({ children }) => (
            <pre
              className="p-3 rounded-xl overflow-x-auto text-xs font-mono my-2 border"
              style={{ backgroundColor: softBg, borderColor }}
            >
              {children}
            </pre>
          )
        }}
      >
        {content}
      </ReactMarkdown>
    </div>
  );
}