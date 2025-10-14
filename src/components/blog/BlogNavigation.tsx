"use client";

import { useState, useEffect, useRef } from "react";
import { Column, Row, Text, Button } from "@once-ui-system/core";
import Link from "next/link";

interface BlogTOCProps {
  content: string;
}

export function BlogTableOfContents({ content }: BlogTOCProps) {
  const [headings, setHeadings] = useState<Array<{ id: string; text: string; level: number }>>([]);
  const [activeId, setActiveId] = useState<string>("");
  const [scrollProgress, setScrollProgress] = useState(0);
  const tocRef = useRef<HTMLDivElement>(null);
  
  useEffect(() => {
    // Extract headings from the MDX content
    const headingRegex = /^(#{2,4})\s+(.+)$/gm;
    const matches = [];
    let match;
    
    while ((match = headingRegex.exec(content)) !== null) {
      const level = match[1].length;
      const text = match[2].trim();
      const id = text
        .toLowerCase()
        .replace(/[^a-z0-9\s]/g, '')
        .replace(/\s+/g, '-');
      
      matches.push({ id, text, level });
    }
    
    setHeadings(matches);
  }, [content]);

  useEffect(() => {
    const handleScroll = () => {
      // Calculate scroll progress
      const winScroll = document.body.scrollTop || document.documentElement.scrollTop;
      const height = document.documentElement.scrollHeight - document.documentElement.clientHeight;
      const scrolled = (winScroll / height) * 100;
      setScrollProgress(scrolled);

      // Find active heading
      const headingElements = headings.map(heading => 
        document.getElementById(heading.id)
      ).filter(Boolean);

      let activeHeading = "";
      for (let i = headingElements.length - 1; i >= 0; i--) {
        const element = headingElements[i];
        if (element && element.getBoundingClientRect().top <= 100) {
          activeHeading = element.id;
          break;
        }
      }
      setActiveId(activeHeading);
    };

    window.addEventListener('scroll', handleScroll);
    handleScroll(); // Initial call
    
    return () => window.removeEventListener('scroll', handleScroll);
  }, [headings]);

  const handleHeadingClick = (id: string, e: React.MouseEvent) => {
    e.preventDefault();
    const element = document.getElementById(id);
    if (element) {
      const yOffset = -80; // Offset for fixed header
      const y = element.getBoundingClientRect().top + window.pageYOffset + yOffset;
      window.scrollTo({ top: y, behavior: 'smooth' });
    }
  };

  if (headings.length === 0) return null;

  return (
    <Column 
      ref={tocRef}
      padding="20" 
      radius="m" 
      border="neutral-alpha-weak" 
      background="neutral-alpha-weak" 
      gap="16"
      marginBottom="32"
      position="relative"
    >
      {/* Scroll Progress Bar */}
      <div style={{
        position: 'absolute',
        top: 0,
        left: 0,
        height: '3px',
        backgroundColor: 'var(--neutral-alpha-strong)',
        borderRadius: '2px',
        width: `${scrollProgress}%`,
        transition: 'width 0.1s ease-out',
        zIndex: 1
      }} />
      
      <Row gap="8" vertical="center">
        <Text variant="label-strong-s" onBackground="neutral-strong">
          📖 Table of Contents
        </Text>
        <div style={{
          fontSize: '11px',
          color: 'var(--neutral-alpha-medium)',
          backgroundColor: 'var(--neutral-alpha-weak)',
          padding: '2px 6px',
          borderRadius: '4px',
          fontWeight: '500'
        }}>
          {Math.round(scrollProgress)}%
        </div>
      </Row>
      
      <Column gap="4" position="relative">
        {/* Active Section Indicator Line */}
        <div style={{
          position: 'absolute',
          left: '8px',
          top: 0,
          bottom: 0,
          width: '2px',
          backgroundColor: 'var(--neutral-alpha-weak)',
          borderRadius: '1px'
        }}>
          {activeId && (
            <div style={{
              position: 'absolute',
              width: '100%',
              height: '32px',
              backgroundColor: 'var(--brand-alpha-strong)',
              borderRadius: '1px',
              top: `${headings.findIndex(h => h.id === activeId) * 32}px`,
              transition: 'top 0.2s ease-out'
            }} />
          )}
        </div>
        
        {headings.map((heading, index) => (
          <button
            key={index}
            onClick={(e) => handleHeadingClick(heading.id, e)}
            style={{
              background: 'none',
              border: 'none',
              cursor: 'pointer',
              textAlign: 'left',
              padding: '8px 12px',
              paddingLeft: `${(heading.level - 2) * 16 + 20}px`,
              fontSize: '14px',
              fontWeight: heading.level === 2 ? '600' : '400',
              color: activeId === heading.id ? 'var(--brand-alpha-strong)' : 'var(--neutral-on-background-weak)',
              borderRadius: '6px',
              transition: 'all 0.2s ease',
              width: '100%',
              position: 'relative',
              zIndex: 2
            }}
            onMouseEnter={(e) => {
              if (activeId !== heading.id) {
                e.currentTarget.style.backgroundColor = 'var(--neutral-alpha-weak)';
                e.currentTarget.style.color = 'var(--neutral-on-background-strong)';
              }
            }}
            onMouseLeave={(e) => {
              if (activeId !== heading.id) {
                e.currentTarget.style.backgroundColor = 'transparent';
                e.currentTarget.style.color = 'var(--neutral-on-background-weak)';
              }
            }}
          >
            {heading.text}
          </button>
        ))}
      </Column>
    </Column>
  );
}

interface BlogNavigationProps {
  allPosts: Array<{ slug: string; metadata: { title: string; tag?: string } }>;
  currentSlug: string;
}

export function BlogNavigation({ allPosts, currentSlug }: BlogNavigationProps) {
  const currentIndex = allPosts.findIndex(post => post.slug === currentSlug);
  const prevPost = currentIndex < allPosts.length - 1 ? allPosts[currentIndex + 1] : null;
  const nextPost = currentIndex > 0 ? allPosts[currentIndex - 1] : null;

  const handleTagNavigation = (tag: string) => {
    // Navigate to blog page and scroll to tag filter
    window.location.href = `/blog?filter=${encodeURIComponent(tag)}`;
  };

  const handleBackToBlog = () => {
    // Ensure clean navigation to blog without hash conflicts
    window.location.href = '/blog';
  };

  return (
    <Column gap="24" marginTop="48" paddingTop="32" borderTop="neutral-alpha-weak">
      {/* Related Topics */}
      <Column gap="16">
        <Text variant="label-strong-s" onBackground="neutral-medium">
          🏷️ Explore Related Topics
        </Text>
        <Row gap="8" wrap>
          {Array.from(new Set(allPosts.map(post => post.metadata.tag).filter(Boolean))).map((tag) => (
            <Button
              key={tag}
              variant="secondary" 
              size="s"
              onClick={() => handleTagNavigation(tag!)}
            >
              {tag}
            </Button>
          ))}
        </Row>
      </Column>

      {/* Previous/Next Navigation */}
      {(prevPost || nextPost) && (
        <Column gap="16">
          <Text variant="label-strong-s" onBackground="neutral-medium">
            📚 Continue Reading
          </Text>
          <Row gap="16" s={{ direction: "column" }}>
            {prevPost && (
              <Link href={`/blog/${prevPost.slug}`} style={{ flex: 1 }}>
                <Button variant="secondary" fillWidth>
                  ← {prevPost.metadata.title}
                </Button>
              </Link>
            )}
            {nextPost && (
              <Link href={`/blog/${nextPost.slug}`} style={{ flex: 1 }}>
                <Button variant="secondary" fillWidth>
                  {nextPost.metadata.title} →
                </Button>
              </Link>
            )}
          </Row>
        </Column>
      )}

      {/* Back to Blog */}
      <Row horizontal="center" marginTop="16">
        <Button 
          variant="primary" 
          size="s"
          onClick={handleBackToBlog}
        >
          ← Back to All Posts
        </Button>
      </Row>
    </Column>
  );
}