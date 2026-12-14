
import { ArrowUpRight } from 'lucide-react';

import {
  historyTimeline,
  historyContext,
} from '../../data/history/index.js';

const moduleLabels = {
  plot: 'Plot',
  characters: 'Characters',
  history: 'History',
  themes: 'Themes',
  context: 'Context',
};

function getLinkDestination(link) {
  const id = encodeURIComponent(link.id);

  switch (link.module) {
    case 'plot':
      return `#/plot?event=${id}`;

    case 'characters':
      return `#/characters?character=${id}`;

    case 'themes':
      return `#/themes?theme=${id}`;

    case 'history': {
      const isTimeline = historyTimeline.some(
        (entry) => entry.id === link.id
      );

      const isContext = historyContext.some(
        (entry) => entry.id === link.id
      );

      if (!isTimeline && !isContext) return null;

      const view = isTimeline ? 'timeline' : 'context';

      return `#/history?view=${view}&entry=${id}`;
    }

    case 'context':
      return `#/context?tab=${id}`;

    default:
      return null;
  }
}

export default function RevisionLinks({ links = [] }) {
  const destinations = links
    .map((link) => ({
      ...link,
      href: getLinkDestination(link),
    }))
    .filter((link) => link.href);

  const uniqueLinks = destinations.filter(
    (link, index, array) =>
      array.findIndex(
        (item) => item.href === link.href
      ) === index
  );

  if (!uniqueLinks.length) return null;

  return (
    <div className="revision-related">
      <span className="revision-eyebrow">
        Explore further
      </span>

      <div className="revision-related-links">
        {uniqueLinks.map((link, index) => {
          const repeatedModule = uniqueLinks.filter(
            (item) => item.module === link.module
          ).length > 1;

          return (
            <a key={link.href} href={link.href}>
              {moduleLabels[link.module]}
              {repeatedModule ? ` · ${index + 1}` : ''}
              <ArrowUpRight size={14} />
            </a>
          );
        })}
      </div>
    </div>
  );
}
