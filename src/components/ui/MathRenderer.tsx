'use client';

import { useMemo } from 'react';
import katex from 'katex';
import 'katex/dist/katex.min.css';

interface MathRendererProps {
    content: string;
    className?: string;
}

// Clean up raw PDF text
function cleanPDFText(text: string): string {
    return text
        // Normalize unicode math italic letters to ASCII
        // Mathematical Italic Small (𝑎-𝑧 = U+1D44E to U+1D467)
        .replace(/[\u{1D44E}-\u{1D467}]/gu, (char) => {
            return String.fromCharCode(char.codePointAt(0)! - 0x1D44E + 97); // 'a' = 97
        })
        // Mathematical Italic Capital (𝐴-𝑍 = U+1D434 to U+1D44D)
        .replace(/[\u{1D434}-\u{1D44D}]/gu, (char) => {
            return String.fromCharCode(char.codePointAt(0)! - 0x1D434 + 65); // 'A' = 65
        })
        // Common math symbols to readable text
        .replace(/ℝ/g, 'R')
        .replace(/ℕ/g, 'N')
        .replace(/ℤ/g, 'Z')
        .replace(/ℚ/g, 'Q')
        .replace(/ℂ/g, 'C')
        .replace(/∈/g, ' ∈ ')
        .replace(/∀/g, ' ∀ ')
        .replace(/∃/g, ' ∃ ')
        .replace(/→/g, ' → ')
        .replace(/⇒/g, ' ⇒ ')
        .replace(/⇔/g, ' ⇔ ')
        .replace(/×/g, ' × ')
        .replace(/±/g, ' ± ')
        // Remove excessive whitespace
        .replace(/\s+/g, ' ')
        // Remove page numbers and headers that snuck through
        .replace(/^\d+\s*$/gm, '')
        // Fix common PDF extraction issues
        .replace(/[^\S\n]+/g, ' ')
        // Remove control characters
        .replace(/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/g, '')
        // Normalize quotes
        .replace(/['']/g, "'")
        .replace(/[""]/g, '"')
        // Trim each line
        .split('\n')
        .map(line => line.trim())
        .filter(line => line.length > 0)
        .join('\n');
}

// Render LaTeX math inline
function renderMath(latex: string, displayMode: boolean = false): string {
    try {
        return katex.renderToString(latex, {
            displayMode,
            throwOnError: false,
            output: 'html',
        });
    } catch {
        return latex; // Return raw text if KaTeX fails
    }
}

// Parse and render content with LaTeX
export function MathRenderer({ content, className = '' }: MathRendererProps) {
    const rendered = useMemo(() => {
        const cleaned = cleanPDFText(content);

        // Split by display math ($$...$$) first
        const displayParts = cleaned.split(/(\$\$[^$]+\$\$)/g);

        return displayParts.map((part, i) => {
            // Check for display math
            if (part.startsWith('$$') && part.endsWith('$$')) {
                const latex = part.slice(2, -2);
                return (
                    <div
                        key={i}
                        className="my-4 overflow-x-auto"
                        dangerouslySetInnerHTML={{ __html: renderMath(latex, true) }}
                    />
                );
            }

            // Check for inline math ($...$)
            const inlineParts = part.split(/(\$[^$]+\$)/g);
            return inlineParts.map((inlinePart, j) => {
                if (inlinePart.startsWith('$') && inlinePart.endsWith('$')) {
                    const latex = inlinePart.slice(1, -1);
                    return (
                        <span
                            key={`${i}-${j}`}
                            dangerouslySetInnerHTML={{ __html: renderMath(latex, false) }}
                        />
                    );
                }
                return <span key={`${i}-${j}`}>{inlinePart}</span>;
            });
        });
    }, [content]);

    return <div className={className}>{rendered}</div>;
}

// Enhanced content renderer with markdown + LaTeX support
interface ContentRendererProps {
    content: string;
    className?: string;
}

export function ContentRenderer({ content, className = '' }: ContentRendererProps) {
    const blocks = useMemo(() => {
        return content.split('\n').map((line, i) => {
            // Heading 2
            if (line.startsWith('## ')) {
                return (
                    <h2 key={i} className="text-xl font-bold mt-6 mb-3">
                        <MathRenderer content={line.slice(3)} />
                    </h2>
                );
            }
            // Heading 3
            if (line.startsWith('### ')) {
                return (
                    <h3 key={i} className="text-lg font-semibold mt-4 mb-2">
                        <MathRenderer content={line.slice(4)} />
                    </h3>
                );
            }
            // Bold text **text**
            if (line.includes('**')) {
                const parts = line.split(/(\*\*[^*]+\*\*)/g);
                return (
                    <p key={i} className="mb-2">
                        {parts.map((part, j) => {
                            if (part.startsWith('**') && part.endsWith('**')) {
                                return <strong key={j}>{part.slice(2, -2)}</strong>;
                            }
                            return <MathRenderer key={j} content={part} />;
                        })}
                    </p>
                );
            }
            // List items
            if (line.startsWith('- ')) {
                return (
                    <li key={i} className="ml-4 mb-1">
                        <MathRenderer content={line.slice(2)} />
                    </li>
                );
            }
            // Display math block (standalone $$)
            if (line.startsWith('$$') && line.endsWith('$$')) {
                const latex = line.slice(2, -2);
                return (
                    <div
                        key={i}
                        className="my-4 p-4 bg-gray-50 dark:bg-gray-800 rounded-lg overflow-x-auto"
                        dangerouslySetInnerHTML={{ __html: renderMath(latex, true) }}
                    />
                );
            }
            // Regular paragraph with inline math
            if (line.trim()) {
                return (
                    <p key={i} className="mb-2">
                        {line.split(/(\\$[^$]+\\$)/g).map((part, j) => {
                            if (part.startsWith('$') && part.endsWith('$')) {
                                const latex = part.slice(1, -1);
                                return (
                                    <span
                                        key={j}
                                        dangerouslySetInnerHTML={{ __html: renderMath(latex, false) }}
                                    />
                                );
                            }
                            return <span key={j}>{part}</span>;
                        })}
                    </p>
                );
            }
            return null;
        });
    }, [content]);

    return <div className={className}>{blocks}</div>;
}

export default ContentRenderer;
