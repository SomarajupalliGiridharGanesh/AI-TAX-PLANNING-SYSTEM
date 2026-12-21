import { formatINR } from '../lib/format';
import type { TaxComparisonResult, TaxFormState } from '../types/tax';
import { retrieveTaxTopics } from './taxKnowledge';

// Everyday conversation works locally without an external model.
function conversationalReply(question: string): string | null {
  const text = question.trim().toLowerCase().replace(/[.!?,]+$/g, '').trim();
  if (/^(hi|hello|hey|hiya|good morning|good afternoon|good evening)( gani)?$/.test(text))
    return 'Hi! I’m Gani. How’s your day going? We can chat or talk through a tax question.';
  if (/^(how are you|how are you doing|how's it going|how is it going)( today)?$/.test(text))
    return 'I’m here and ready to chat. How are you doing today?';
  if (/^(thanks|thank you|thankyou|thanks a lot|thank you so much|cheers)( gani)?$/.test(text))
    return 'You’re welcome! What else would you like to talk about?';
  if (/^(who are you|what is your name|what's your name|what can you do|help|help me)$/.test(text))
    return 'I’m Gani, your FIA chat companion. I can handle some everyday conversation and explain Indian tax topics and your current calculation.';
  if (/^(tell me a joke|joke|make me laugh|tell a joke)$/.test(text))
    return 'Why did the spreadsheet go to the doctor? It had too many cells in trouble.';
  if (/^(i am|i'm|im) (feeling )?(sad|stressed|anxious|tired|bored|happy|excited)$/.test(text))
    return 'Thanks for sharing that. Want to tell me a little more about what’s going on?';
  if (/^(bye|goodbye|see you|good night)$/.test(text))
    return 'Goodbye! Take care.';
  return null;
}

export function generateAdvisorReply(question: string, _form: TaxFormState, comparison: TaxComparisonResult) {
  const topics = retrieveTaxTopics(question);
  const conversation = conversationalReply(question);
  const asksCurrent = /\b(my (tax |current )?(comparison|calculation|result|estimate)|compare my (tax|regimes)|which regime (is )?better for me)\b/i.test(question);
  const parts: string[] = [];
  if (conversation && !topics.length && !asksCurrent) parts.push(conversation);
  if (asksCurrent) {
    const {newRegime, oldRegime, recommendedRegime, taxDifference} = comparison;
    parts.push('Your FY 2025–26 estimate',
      'New regime: ' + formatINR(newRegime.finalTaxLiability) + '\nOld regime: ' + formatINR(oldRegime.finalTaxLiability),
      (recommendedRegime === 'new' ? 'New' : 'Old') + ' regime is lower by ' + formatINR(taxDifference) + ' in the current model.');
  }
  for (const topic of topics) parts.push(topic.title + '\n' + topic.guidance);
  if (!parts.length) parts.push('I’m still limited at open-ended conversation. Could you tell me more or ask a specific question? I can also help with Indian tax topics.');
  const sources = topics.map(topic => ({ title: topic.source, url: topic.url }));
  return {
    data: {
      id: 'msg-' + Date.now(), role: 'assistant' as const, content: parts.join('\n\n'),
      timestamp: new Date().toISOString(), isSimulated: true, sources,
      sourceLabel: conversation && !topics.length ? 'Gani local conversation' : 'FIA local knowledge retrieval'
    },
    isSimulated: true, source: 'local_backend' as const
  };
}
