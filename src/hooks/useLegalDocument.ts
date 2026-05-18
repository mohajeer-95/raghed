import {useCallback, useEffect, useState} from 'react';
import type {LegalDocumentKind, LegalDocumentSection, LegalLocale} from '../constants/policies/types';
import {getPrivacyPolicySections, getTermsConditionsSections} from '../constants/policies';
import {fetchLegalDocument} from '../services/legalDocuments';
import {useLanguage} from '../context/LanguageContext';

type LoadStatus = 'loading' | 'ready';

export function useLegalDocument(kind: LegalDocumentKind): {
  status: LoadStatus;
  sections: LegalDocumentSection[];
  reload: () => Promise<void>;
} {
  const {language} = useLanguage();
  const locale: LegalLocale = language === 'ar' ? 'ar' : 'en';
  const [status, setStatus] = useState<LoadStatus>('loading');
  const [sections, setSections] = useState<LegalDocumentSection[]>([]);

  const load = useCallback(async () => {
    setStatus('loading');
    try {
      const data = await fetchLegalDocument(kind, locale);
      setSections(data);
      setStatus('ready');
    } catch {
      const fallback =
        kind === 'privacy'
          ? getPrivacyPolicySections(locale)
          : getTermsConditionsSections(locale);
      setSections(fallback);
      setStatus('ready');
    }
  }, [kind, locale]);

  useEffect(() => {
    void load();
  }, [load]);

  return {status, sections, reload: load};
}
