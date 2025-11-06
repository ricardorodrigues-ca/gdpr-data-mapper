import { render, fireEvent } from '@testing-library/svelte';
import { describe, it, expect } from 'vitest';
import Palette from './Palette.svelte';

describe('Palette Component', () => {
  it('renders GDPR element categories', () => {
    const { getAllByText } = render(Palette);
    
    // Check that categories are rendered
    expect(getAllByText('Data Entities')).toHaveLength(1);
    expect(getAllByText('Processing Entities')).toHaveLength(1);
    expect(getAllByText('Legal Basis')).toHaveLength(1);
  });

  it('renders draggable elements', () => {
    const { getAllByText } = render(Palette);
    
    // Check that elements are rendered
    expect(getAllByText('Data Subject')).toHaveLength(1);
    expect(getAllByText('Data Controller')).toHaveLength(1);
    expect(getAllByText('Consent')).toHaveLength(1);
  });
});