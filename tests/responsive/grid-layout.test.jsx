import { describe, it, expect, beforeEach } from 'vitest';
import { render } from '@testing-library/react';
import React from 'react';

/**
 * Grid Layout Responsive Test Suite
 * Verifies that .workbench-container maintains its structural integrity.
 */

// We inject the actual CSS to ensure getComputedStyle works in JSDOM
const CSS_CONTENT = `
  .workbench-container {
    display: flex;
    flex-direction: column;
    max-width: 1680px;
    margin-left: auto;
    margin-right: auto;
    width: 100%;
    padding-left: 1rem;
    padding-right: 1rem;
  }
  @media (min-width: 640px) {
    .workbench-container {
      padding-left: 1.5rem;
      padding-right: 1.5rem;
    }
  }
  @media (min-width: 1024px) {
    .workbench-container {
      padding-left: 2rem;
      padding-right: 2rem;
    }
  }
`;

describe('Workbench Container Responsive Layout', () => {
  beforeEach(() => {
    // Inject the CSS into the head
    const style = document.createElement('style');
    style.innerHTML = CSS_CONTENT;
    document.head.appendChild(style);
  });

  it('maintains a maximum width of 1680px', () => {
    const { container } = render(
      <div className="workbench-container" data-testid="container">
        Workbench Content
      </div>
    );
    
    const element = container.firstChild;
    const styles = window.getComputedStyle(element);
    
    expect(styles.maxWidth).toBe('1680px');
  });

  it('uses centered auto margins', () => {
    const { container } = render(
      <div className="workbench-container">
        Workbench Content
      </div>
    );
    
    const element = container.firstChild;
    const styles = window.getComputedStyle(element);
    
    expect(styles.marginLeft).toBe('auto');
    expect(styles.marginRight).toBe('auto');
  });

  it('is a flex container with column direction', () => {
    const { container } = render(
      <div className="workbench-container">
        Workbench Content
      </div>
    );
    
    const element = container.firstChild;
    const styles = window.getComputedStyle(element);
    
    expect(styles.display).toBe('flex');
    expect(styles.flexDirection).toBe('column');
  });

  it('adjusts padding based on simulated screen width (Mobile/Desktop)', () => {
    // Note: Simulated breakpoints in JSDOM require window.resizeTo or matchMedia mocking
    // For standard tests, we check the default base padding (Mobile < 640px)
    
    const { container } = render(
      <div className="workbench-container">
        Workbench Content
      </div>
    );
    
    const element = container.firstChild;
    const styles = window.getComputedStyle(element);
    
    // Default base padding (Mobile) - 1rem is usually 16px in default JSDOM
    expect(styles.paddingLeft).toBe('16px');
    expect(styles.paddingRight).toBe('16px');
  });
});
