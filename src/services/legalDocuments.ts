import type {LegalDocumentKind, LegalDocumentSection, LegalLocale} from '../constants/policies/types';
import {
  getPrivacyPolicySections,
  getTermsConditionsSections,
} from '../constants/policies';

const delay = (ms: number) => new Promise<void>(resolve => setTimeout(resolve, ms));

/**
 * Fetches legal document sections. Bundled copy matches `src/cond.md`.
 * Replace with API when backend exposes legal JSON/HTML.
 */
export async function fetchLegalDocument(
  kind: LegalDocumentKind,
  locale: LegalLocale,
  options?: {signal?: AbortSignal},
): Promise<LegalDocumentSection[]> {
  await delay(160);
  if (options?.signal?.aborted) {
    throw new Error('aborted');
  }

  return kind === 'privacy'
    ? getPrivacyPolicySections(locale)
    : getTermsConditionsSections(locale);
}
