import React, { useState, useEffect, forwardRef } from 'react';
import 'highlight.js/styles/atom-one-dark.css';
import 'katex/dist/katex.min.css';

import { removeFrontmatter } from '../utils/frontmatterUtils';
import type { ScrollbarColors } from '../utils/appThemes';

// Dynamic imports for heavy dependencies
let marked: any = null;
let DOMPurify: any = null;
let hljs: any = null;

// Cache for loaded modules
const moduleCache = {
  marked: null as any,
  dompurify: null as any,
  hljs: null as any,
  markedKatex: null as any
};

// Dynamic loader for markdown processing dependencies
const loadMarkdownDependencies = async () => {
  if (moduleCache.marked && moduleCache.dompurify && moduleCache.hljs && moduleCache.markedKatex) {
    return {
      marked: moduleCache.marked,
      DOMPurify: moduleCache.dompurify,
      hljs: moduleCache.hljs,
      markedKatex: moduleCache.markedKatex
    };
  }

  try {
    // Load all dependencies and supported languages in parallel.
    const [
      markedModule,
      purifyModule,
      hljsModule,
      jsLang,
      sqlLang,
      pythonLang,
      phpLang,
      xmlLang,
      markedKatexModule
    ] = await Promise.all([
      import('marked'),
      import('dompurify'),
      import('highlight.js'),
      import('highlight.js/lib/languages/javascript'),
      import('highlight.js/lib/languages/sql'),
      import('highlight.js/lib/languages/python'),
      import('highlight.js/lib/languages/php'),
      import('highlight.js/lib/languages/xml'),
      import('marked-katex-extension')
    ]);

    // Cache the modules
    // Use an isolated Marked instance: the KaTeX extension and custom renderer
    // must not leak into the shared marked singleton used by exportUtils
    // (the DOCX lexer does not understand KaTeX tokens).
    moduleCache.marked = new markedModule.Marked();
    moduleCache.dompurify = purifyModule.default;
    moduleCache.hljs = hljsModule.default;
    moduleCache.markedKatex = markedKatexModule.default;

    // Register languages
    moduleCache.hljs.registerLanguage('javascript', jsLang.default);
    moduleCache.hljs.registerLanguage('sql', sqlLang.default);
    moduleCache.hljs.registerLanguage('python', pythonLang.default);
    moduleCache.hljs.registerLanguage('php', phpLang.default);
    moduleCache.hljs.registerLanguage('xml', xmlLang.default);

    return {
      marked: moduleCache.marked,
      DOMPurify: moduleCache.dompurify,
      hljs: moduleCache.hljs,
      markedKatex: moduleCache.markedKatex
    };
  } catch (error) {
    console.error('Failed to load markdown dependencies:', error);
    throw error;
  }
};

interface PreviewProps {
  markdown: string;
  themeStyles: string;
  scrollbarColors: ScrollbarColors;
  onScroll: (event: React.UIEvent<HTMLDivElement>) => void;
  /** Zoom in % (status bar slider); uses CSS zoom so rem-based theme sizes scale too */
  zoom?: number;
}

// Add scrollbar styling to match the current app theme
const getScrollbarStyles = (colors: ScrollbarColors) => {
  return `
  .preview-scrollbar,
  div.preview-scrollbar {
    overflow: auto !important;
    overflow-x: auto !important;
    overflow-y: auto !important;
    scrollbar-width: auto !important;
    scrollbar-color: ${colors.thumb} ${colors.track} !important;
  }

  .preview-scrollbar::-webkit-scrollbar,
  div.preview-scrollbar::-webkit-scrollbar {
    width: 14px !important;
    height: 14px !important;
    display: block !important;
  }

  .preview-scrollbar::-webkit-scrollbar-track,
  div.preview-scrollbar::-webkit-scrollbar-track {
    background: ${colors.track} !important;
    border-radius: 7px !important;
  }

  .preview-scrollbar::-webkit-scrollbar-thumb,
  div.preview-scrollbar::-webkit-scrollbar-thumb {
    background: ${colors.thumb} !important;
    border-radius: 7px !important;
    border: 2px solid ${colors.track} !important;
  }

  .preview-scrollbar::-webkit-scrollbar-thumb:hover,
  div.preview-scrollbar::-webkit-scrollbar-thumb:hover {
    background: ${colors.thumbHover} !important;
  }

  .preview-scrollbar::-webkit-scrollbar-corner,
  div.preview-scrollbar::-webkit-scrollbar-corner {
    background: ${colors.track} !important;
  }
`};


