/**
 * Shared types for legal / policy documents.
 * Canonical copy lives in `src/cond.md`; structured sections in `privacyPolicyContent.ts`
 * and `termsConditionsContent.ts`. Update those when legal revises wording.
 */

export type LegalLocale = 'en' | 'ar';

export type LegalDocumentKind = 'privacy' | 'terms';

export interface LegalDocumentSection {
  id: string;
  title: string;
  paragraphs: string[];
}
