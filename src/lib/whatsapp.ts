import { categories, whatsapp } from '../site.config.mjs';
import type { Article, CategorySlug } from './articles';

/** What a reader would call the subject: the title up to its colon. A worked exercise needs its whole title. */
export const topicOf = (title: string) => (/^تمرين/.test(title) ? title : title.split(':')[0].trim());

/** The message a reader sends: about an article, about a section, or general. */
export function whatsappMessage(about?: Article | CategorySlug): string {
  if (!about) return whatsapp.messages.general;
  if (typeof about === 'string') return whatsapp.messages.section.replace('[القسم]', categories[about].label);
  return whatsapp.messages.article.replace('[الموضوع]', topicOf(about.data.title));
}

export const whatsappUrl = (about?: Article | CategorySlug) =>
  `https://wa.me/${whatsapp.number}?text=${encodeURIComponent(whatsappMessage(about))}`;