// Configuration for DOMPurify to allow specific tags and attributes
// needed for markdown rendering and syntax highlighting.
const ALLOWED_TAGS = [
  'p', 'b', 'i', 'em', 'strong', 'a', 'ul', 'ol', 'li', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6',
  'blockquote', 'pre', 'code', 'table', 'thead', 'tbody', 'tr', 'th', 'td',
  'hr', 'br', 'span', 'img', 'del', 's', 'strike', 'input',
  // KaTeX HTML output (formulas): spans plus inline SVG for radicals/stretchy symbols
  'svg', 'path'
];
const ALLOWED_ATTR = [
  'style', 'class', 'href', 'src', 'alt', 'title', 'width', 'height',
  'start', 'type', 'align', 'colspan', 'rowspan', 'checked', 'disabled',
  // KaTeX
  'aria-hidden', 'xmlns', 'viewBox', 'preserveAspectRatio', 'd'
];


export const Preview = forwardRef<HTMLDivElement, PreviewProps>(({ markdown, themeStyles, scrollbarColors, onScroll, zoom = 100 }, ref) => {
  const [sanitizedHtml, setSanitizedHtml] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [dependencies, setDependencies] = useState<{
    marked: any;
    DOMPurify: any;
    hljs: any;
    markedKatex: any;
  } | null>(null);

  // Load dependencies on first mount
  useEffect(() => {
    let isMounted = true;

    const initializeDependencies = async () => {
      try {
        const deps = await loadMarkdownDependencies();

        if (!isMounted) return;

        // Configure marked with a custom code renderer to manually control highlighting
        const renderer = {
          code: ({ text, lang }: { text: string; lang?: string }) => {
            const language = deps.hljs.getLanguage(lang || '') ? lang || 'plaintext' : 'plaintext';
            const highlightedCode = deps.hljs.highlight(text, { language }).value;

            // Manually construct the final HTML with the correct classes needed by highlight.js themes.
            return `<pre><code class="hljs language-${language}">${highlightedCode}</code></pre>`;
          }
        };

        // Use the custom renderer
        deps.marked.use({ renderer, gfm: true, breaks: true });

        // Enable math formulas: $inline$ and $$block$$ rendered via KaTeX.
        // output: 'html' keeps the sanitizer allowlist small (no MathML tags).
        deps.marked.use(deps.markedKatex({ throwOnError: false, output: 'html', nonStandard: true }));

        setDependencies(deps);
        setIsLoading(false);
      } catch (error) {
        console.error('Failed to initialize Preview dependencies:', error);
        setIsLoading(false);
      }
    };

    initializeDependencies();

    return () => {
      isMounted = false;
    };
  }, []);

  // This effect parses the markdown whenever it changes.
  useEffect(() => {
    if (!dependencies || isLoading) {
      return;
    }

    // An async function to handle parsing and sanitizing.
    const parseAndSanitize = async () => {
      try {
        // Remove frontmatter before parsing (frontmatter should not appear in preview)
        const markdownWithoutFrontmatter = removeFrontmatter(markdown);

        // marked.parse is asynchronous and returns a Promise.
        const rawHtml = await dependencies.marked.parse(markdownWithoutFrontmatter);

        // DOMPurify sanitizes the HTML to prevent XSS vulnerabilities.
        // We configure it to allow the tags and attributes necessary for our markdown features.
        const sanitized = dependencies.DOMPurify.sanitize(rawHtml, {
          ALLOWED_TAGS: ALLOWED_TAGS,
          ALLOWED_ATTR: ALLOWED_ATTR,
        });
        setSanitizedHtml(sanitized);
      } catch (error) {
        console.error("Error parsing markdown:", error);
        setSanitizedHtml('<p style="color: #f87171;">Error parsing markdown.</p>');
      }
    };

    parseAndSanitize();
    // This effect only depends on the `markdown` prop and dependencies.
  }, [markdown, dependencies, isLoading]);



  if (isLoading) {
    return (
      <div className="rounded-t-lg h-full overflow-hidden">
        <div
          ref={ref}
          className="preview-scrollbar h-full overflow-y-auto p-6 prose-styles transition-colors duration-300 flex items-center justify-center"
        >
          <div className="text-slate-500">Loading preview...</div>
        </div>
      </div>
    );
  }

  return (
    <div className="rounded-t-lg h-full overflow-hidden">
      <div
        ref={ref}
        onScroll={onScroll}
        className="preview-scrollbar h-full overflow-y-auto p-6 prose-styles transition-colors duration-300"
      >
        <style>{themeStyles}</style>
        <style>{getScrollbarStyles(scrollbarColors)}</style>
        <div
          style={zoom !== 100 ? ({ zoom: zoom / 100 } as React.CSSProperties) : undefined}
          dangerouslySetInnerHTML={{ __html: sanitizedHtml }}
        />
      </div>
    </div>
  );
});
