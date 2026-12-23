import { detectProjectType, verifyAndAssemble } from './verify.js';

export function runQuickCheck(originalText, requestedType = 'auto', reason = 'AI key not configured') {
  const projectType = detectProjectType(originalText, requestedType);
  const result = verifyAndAssemble(
    originalText,
    {
      title: 'Quick Check Draft (Offline)',
      overview: '',
      confirmed: [],
      unclear: [],
      missing: [],
      contradictions: []
    },
    projectType,
    'quick-check'
  );

  return {
    ...result,
    fallbackReason: reason
  };
}
