import {
  File01Icon,
  Comment01Icon,
  BookOpen01Icon,
  TestTube01Icon,
  ArrowDataTransferHorizontalIcon
} from '@hugeicons/core-free-icons'

/**
 * Starter scaffolds for a new document. A template is just a block of TipTap
 * HTML: real headings mark the sections, and italic "hint" lines describe the
 * role each paragraph should play. The writer types over the hints.
 *
 * The role words used in the hints (hook, thesis, topic sentence, evidence,
 * analysis, counterpoint, conclusion) are the shared vocabulary the Structure
 * Mirror will later check a finished draft against.
 */
export interface EssayTemplate {
  id: string
  name: string
  description: string
  /** hugeicons icon shown on the picker card */
  icon: typeof File01Icon
  /** default title for the new paper */
  title: string
  /** starter HTML inserted into the editor */
  content: string
}

const hint = (text: string): string => `<p><em>${text}</em></p>`

export const ESSAY_TEMPLATES: EssayTemplate[] = [
  {
    id: 'blank',
    name: 'Blank',
    description: 'An empty document — start from scratch.',
    icon: File01Icon,
    title: 'Untitled paper',
    content: '<h1>Untitled paper</h1><p></p>'
  },
  {
    id: 'argumentative',
    name: 'Argumentative essay',
    description: 'Thesis, supporting claims, a counterargument, and a conclusion.',
    icon: Comment01Icon,
    title: 'Untitled essay',
    content: [
      '<h1>Untitled essay</h1>',
      '<h2>Introduction</h2>',
      hint('Hook — open with something that grabs attention: a question, a statistic, or a striking claim.'),
      hint('Background — a sentence or two of context your reader needs to follow the argument.'),
      hint('Thesis — your main argument stated in one clear sentence.'),
      '<h2>Body paragraph 1</h2>',
      hint('Topic sentence — the first claim that supports your thesis.'),
      hint('Evidence — a fact, quote, or example that backs the claim.'),
      hint('Analysis — explain how the evidence proves your point.'),
      '<h2>Body paragraph 2</h2>',
      hint('Topic sentence — your second supporting claim.'),
      hint('Evidence — support it.'),
      hint('Analysis — tie it back to the thesis.'),
      '<h2>Counterargument</h2>',
      hint('Acknowledge an opposing view, then respond — show why your thesis still holds.'),
      '<h2>Conclusion</h2>',
      hint('Restate your thesis in fresh words and end with why it matters.')
    ].join('')
  },
  {
    id: 'literature-review',
    name: 'Literature review',
    description: 'Survey and synthesise existing work around a research question.',
    icon: BookOpen01Icon,
    title: 'Literature review',
    content: [
      '<h1>Literature review</h1>',
      '<h2>Introduction</h2>',
      hint('Define the topic and the research question this review addresses.'),
      hint('Scope — what work you include, and why.'),
      '<h2>Themes in the literature</h2>',
      hint('Theme 1 — group related studies and summarise what they collectively found.'),
      hint('Theme 2 — another strand of the research, with its key sources.'),
      '<h2>Gaps &amp; debates</h2>',
      hint('Where do studies disagree, and what questions remain unanswered?'),
      '<h2>Conclusion</h2>',
      hint('Synthesise the state of the field and point to where your work fits.')
    ].join('')
  },
  {
    id: 'imrad',
    name: 'Research paper (IMRaD)',
    description: 'Introduction, Methods, Results, and Discussion — the standard for empirical papers.',
    icon: TestTube01Icon,
    title: 'Research paper',
    content: [
      '<h1>Research paper</h1>',
      '<h2>Abstract</h2>',
      hint('A 150–250 word summary: the question, what you did, what you found, and why it matters.'),
      '<h2>Introduction</h2>',
      hint('The problem, why it matters, and your research question or hypothesis.'),
      '<h2>Methods</h2>',
      hint('How you carried out the study — enough detail that someone could reproduce it.'),
      '<h2>Results</h2>',
      hint('What you found, reported plainly. Tables and figures go here.'),
      '<h2>Discussion</h2>',
      hint('What the results mean, how they relate to prior work, limitations, and next steps.'),
      '<h2>Conclusion</h2>',
      hint('The key takeaway in a sentence or two.')
    ].join('')
  },
  {
    id: 'compare-contrast',
    name: 'Compare & contrast',
    description: 'Weigh two subjects against each other point by point.',
    icon: ArrowDataTransferHorizontalIcon,
    title: 'Untitled comparison',
    content: [
      '<h1>Untitled comparison</h1>',
      '<h2>Introduction</h2>',
      hint('Introduce the two subjects and the thesis — what your comparison ultimately argues.'),
      '<h2>Point of comparison 1</h2>',
      hint('Discuss how both subjects handle the first criterion, side by side.'),
      '<h2>Point of comparison 2</h2>',
      hint('The second criterion, comparing both subjects again.'),
      '<h2>Point of comparison 3</h2>',
      hint('The third criterion.'),
      '<h2>Conclusion</h2>',
      hint('Weigh it up — which subject comes out ahead on the terms you set, and why.')
    ].join('')
  }
]

export function getTemplate(id: string): EssayTemplate {
  return ESSAY_TEMPLATES.find((t) => t.id === id) || ESSAY_TEMPLATES[0]
}
