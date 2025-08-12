import type { SVGProps } from 'react';
import type React from 'react';

export type IconCategory = 'Objects' | 'Business' | 'Communication' | 'Design' | 'Development' | 'Finance' | 'Health' | 'Media' | 'Navigation' | 'User Interface' | 'Weather';

export interface IconData {
  name: string;
  tags: string[];
  category: IconCategory;
}

export type IconNode = React.FC<SVGProps<SVGSVGElement>>;
