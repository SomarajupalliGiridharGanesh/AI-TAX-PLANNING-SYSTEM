type TaxTopic = {
  id: string;
  title: string;
  patterns: RegExp[];
  guidance: string;
  source: string;
  url: string;
};

const regimeUrl = 'https://www.incometax.gov.in/iec/foportal/help/new-tax-vs-old-tax-regime-faqs';
const deductionsUrl = 'https://www.incometax.gov.in/iec/foportal/help/all-topics/tax-payer/individual/deductions-on-which-i-get-tax-benefit';
const salaryUrl = 'https://www.incometax.gov.in/iec/foportal/help/individual/return-applicable-1?Id=292';

// Curated explanations for the app's FY 2025–26 model. Retrieve every relevant topic.
export const taxKnowledge: TaxTopic[] = [
  {
    id: 'vehicle', title: 'Buying a car',
    patterns: [/\b(car|cars|vehicle|vehicles|motorcar|automobile|suv|bike|motorcycle)\b/i, /\b( bought|buying|purchase).*\b(car|vehicle)\b/i],
    guidance: 'A personal car purchase does not by itself reduce your salary income tax. The invoice can include GST and other charges; the amount depends on the vehicle, price and applicable rules. Registration and road tax also vary by state. For business use, eligible depreciation may be relevant and mixed personal use can limit the claim. For an estimate, tell me the invoice or ex-showroom price, vehicle type, state, and whether it is for personal or business use.',
    source: 'Income Tax Department · Business or profession', url: 'https://wm.incometaxindia.gov.in/w/business-or-profession'
  },
  {
    id: 'gst', title: 'GST on a purchase',
    patterns: [/\b(gst|goods and services tax|cess|sales tax)\b/i],
    guidance: 'GST is a tax on a supply. To estimate the amount, I need the item, its taxable price, and the applicable rate or invoice. If the price already includes GST, the tax portion is price × rate ÷ (100 + rate). State registration charges are separate where applicable.',
    source: 'CBIC · GST rate information', url: 'https://cbic-gst.gov.in/gst-goods-services-rates.html'
  },
  {
    id: 'salary', title: 'Salary and tax slabs',
    patterns: [/\b(salary|salaried|paycheck|income tax|tax slab|slabs|standard deduction|rebate|cess|how tax works)\b/i],
    guidance: 'Income tax is generally calculated on taxable income after eligible deductions. Different portions can fall in different slabs, and special-rate income is handled separately. For FY 2025–26, the app models the old and new regimes, including applicable rebate, surcharge and cess. Share your taxable income and regime or ask for your current comparison to see the app’s estimate.',
    source: 'Income Tax Department · Salaried individuals, AY 2026–27', url: salaryUrl
  },
  {
    id: 'regime', title: 'Old and new regimes',
    patterns: [/\b(old regime|new regime|tax regime|115bac|regimes|which regime)\b/i],
    guidance: 'The regimes have different slab rates and deduction rules. Many Chapter VI-A deductions and HRA are generally unavailable in the new regime, with specified exceptions such as employer NPS. Compare both using the same income and eligible deductions.',
    source: 'Income Tax Department · Regime FAQs', url: regimeUrl
  },
  {
    id: 'hra', title: 'Rent and HRA',
    patterns: [/\b(hra|rent|rental|house rent|80gg)\b/i],
    guidance: 'HRA exemption can apply under the old regime for eligible salaried taxpayers paying rent. It depends on salary, HRA received, rent paid and city category. If HRA is not part of salary, a different provision such as 80GG may apply under its conditions. Share the relevant amounts and city to explore an estimate.',
    source: 'Income Tax Department · Salaried individuals', url: salaryUrl
  },
  {
    id: '80c', title: 'Savings and Section 80C',
    patterns: [/\b(80c|ppf|elss|epf|life insurance|tuition|tax saving investment)\b/i],
    guidance: 'Eligible payments such as qualifying provident fund contributions, life insurance premiums and tuition fees can fall under Section 80C in the old regime, subject to the combined limit and conditions. Check eligibility and documentation before claiming.',
    source: 'Income Tax Department · Tax-benefit deductions', url: deductionsUrl
  },
  {
    id: 'health', title: 'Health insurance',
    patterns: [/\b(80d|health insurance|medical insurance|health cover|premium|parents insurance)\b/i],
    guidance: 'Section 80D can cover eligible health insurance premiums and certain preventive health expenses under the old regime. Limits depend on who is covered and their age. Tell me whether the policy covers you, family or parents and their ages.',
    source: 'Income Tax Department · Tax-benefit deductions', url: deductionsUrl
  },
  {
    id: 'nps', title: 'NPS contributions',
    patterns: [/\b(nps|80ccd|pension contribution)\b/i],
    guidance: 'NPS treatment depends on whether you or your employer contributes. Employer contributions under 80CCD(2) may be available in both regimes subject to limits. Additional personal contributions under 80CCD(1B) generally require the old regime.',
    source: 'Income Tax Department · Regime FAQs', url: regimeUrl
  },
  {
    id: 'home', title: 'Home loan and property',
    patterns: [/\b(home loan|housing loan|mortgage|house property|home interest|section 24|property tax)\b/i],
    guidance: 'The treatment of home-loan interest depends on whether the property is self-occupied or let out and which regime you use. Self-occupied interest is generally not deductible under the new regime. Principal repayment may qualify under 80C in the old regime if conditions are met.',
    source: 'Income Tax Department · Regime FAQs', url: regimeUrl
  },
  {
    id: 'business', title: 'Business and freelance income',
    patterns: [/\b(business|freelance|freelancer|self employed|self-employed|professional income|depreciation)\b/i],
    guidance: 'Business or professional income is generally computed after eligible expenses. Personal spending is not a business deduction. Assets used partly for business may require a proportionate claim. Tell me the type of income, expenses and business use to narrow the explanation.',
    source: 'Income Tax Department · Business or profession', url: 'https://wm.incometaxindia.gov.in/w/business-or-profession'
  },
  {
    id: 'gains', title: 'Capital gains',
    patterns: [/\b(capital gains|stcg|ltcg|shares|stocks|equity|mutual fund|sold shares)\b/i],
    guidance: 'Capital gains depend on the asset, acquisition and sale dates, cost and sale proceeds. Some listed equity gains have special rates. The calculator only models selected listed-equity cases. Share the asset type and dates to identify which rules need checking.',
    source: 'Income Tax Department · ITR-2 FAQs', url: 'https://www.incometax.gov.in/iec/foportal/help/all-topics/e-filing-services/itr-2/itr-2-faqs'
  }
];

export function retrieveTaxTopics(question: string): TaxTopic[] {
  const normalized = question.replace(/\s+/g, ' ').trim();
  return taxKnowledge
    .map(topic => ({ topic, score: topic.patterns.reduce((n, pattern) => n + Number(pattern.test(normalized)), 0) }))
    .filter(hit => hit.score > 0)
    .sort((a, b) => b.score - a.score || taxKnowledge.indexOf(a.topic) - taxKnowledge.indexOf(b.topic))
    .slice(0, 3)
    .map(hit => hit.topic);
}
