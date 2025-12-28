import type { Metadata } from 'next';

type RobotsOption = {
  index: boolean;
  follow: boolean;
};

type CreateMetadataParams = {
  title: string;
  description: string;
  keywords?: string[];
  robots?: RobotsOption;
  path: string; 
};

export function createMetadata({
  title,
  description,
  keywords = [],
  robots = { index: false, follow: false },
  path,
}: CreateMetadataParams): Metadata {
  return {
    title,
    description,
    keywords,
    alternates: {
      canonical: `https://www.txigo.com${path}`,
    },
    other: {
      copyright: "2025 Txigo.Com All rights reserved",
    },
    robots,
  };
}
