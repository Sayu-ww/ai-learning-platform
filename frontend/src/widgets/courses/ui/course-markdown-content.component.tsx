import ReactMarkdown, { defaultUrlTransform } from 'react-markdown';
import { CourseMarkdownImage } from './course-markdown-image.component';

interface Props {
  content: string;
}

export function CourseMarkdownContent({ content }: Props) {
  return (
    <div className="space-y-3 text-sm leading-6">
      <ReactMarkdown
        urlTransform={(url) =>
          /^learning-file:[\da-f-]{36}$/i.test(url) ? url : defaultUrlTransform(url)
        }
        components={{
          h1: ({ children }) => <h1 className="text-2xl font-semibold">{children}</h1>,
          h2: ({ children }) => <h2 className="text-xl font-semibold">{children}</h2>,
          h3: ({ children }) => <h3 className="text-lg font-semibold">{children}</h3>,
          a: ({ children, href }) => (
            <a className="text-primary underline" href={href}>
              {children}
            </a>
          ),
          img: ({ src, alt }) => <CourseMarkdownImage src={src} alt={alt} />,
          code: ({ children }) => <code className="bg-muted rounded px-1 py-0.5">{children}</code>,
        }}
      >
        {content}
      </ReactMarkdown>
    </div>
  );
}
