'use client';

import { Fragment, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { categories, questions, type Question } from '../lib/questions';

type Mode = 'home' | 'exam' | 'result';
type CheckMode = 'after' | 'instant';
type QuestionMode = 'quick' | 'topic' | 'simulation';

type Lesson = { title: string; body: string; example?: ReactNode; remember?: string };

const lessons: Record<string, Lesson> = {
  'Word Problems and Operations': {
    title: 'How to understand a math word problem',
    body: 'A word problem is a short story that hides a math question. First find what numbers you are given. Then find what the question asks you to calculate. Choose the operation: addition (+) puts amounts together; subtraction (−) finds what is left or the difference; multiplication (×) adds equal groups; division (÷) shares or finds the value of one group.',
    example: <>If 3 notebooks cost ₱60, the price of 1 notebook is <strong>₱60 ÷ 3 = ₱20</strong>.</>,
    remember: 'Do not calculate immediately. Ask: What do I know? What am I finding?'
  },
  'Data Interpretation': { title: 'How to read a data table', body: 'Read the column headings first, then locate the row named in the question. Decide whether you need to add, subtract, compare, find an average, or calculate a percentage. Use only the figures needed.', example: <>If a table shows total applicants and approved applicants, subtract approved from total to find those not approved.</>, remember: 'Read the labels carefully before doing any calculation.' },
  'Data Sufficiency': {
    title: 'What does Data Sufficiency mean?',
    body: 'You are not just solving for the answer. You are checking whether the information is enough to get exactly one answer. Test Statement 1 by itself, then Statement 2 by itself, then both together. If more than one answer is possible, that information is not enough.',
    example: <>If x + y = 10, you cannot find x yet. If you also know y = 4, then x = 6.</>,
    remember: 'Enough information means one definite answer—not a guess.'
  },
  Alphabetizing: { title: 'Putting words in alphabetical order', body: 'Compare the words from left to right, one letter at a time. The word with the earlier letter comes first. If the first few letters are the same, move to the next letter until they are different.', example: <>“C<strong>a</strong>t” comes before “C<strong>o</strong>w” because A comes before O.</>, remember: 'Do not arrange words by meaning. Compare their letters.' },
  Synonyms: { title: 'What is a synonym?', body: 'A synonym is a word that has the same or almost the same meaning as another word.', example: <><strong>Happy</strong> and <strong>glad</strong> have similar meanings. “Brief” means “short.”</>, remember: 'Look for a word with a similar meaning.' },
  Antonyms: { title: 'What is an antonym?', body: 'An antonym is a word that means the opposite of another word.', example: <><strong>Hot</strong> is the opposite of <strong>cold</strong>. “Scarce” is the opposite of “abundant.”</>, remember: 'Look for the clearest opposite, not just a different word.' },
  'Single-Word Analogy': { title: 'How word analogies work', body: 'An analogy asks you to find the same relationship between words. Turn the first pair into a short sentence, then use that sentence to test the choices.', example: <>Bird is to nest: “A bird lives in a nest.” Use the same relationship for the next pair.</>, remember: 'Find the relationship—not just words that look related.' },
  'Double-Word Analogy': { title: 'How to solve a word-pair analogy', body: 'Look at how the first two words are connected. One may be a tool and the other what it measures, a part and a whole, or a cause and an effect. Apply the exact same connection to the second pair.', example: <>A thermometer measures temperature. A barometer measures air pressure.</>, remember: 'Say the relationship out loud in a short sentence.' },
  'Identifying Errors': { title: 'Basic English grammar: parts of speech', body: 'A sentence is made of words that do different jobs. A noun names someone or something. A pronoun replaces a noun. A verb shows an action or a state. An adjective describes a noun. An adverb describes a verb, adjective, or another adverb. Also check that the subject and verb agree.', example: <>Alex <u>runs</u> every morning. “Alex” is the <strong>noun</strong> (the person). “Runs” is the <strong>verb</strong> (the action).</>, remember: 'Find who or what the sentence is about first. Then check whether the verb matches.' },
  'Paragraph Development': { title: 'How a paragraph is organized', body: 'A paragraph is a group of sentences about one main idea. The topic sentence introduces the main idea. Supporting sentences give reasons, facts, or examples. A concluding sentence wraps up the idea.', example: <>Topic: “Exercise is good for health.” Supporting detail: “It strengthens the heart.” Conclusion: “For these reasons, regular exercise is helpful.”</>, remember: 'An opening sentence introduces the topic; a concluding sentence finishes it.' },
  'Correct Usage': { title: 'Basic grammar: choose the correct word', body: 'Check the job each word does. A noun names a person, place, thing, or idea. A verb shows an action or state. A pronoun takes the place of a noun. An adjective describes a noun. An adverb tells how, when, or where an action happens. Also check verb tense and subject-verb agreement.', example: <>“The student <u>is</u> ready.” “Student” is the noun; “is” is the verb. “Ready” describes the student.</>, remember: 'A singular subject usually needs a singular verb: “She works,” not “She work.”' },
  'Reading Comprehension': { title: 'How to understand a reading passage', body: 'Read the passage to understand its main point. The main idea is what the whole passage is mostly about. Details are facts that support the main idea. An inference is a conclusion supported by clues in the passage.', example: <>If a passage says the library became busier in the evening, you can infer that more people visited at that time. You cannot assume it stayed that way forever unless the passage says so.</>, remember: 'Use evidence from the passage. Do not add information from your imagination.' },
  Kasingkahulugan: { title: 'Ano ang kasingkahulugan?', body: 'Ang kasingkahulugan ay salitang kapareho o halos kapareho ang kahulugan ng ibang salita.', example: <><strong>Masaya</strong> at <strong>maligaya</strong> ay magkapareho ang diwa.</>, remember: 'Hanapin ang salitang may katulad na kahulugan.' },
  Kasalungat: { title: 'Ano ang kasalungat?', body: 'Ang kasalungat ay salitang kabaligtaran ang kahulugan ng isang salita.', example: <><strong>Mabilis</strong> ang kasalungat ng <strong>mabagal</strong>.</>, remember: 'Hanapin ang salitang kabaligtaran ang diwa.' },
  'Mga Kawikaan': { title: 'Ano ang kawikaan?', body: 'Ang kawikaan ay kasabihang nagbibigay ng aral, payo, o paalala. Hindi ito laging dapat unawain nang literal. Isipin kung anong aral ang gustong iparating.', example: <>“Nasa Diyos ang awa, nasa tao ang gawa” — manalig, pero kumilos at magsikap din.</>, remember: 'Hanapin ang aral o mensahe ng buong pahayag.' },
  'Wastong Gamit': { title: 'Mga bahagi ng pananalita', body: 'Ang pangngalan ay ngalan ng tao, lugar, bagay, o ideya. Ang panghalip ay pamalit sa pangngalan. Ang pandiwa ay nagsasaad ng kilos o kalagayan. Ang pang-uri ay naglalarawan sa pangngalan. Ang pang-abay ay naglalarawan sa pandiwa, pang-uri, o kapwa pang-abay.', example: <>Si Alex ay <u>tumatakbo</u>. “Alex” ang pangngalan; “tumatakbo” ang <strong>pandiwa</strong> dahil ito ang kilos.</>, remember: 'Tingnan kung ano ang trabaho ng salita sa pangungusap.' },
  'Pagkilala sa mga Mali': { title: 'Paano hanapin ang mali sa pangungusap', body: 'Basahin muna ang buong pangungusap. Tingnan kung magkatugma ang simuno at pandiwa, kung tama ang panghalip, at kung angkop ang salita sa kahulugan. Ang pangngalan ay ngalan; ang pandiwa ay kilos; ang pang-uri ay naglalarawan sa pangngalan.', example: <>“Ang bata ay <u>naglalaro</u>.” Ang “bata” ay pangngalan at “naglalaro” ay pandiwa.</>, remember: 'Basahin ang buong pangungusap bago pumili ng bahaging may mali.' },
  'Philippine Constitution': { title: 'What is the Philippine Constitution?', body: 'The Constitution is the highest and most important law of the Philippines. It explains how the government is organized, what powers each branch has, and what rights the people have. The three branches are Legislative (makes laws), Executive (carries out laws), and Judicial (interprets laws and decides cases).', example: <>The 1987 Constitution says that sovereignty resides in the people. This means government authority comes from the people.</>, remember: 'Learn the main idea and the role of each branch.' },
  'Inductive Reasoning': { title: 'What is inductive reasoning?', body: 'Inductive reasoning means looking at examples and finding the pattern or rule. In number sequences, check whether numbers are added, subtracted, multiplied, divided, or follow alternating rules. For letters, remember their alphabet positions.', example: <>2, 4, 8, 16: each number is multiplied by 2, so the next number is 32.</>, remember: 'Check the gap or operation between each pair of items.' },
  'Abstract Reasoning': { title: 'How to solve visual patterns', body: 'Abstract reasoning uses shapes, symbols, and pictures. Look at one feature at a time: shape, size, shading, direction, position, rotation, or number of objects. Notice what changes and what stays the same.', example: <>Circle, triangle, circle, triangle: the shapes alternate, so the next shape is a circle.</>, remember: 'Do not look at everything at once. Check one feature at a time.' }
};

const grammarBasics = [
  ['Noun', 'Names a person, place, thing, or idea.', 'Alex, school, book'],
  ['Pronoun', 'Takes the place of a noun.', 'he, she, it, they'],
  ['Verb', 'Shows an action or a state of being.', 'run, write, is, are'],
  ['Adjective', 'Describes a noun or pronoun.', 'kind, tall, beautiful'],
  ['Adverb', 'Describes how, when, or where something happens.', 'quickly, yesterday, here'],
  ['Preposition', 'Shows position or relationship.', 'in, on, under, beside'],
  ['Conjunction', 'Connects words or ideas.', 'and, but, because'],
  ['Interjection', 'Shows a sudden feeling.', 'Oh!, Wow!, Ouch!']
];

const tipsByCategory: Record<string, string> = {
  'Word Problems and Operations': 'Circle the numbers and underline what the question asks you to find. Choose the operation only after you understand the story.',
  'Data Sufficiency': 'Test each statement alone first. Ask: can I get one exact answer, or are several answers still possible?',
  Alphabetizing: 'Compare the first letters. If they match, move one letter to the right until you find a difference.',
  Synonyms: 'Say the word in your own simple words, then look for the choice with the closest meaning.',
  Antonyms: 'Think of the meaning first. Then look for the choice that means the opposite.',
  'Single-Word Analogy': 'Turn the first pair into a short sentence. Use the same sentence pattern for the second pair.',
  'Double-Word Analogy': 'Name the relationship between the first two words before looking at the choices.',
  'Data Interpretation': 'Read the table headings and locate the correct row first. Then choose the operation the question asks for.',
  'Identifying Errors': 'Find the subject first (who or what the sentence is about). Then check whether the verb matches it.',
  'Paragraph Development': 'Look for the sentence that introduces the main idea before choosing supporting or concluding sentences.',
  'Correct Usage': 'Read the whole sentence aloud in your head. Check grammar and whether the word makes sense in context.',
  'Reading Comprehension': 'Go back to the passage and find the line that proves your answer. Avoid guessing from outside knowledge.',
  Kasingkahulugan: 'Unawain muna ang salita. Piliin ang salitang kapareho o pinakamalapit ang kahulugan.',
  Kasalungat: 'Alamin muna ang kahulugan ng salita, saka hanapin ang kabaligtaran nito.',
  'Mga Kawikaan': 'Huwag literal na salita lang ang tingnan. Hanapin ang aral na gustong iparating.',
  'Wastong Gamit': 'Tukuyin kung anong bahagi ng pananalita ang kailangan at kung tama ang gamit nito sa pangungusap.',
  'Pagkilala sa mga Mali': 'Basahin ang buong pangungusap at tingnan kung tugma ang pangngalan, panghalip, at pandiwa.',
  'Philippine Constitution': 'Tukuyin kung anong karapatan, sangay ng pamahalaan, o prinsipyo ang tinatanong.',
  'Inductive Reasoning': 'Ihambing ang bawat magkasunod na numero o letra. Hanapin ang inuulit na dagdag, bawas, o pattern.',
  'Abstract Reasoning': 'Suriin ang hugis, direksiyon, posisyon, laki, at bilang nang paisa-isa.'
};

const solutionSteps: Record<string, string[]> = {
  M001: ['The price of one notebook is ₱48.', 'There are 5 notebooks, so multiply 48 by 5.', '48 × 5 = ₱240.'],
  M002: ['The tank changes from 3/5 full to 4/5 full.', 'The added 24 liters equals the difference: 1/5 of the tank.', 'If 1/5 is 24 liters, the whole tank (5/5) is 24 × 5 = 120 liters.'],
  M003: ['Find the pay for one hour: ₱640 ÷ 8 = ₱80.', 'Multiply the hourly pay by 11 hours: ₱80 × 11.', 'The worker earns ₱880.'],
  M004: ['Find the 25% mark-up: 25% of ₱800 is ₱200.', 'Add it to the cost: ₱800 + ₱200 = ₱1,000.', 'A 10% discount means the customer pays 90%: ₱1,000 × 0.90 = ₱900.'],
  M005: ['Statement 1 says x + y = 14. We do not know y, so x could have many values. Not enough.', 'Statement 2 says y = 6. It does not tell us x. Not enough.', 'Use both: replace y with 6, so x + 6 = 14.', 'Subtract 6 from both sides: x = 8. Both statements together are enough.'],
  M006: ['Statement 1: a number divisible by 4 is always even. This answers “yes.”', 'Statement 2: a number divisible by 6 is also always even. This also answers “yes.”', 'Each statement alone is enough.'],
  E001: ['Compare the words from left to right.', 'Words beginning “Cand…” come before words beginning “Cano…” or “Canv…” because D comes before O and V.', 'Within “Candle” and “Candy,” compare the next letters: L comes before Y. The first list is in order.'],
  E002: ['“Diligent” describes someone who works carefully and keeps trying.', '“Hardworking” has the closest meaning.', 'The correct answer is B.'],
  E003: ['“Scarce” means not enough or difficult to find.', 'The opposite is something plentiful or more than enough.', '“Abundant” means plentiful, so C is correct.'],
  E004: ['A sculptor makes a statue.', 'An author makes or writes a novel.', 'The same creator-and-creation relationship gives B.'],
  E005: ['A thermometer measures temperature.', 'A barometer measures atmospheric pressure.', 'The matching answer is pressure, choice B.'],
  E006: ['Find the subject: “Neither” is treated as singular in this sentence.', 'A singular subject needs “has,” not “have.”', 'The corrected sentence is: “Neither of the applicants has submitted the form.”'],
  E007: ['An opening sentence should introduce the paragraph’s main idea.', 'Choice C introduces disaster preparedness.', 'The other choices sound like examples or a conclusion, so C is best.'],
  E008: ['Find the main subject: “Each” is singular.', 'A singular subject takes “has.”', '“Each of the employees has an identification card” is correct.'],
  E009: ['The passage says attendance increased, especially in the evening.', 'That supports the idea that more people visited in the evening.', 'The passage does not say the schedule changed permanently. Choice B is supported.'],
  F001: ['Ang “masinop” ay nangangahulugang maingat at matipid sa paggamit ng bagay.', 'Ang “maingat” ang pinakamalapit na kahulugan.', 'Kaya B ang tamang sagot.'],
  F002: ['Ang “payapa” ay tahimik at walang gulo.', 'Ang kabaligtaran nito ay “magulo.”', 'Kaya C ang tamang sagot.'],
  F003: ['Unawain ang dalawang bahagi ng kawikaan.', 'Ipinapakita nito na mahalaga ang pananalig, pero kailangan ding kumilos at magsikap.', 'Kaya B ang tamang sagot.'],
  F004: ['Ang pangungusap ay nagsasabi kung kailan umalis ang tao.', 'Ginagamit ang “nang” sa paglalarawan ng oras o paraan ng kilos: “nang maaga.”', 'Kaya B ang wastong pangungusap.'],
  F005: ['Ang “bawat mag-aaral” ay tumutukoy sa isa-isa, kaya isahan ito.', 'Dapat ding isahan ang panghalip na tumutukoy rito.', 'Mas angkop ang “kaniyang aklat,” hindi “kani-kanilang aklat.” Kaya C ang may mali.'],
  G001: ['The question asks where sovereignty belongs.', 'The Constitution says it resides in the people.', 'Choice C is correct.'],
  G002: ['The Legislative branch makes laws.', 'The Executive branch carries out laws.', 'The Judicial branch interprets laws and decides cases. Therefore, C is correct.'],
  A001: ['Compare each number: 3 to 6, 6 to 12, and 12 to 24.', 'Each number is multiplied by 2.', '24 × 2 = 48.'],
  A002: ['Convert the letters to alphabet positions: B=2, E=5, I=9, N=14, T=20.', 'The jumps are +3, +4, +5, and +6.', 'The next jump is +7. T (20) + 7 = 27, which wraps to A.'],
  A003: ['The pattern goes circle, triangle, circle, triangle, circle.', 'The shapes take turns: circle, then triangle.', 'After a circle comes a triangle. Choice B is correct.'],
  A004: ['Start at up for Step 1.', 'Turn 90° clockwise each time: Step 2 right, Step 3 down.', 'One more turn gives Step 4 left. Choice D is correct.']
};

function lessonFor(q: Question): Lesson {
  if (q.learn) return { title: 'Understand the word or pattern', body: q.learn };
  return lessons[q.category] || { title: 'Understand the idea', body: 'Read the question carefully. Identify the important information, understand what it asks, and apply the rule that matches the topic.' };
}
function tipFor(q: Question): string {
  return q.tip || tipsByCategory[q.category] || 'Read the question carefully, identify what it asks, and remove choices that do not fit.';
}
type MathGuide = { title: string; formula: string; clues: string; };

function mathGuideFor(q: Question): MathGuide | null {
  if (q.category !== 'Word Problems and Operations') return null;
  const t = q.question.toLowerCase();
  if (/simple interest|interest rate|principal/.test(t)) return { title: 'Simple Interest', formula: 'I = P × R × T\nTotal = P + I', clues: 'Look for principal (P), annual rate (R), and time (T). Convert the rate from percent to decimal and make sure time is in years.' };
  if (/discount|sale price|marked price|original price/.test(t)) return { title: 'Discount', formula: 'Discount = Original Price × Discount Rate\nSale Price = Original Price − Discount', clues: 'Look for original/marked price and discount %. If asked for the sale price, multiply the original price by (1 − rate). Example: 20% off means pay 80%.' };
  if (/markup|mark up|profit|selling price|cost price/.test(t)) return { title: 'Markup and Profit', formula: 'Profit = Selling Price − Cost Price\nSelling Price = Cost Price + Markup', clues: 'Look for cost/buying price, selling price, markup %, or profit. Check what amount the percentage is based on.' };
  if (/percent|percentage|what percent|%/.test(t)) return { title: 'Percentage', formula: 'Part = Rate × Whole\nRate = Part ÷ Whole\nWhole = Part ÷ Rate', clues: 'Look for “what percent,” “how many percent,” or “percent of.” Change the percent to a decimal before multiplying.' };
  if (/speed|distance|travel|kilometers?|\bkm\b/.test(t)) return { title: 'Distance, Speed, and Time', formula: 'Distance = Speed × Time\nSpeed = Distance ÷ Time\nTime = Distance ÷ Speed', clues: 'Look for how far (distance), how fast (speed), or how long (time). Keep units consistent—for example, km with hours gives km/h.' };
  if (/average|mean/.test(t)) return { title: 'Average (Mean)', formula: 'Average = Sum of all values ÷ Number of values', clues: 'Look for “average,” “mean,” or “on average.” If average and number of items are given, multiply them to find the total sum.' };
  if (/ratio|proportion|recipe|servings?|per person|each person/.test(t)) return { title: 'Ratio and Proportion', formula: 'a : b = c : d → a × d = b × c\nUnit rate = Total Amount ÷ Number of Units', clues: 'Look for “for every,” “per person,” recipes, or servings. Find the amount for one unit, then scale up or down.' };
  if (/\barea\b|square meters?|sq\.?\s*m/.test(t)) return { title: 'Area', formula: 'Rectangle: A = length × width\nSquare: A = side × side', clues: 'Look for space inside a flat shape, floor, field, or surface. Area uses square units (cm², m²). Do not confuse it with perimeter.' };
  if (/perimeter|around the|fence|border/.test(t)) return { title: 'Perimeter', formula: 'Rectangle: P = 2(length + width)\nSquare: P = 4 × side', clues: 'Look for distance around a shape, fencing, border, or framing. Perimeter uses ordinary length units (cm, m), not square units.' };
  if (/work together|together.*days|days.*complete|workers|finish the job/.test(t)) return { title: 'Work Rate', formula: 'Work Rate = 1 ÷ Time\nCombined Rate = Rate 1 + Rate 2', clues: 'Look for people or machines completing the same job in a certain number of days or hours. Convert each time into a fraction of the job per unit of time.' };
  if (/\btime\b|\bhours?\b|\bminutes?\b|p\.?m\.?|a\.?m\.?/.test(t)) return { title: 'Elapsed Time', formula: 'Elapsed Time = End Time − Start Time', clues: 'Look for “how long,” “after,” “before,” start time, and end time. Work with hours and minutes separately; 60 minutes = 1 hour. Check AM/PM changes.' };
  if (/fraction|\d+\/\d+/.test(t)) return { title: 'Fractions', formula: 'Add/Subtract: use a common denominator\nMultiply: numerator × numerator; denominator × denominator\nDivide: multiply by the reciprocal', clues: 'Look for “of” (often multiplication), “left/remaining” (often subtraction), and equal parts of a whole. Simplify when possible.' };
  return { title: 'Choose the Operation', formula: 'Addition (+) · Subtraction (−) · Multiplication (×) · Division (÷)', clues: 'Look for what is asked: total/altogether (add), difference/how many more (subtract), equal groups (multiply), or per item/shared equally (divide).' };
}

function dataSufficiencyParts(q: Question): { prompt: string; statements: string[] } {
  if (q.category !== 'Data Sufficiency') return { prompt: q.question, statements: [] };
  const match = q.question.match(/^(.*?)\s*\(1\)\s*(.*?)\s*\(2\)\s*(.*)$/);
  if (!match) return { prompt: q.question, statements: [] };
  return { prompt: match[1].trim(), statements: [match[2].trim(), match[3].trim()] };
}
function questionContent(q: Question): ReactNode {
  return <>
    {q.directions && <p className="question-directions">{q.directions}</p>}
    {q.category === 'Data Sufficiency' && dataSufficiencyParts(q).statements.length === 2 && <div className="data-sufficiency-layout"><h2 className="data-sufficiency-prompt">{dataSufficiencyParts(q).prompt}</h2><div className="data-sufficiency-statement"><strong>(1)</strong><b>{dataSufficiencyParts(q).statements[0]}</b></div><div className="data-sufficiency-statement"><strong>(2)</strong><b>{dataSufficiencyParts(q).statements[1]}</b></div></div>}
    {q.dataTable && <div className="data-table-wrap"><table className="data-table"><thead><tr>{q.dataTable.headers.map((h,i)=><th key={i}>{h}</th>)}</tr></thead><tbody>{q.dataTable.rows.map((row,i)=><tr key={i}>{row.map((cell,j)=><td key={j}>{cell}</td>)}</tr>)}</tbody></table></div>}
    {q.errorParts && <div className="error-sentence">{q.errorParts.map((part,i)=><span className="error-part" key={i}><u>{part}</u><small>{String.fromCharCode(65+i)}</small></span>)}</div>}
    {q.question && q.category !== 'Data Sufficiency' && <p className="question-prompt">{q.question}</p>}
  </>;
}

function readingParts(q: Question): { passage: string | null; prompt: string } {
  if (q.category !== 'Reading Comprehension') return { passage: null, prompt: q.question };
  const match = q.question.match(/^(?:read the passage|passage):\s*([“"][\s\S]*?[”"])\s*(.*)$/i);
  if (!match) return { passage: null, prompt: q.question.replace(/^(?:read the passage|passage):\s*/i, '') };
  return { passage: match[1].replace(/^[“"]|[”"]$/g, ''), prompt: match[2] || 'Answer the question based on the passage.' };
}

function stepsFor(q: Question): string[] {
  return solutionSteps[q.id] || q.explanation.split(/(?<=[.!?])\s+/).filter(Boolean);
}
function shortcutGuideFor(q: Question): string | null {
  const text = q.question.toLowerCase();
  const tip = q.tip.toLowerCase();

  if (q.category === 'Word Problems and Operations') {
    if (/percent|discount|markup|mark up|%/.test(text)) return 'Quick clue: convert the percentage into an easy fraction or the percent you will actually pay. Apply each change to the correct price.';
    if (/\btime\b|\bhours?\b|\bminutes?\b|\bp\.m\.|\ba\.m\./.test(text)) return 'Quick clue: handle hours and minutes separately. Add or subtract the hours first, then work with the minutes and regroup at 60.';
    if (/speed|distance|travel|kilometers?|km\b/.test(text)) return 'Quick clue: connect distance, speed, and time. Find the amount for one hour first if the speed is constant.';
    if (/ratio|servings?|recipe|per person|each person/.test(text)) return 'Quick clue: find the amount for one unit or one person, then scale it to the required amount.';
    if (/fraction|\d+\/\d+/.test(text)) return 'Quick clue: compare the fractions and identify what fraction of the whole the change represents before calculating.';
    if (/costs?|price|₱|earn|salary|wage|\bper\b/.test(text)) return 'Quick clue: identify the unit rate first (per item, hour, or unit), then multiply or divide to match what is being asked.';
    return 'Quick clue: identify what is given and what is being asked. Reduce the calculation to one small step at a time, then estimate to check your result.';
  }
  if (q.category === 'Data Sufficiency') return 'Quick clue: test Statement 1 by itself, then Statement 2 by itself. Ask whether each gives one definite answer; combine them only if neither is enough.';
  if (['Synonyms','Antonyms','Kasingkahulugan','Kasalungat'].includes(q.category)) return 'Quick clue: use the sentence or situation to explain the target word in simple language before checking the choices. For opposites, reverse that meaning.';
  if (q.category === 'Reading Comprehension') return 'Quick clue: identify what the question asks (main idea, detail, or inference). Scan for the related line, then read the surrounding sentence to confirm.';
  if (q.category === 'Inductive Reasoning') {
    if (/letter|alphabet|[a-z],/.test(text)) return 'Quick clue: turn letters into alphabet numbers (A=1 to Z=26), then compare the jumps between positions.';
    if (/multiply|multipl|product|×/.test(tip) || /\d+,\s*\d+,\s*\d+/.test(text)) return 'Quick clue: check the differences first. If the gaps do not form a pattern, test whether each term is multiplied by a changing number.';
    return 'Quick clue: write the change between each pair of neighboring terms. Check whether the gaps repeat or grow in a regular way.';
  }
  if (q.category === 'Abstract Reasoning') return 'Quick clue: compare one feature at a time—shape, count, direction, rotation, shading, or position. Look for the feature that changes consistently.';
  if (q.category === 'Alphabetizing') return 'Quick clue: compare words from left to right. Stop at the first different letter; if one word ends first, the shorter word comes first.';
  if (['Identifying Errors','Correct Usage','Wastong Gamit','Pagkilala sa mga Mali'].includes(q.category)) return 'Quick clue: locate the subject and verb first. Then check tense, pronoun agreement, and word choice one at a time.';
  if (['Single-Word Analogy','Double-Word Analogy'].includes(q.category)) return 'Quick clue: describe the first pair with a short relationship (creates, measures, part of, works at, or grows into). Test the same relationship on the second pair.';
  if (q.category === 'Paragraph Development') return 'Quick clue: identify the sentence’s job. An opening introduces the main idea, a supporting sentence explains it, and a conclusion wraps it up.';
  if (q.category === 'Mga Kawikaan') return 'Quick clue: translate the saying into a simple everyday lesson. Do not interpret the words only in their literal sense.';
  if (q.category === 'Philippine Constitution') return 'Quick clue: identify the topic being tested—right, State policy, government branch, or constitutional body—then recall the matching provision or role.';
  return q.tip ? 'Quick clue: ' + q.tip : null;
}

function shortcutFor(q: Question): string | null {
  const text = q.question.toLowerCase();
  if (q.question.includes('1, 4, 9, 16, 25')) return 'Fast method: recognize the perfect squares: 1², 2², 3², 4², 5². The next is 6² = 36. Spotting the square pattern is faster than calculating every gap.';
  if (q.category === 'Word Problems and Operations') {
    if (/percent|discount|markup|mark up|%/.test(text)) return 'Fast method: use a multiplier. For a 20% discount, multiply by 0.80; for a 25% increase, multiply by 1.25. For successive changes, apply each multiplier to the updated amount.';
    if (/\btime\b|\bhours?\b|\bminutes?\b|\bp\.m\.|\ba\.m\./.test(text)) return 'Fast method: add or subtract hours first, then minutes. Convert every 60 minutes into 1 hour; this avoids converting the whole time into minutes.';
    if (/speed|distance|travel|kilometers?|km\b/.test(text)) return 'Fast method: use distance = speed × time. Find speed per hour first when it is not already given, then multiply by the required hours.';
    if (/ratio|servings?|recipe|per person|each person/.test(text)) return 'Fast method: use a unit rate. Divide the known amount by the known number of units, then multiply by the new number of units.';
    if (/fraction|\d+\/\d+/.test(text)) return 'Fast method: subtract or compare the fractions first. If the difference is one equal part of the whole, multiply that part by the denominator to get the whole.';
    if (/costs?|price|₱|earn|salary|wage|\bper\b/.test(text)) return 'Fast method: find the cost or amount for one unit, then multiply by the required quantity. Cancel common factors before multiplying when the numbers allow it.';
    return null;
  }
  if (q.category === 'Data Sufficiency') return 'Fast method: test each statement independently and stop when it gives one definite answer. Only combine the statements if neither works alone.';
  if (['Synonyms','Antonyms','Kasingkahulugan','Kasalungat'].includes(q.category)) return 'Fast method: replace the target word with a short plain-language meaning. Compare choices against that meaning; for an antonym, use its opposite.';
  if (q.category === 'Reading Comprehension') return 'Fast method: use a key word from the question to locate the relevant sentence. Read just that sentence and its neighbor, then verify that the choice does not add unsupported information.';
  if (q.category === 'Inductive Reasoning') return 'Fast method: check the difference row first. If it is not regular, check multiplication or alternating patterns. For letters, use alphabet positions instead of counting by eye.';
  // The Abstract Reasoning shortcut repeats the same feature-scan advice as its pre-answer hint, so omit it rather than show duplicate guidance.
  if (q.category === 'Abstract Reasoning') return null;
  if (q.category === 'Alphabetizing') return 'Fast method: compare only up to the first letter that differs. You do not need to read the rest of the word once the order is decided.';
  if (['Identifying Errors','Correct Usage','Wastong Gamit','Pagkilala sa mga Mali'].includes(q.category)) return 'Fast method: scan in a fixed order—subject–verb agreement, tense, pronouns, then word choice. This is faster than rereading the sentence without a plan.';
  if (['Single-Word Analogy','Double-Word Analogy'].includes(q.category)) return 'Fast method: turn the first pair into a short relationship sentence, then test each choice using exactly the same sentence.';
  if (q.category === 'Paragraph Development') return 'Fast method: identify whether the question asks for an opening, supporting detail, or conclusion. Eliminate sentences that perform the wrong job.';
  if (q.category === 'Mga Kawikaan') return 'Fast method: state the lesson in one simple sentence, then choose the option that matches that lesson without adding a new idea.';
  if (q.category === 'Philippine Constitution') return 'Fast method: match the key phrase in the question to the provision, branch, right, or constitutional body being described. Eliminate choices from unrelated articles or institutions.';
  if (q.category === 'Data Interpretation') return 'Fast method: identify the exact row and column asked for, then use only the figures needed for the calculation. This avoids unnecessary arithmetic.';
  return null;
}



function buildAdaptiveSet(pool: Question[], count: number, history: ProgressEntry[]): Question[] {
  const remaining = [...pool];
  const selected: Question[] = [];
  const topicStats = new Map<string, { attempts: number; correct: number }>();
  history.forEach(entry => {
    const key = entry.category;
    const current = topicStats.get(key) || { attempts: 0, correct: 0 };
    current.attempts += 1;
    if (entry.correct) current.correct += 1;
    topicStats.set(key, current);
  });

  const selectedByTopic = new Map<string, number>();
  while (remaining.length && selected.length < count) {
    const weights = remaining.map(q => {
      const stats = topicStats.get(q.category);
      const attempts = stats?.attempts || 0;
      const accuracy = attempts ? (stats?.correct || 0) / attempts : 0.65;
      let topicWeight = attempts < 3 ? 1.15 : accuracy < 0.5 ? 2.5 : accuracy < 0.65 ? 2.0 : accuracy < 0.8 ? 1.35 : 0.8;
      let difficultyWeight = 1;
      if (attempts >= 3) {
        if (accuracy < 0.5) difficultyWeight = q.difficulty === 'Easy' ? 1.8 : q.difficulty === 'Moderate' ? 1.1 : 0.55;
        else if (accuracy < 0.7) difficultyWeight = q.difficulty === 'Easy' ? 1.2 : q.difficulty === 'Moderate' ? 1.5 : 0.85;
        else difficultyWeight = q.difficulty === 'Hard' ? 1.55 : q.difficulty === 'Moderate' ? 1.2 : 0.7;
      }
      const alreadySelected = selectedByTopic.get(q.category) || 0;
      return Math.max(0.1, topicWeight * difficultyWeight / (1 + alreadySelected * 0.65));
    });
    const totalWeight = weights.reduce((sum, weight) => sum + weight, 0);
    let pick = Math.random() * totalWeight;
    let chosenIndex = weights.findIndex(weight => (pick -= weight) <= 0);
    if (chosenIndex < 0) chosenIndex = remaining.length - 1;
    const [chosen] = remaining.splice(chosenIndex, 1);
    selected.push(chosen);
    selectedByTopic.set(chosen.category, (selectedByTopic.get(chosen.category) || 0) + 1);
  }
  return selected;
}

function buildQuickBalancedSet(pool: Question[], history: ProgressEntry[]): Question[] {
  const quotas: Array<[string, number]> = [
    ['Numerical Ability', 3],
    ['Verbal Ability', 3],
    ['General Information', 2],
    ['Analytical Ability', 2]
  ];
  const chosen: Question[] = [];
  const used = new Set<string>();
  for (const [subject, quota] of quotas) {
    const subjectPool = pool.filter(q => q.subject === subject && !used.has(q.id));
    const batch = buildAdaptiveSet(subjectPool, Math.min(quota, subjectPool.length), history);
    batch.forEach(q => { chosen.push(q); used.add(q.id); });
  }
  if (chosen.length < 10) {
    const remainder = pool.filter(q => !used.has(q.id));
    const fill = buildAdaptiveSet(remainder, Math.min(10 - chosen.length, remainder.length), history);
    fill.forEach(q => { chosen.push(q); used.add(q.id); });
  }
  return chosen.sort(() => Math.random() - 0.5);
}

type ProgressEntry = { questionId?: string; subject: string; category: string; difficulty: string; correct: boolean; timestamp: number };
const PROGRESS_KEY = 'csc-ready-progress-v1';


function AbstractFigure({ token }: { token: string }) {
  const filled = token.startsWith('filled-');
  const raw = token.replace('filled-','');
  const size = raw.startsWith('small-') ? 7 : raw.startsWith('medium-') ? 12 : 17;
  const shape = raw.replace(/^(small|medium|large)-/,'');
  const common = { stroke:'#1d5944', strokeWidth:2.4, fill:filled?'#1d5944':'white', strokeLinejoin:'round' as const };
  if (['up','right','down','left'].includes(shape)) {
    const angle=({up:0,right:90,down:180,left:270} as Record<string,number>)[shape];
    return <svg className="pattern-art" viewBox="0 0 100 76"><g transform={`translate(50 38) rotate(${angle})`}><path d="M0 -25 L18 18 L0 10 L-18 18 Z" {...common}/></g></svg>;
  }
  if (shape.startsWith('diamond-')) {
    const direction=shape.split('-')[1], angle=({up:0,right:90,down:180,left:270} as Record<string,number>)[direction]||0;
    return <svg className="pattern-art" viewBox="0 0 100 76"><g transform={`translate(50 38) rotate(${angle})`}><path d="M0 -22 L18 0 L0 22 L-18 0 Z" {...common}/></g></svg>;
  }
  if (shape.startsWith('dots')) { const n=Number(shape.slice(4)); return <svg className="pattern-art" viewBox="0 0 100 76">{Array.from({length:n},(_,i)=><circle key={i} cx={50+((i%2)*2-1)*12} cy={38+(Math.floor(i/2)-0.5)*20} r="5" fill="#1d5944"/>)}</svg>; }
  if (shape.startsWith('squares')) { const n=Number(shape.slice(7)); return <svg className="pattern-art" viewBox="0 0 100 76">{Array.from({length:n},(_,i)=><rect key={i} x={50-(n*13)/2+i*13} y="26" width="10" height="10" fill="white" stroke="#1d5944" strokeWidth="2"/>)}</svg>; }
  return <svg className="pattern-art" viewBox="0 0 100 76"><g transform="translate(50 38)">{shape.includes('triangle')?<path d={`M0 ${-size} L${size} ${size} L${-size} ${size} Z`} {...common}/>:shape.includes('square')?<rect x={-size} y={-size} width={size*2} height={size*2} {...common}/>:shape.includes('diamond')?<path d={`M0 ${-size} L${size} 0 L0 ${size} L${-size} 0 Z`} {...common}/>:<circle r={size} {...common}/>}</g></svg>;
}


function MatrixFigure({ token }: { token: string }) {
  const parts = token.split('+');
  const drawShape = (part: string, i: number) => {
    if (/^\d+$/.test(part) || part === '?') return <text key={i} x="50" y="58" textAnchor="middle" fontSize="35" fill="#1d5944" fontWeight="600">{part}</text>;
    const stroke = { fill: 'none', stroke: '#1d5944', strokeWidth: 2.4, strokeLinejoin: 'round' as const };
    const shape = part.replace(/-up$|-down$/,'');
    const inverted = part.endsWith('-down');
    if (part.startsWith('dots')) {
      const count = Number(part.slice(4));
      const positions: Array<[number, number]> = [[50,38],[35,38],[65,38],[35,22],[65,54],[50,54]];
      return <g key={i}>{positions.slice(0, Math.min(6, count)).map(([x,y],j)=><circle key={j} cx={x} cy={y} r="4.5" fill="#1d5944"/>)}</g>;
    }
    if (part.startsWith('arrow-')) {
      const direction = part.slice(6);
      const angle = ({up:0,right:90,down:180,left:270} as Record<string,number>)[direction] ?? 0;
      return <g key={i} transform={`translate(50 38) rotate(${angle})`}><path d="M0 -25 L0 20 M-12 5 L0 20 L12 5" fill="none" stroke="#1d5944" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round"/></g>;
    }
    if (shape === 'dot') return <circle key={i} cx={50 + (i-1)*8} cy="38" r="5" fill="#1d5944"/>;
    if (shape === 'circle') return <circle key={i} cx="50" cy="38" r={parts.length>1?22:26} {...stroke}/>;
    if (shape === 'square') return <rect key={i} x="26" y="14" width="48" height="48" {...stroke}/>;
    if (shape === 'diamond') return <polygon key={i} points="50,12 82,38 50,64 18,38" {...stroke}/>;
    if (shape === 'triangle') return <polygon key={i} points={inverted?"20,18 80,18 50,64":"50,12 82,64 18,64"} {...stroke}/>;
    if (shape === 'pentagon') return <polygon key={i} points={inverted?"50,64 12,36 26,10 74,10 88,36":"50,10 88,36 74,66 26,66 12,36"} {...stroke}/>
    if (shape === 'hexagon') return <polygon key={i} points="50,9 80,23 80,53 50,67 20,53 20,23" {...stroke}/>;
    if (shape === 'hexagon') return <polygon key={i} points="50,9 80,23 80,53 50,67 20,53 20,23" {...stroke}/>;
    return null;
  };
  return <svg className="pattern-art matrix-figure" viewBox="0 0 100 76" role="img" aria-label={token}>{parts.map(drawShape)}</svg>;
}

function AbstractMatrix({ cells }: { cells: string[][] }) {
  return <div className="abstract-matrix">{cells.flatMap((row, r) => row.map((token, c) => <div className="matrix-cell" key={r + '-' + c}><MatrixFigure token={token}/></div>))}</div>;
}

function AbstractQuestionVisual({ q }: { q: Question }) {
  if (q.abstractMatrix) return <AbstractMatrix cells={q.abstractMatrix.cells}/>;
  if (q.abstractSeries) return <div className="abstract-sequence" aria-label="Figure series">
    {q.abstractSeries.sequence.map((token, i) => <Fragment key={i}><MatrixFigure token={token}/><span className="abstract-separator">→</span></Fragment>)}
    <span className="abstract-question-mark">?</span>
  </div>;
  if (q.abstractOddOneOut) return <div className="odd-one-out-grid">{q.abstractOddOneOut.tiles.map((token, i) => <div className="odd-one-out-tile" key={i}><b>{i+1}</b><MatrixFigure token={token}/></div>)}</div>;
  if (q.abstractVisual) return <div className="abstract-sequence">{q.abstractVisual.sequence.map((token,i)=><Fragment key={i}><AbstractFigure token={token}/>{i<q.abstractVisual!.sequence.length-1 && <span className="abstract-separator">→</span>}</Fragment>)}<span className="abstract-question-mark">?</span></div>;
  return <PatternArt id={q.id} large/>;
}

function AbstractAnswerVisual({ q, index }: { q: Question; index: number }) {
  if (q.abstractMatrix) return <MatrixFigure token={q.abstractMatrix.options[index] || 'circle'}/>;
  if (q.abstractSeries) return <MatrixFigure token={q.abstractSeries.options[index] || 'circle'}/>;
  if (q.abstractOddOneOut) return <span className="odd-answer-number">{index + 1}</span>;
  return <AbstractFigure token={q.abstractVisual?.options[index] || 'circle'}/>;
}

function PatternArt({ id, variant = 0, large = false }: { id: string; variant?: number; large?: boolean }) {
  const common = { fill: 'none', stroke: '#1d5944', strokeWidth: 2.5, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const };
  const symbol = (kind:number,x:number,y:number,scale=1) => {
    const r=10*scale;
    if(kind===0)return <circle cx={x} cy={y} r={r} {...common}/>;
    if(kind===1)return <path d={`M ${x} ${y-r} L ${x+r} ${y+r} L ${x-r} ${y+r} Z`} {...common}/>;
    if(kind===2)return <rect x={x-r} y={y-r} width={r*2} height={r*2} {...common}/>;
    return <path d={`M ${x} ${y-r} L ${x+r} ${y} L ${x} ${y+r} L ${x-r} ${y} Z`} {...common}/>;
  };
  if(id==='A201' || id==='A003') {
    if(large)return <svg className="pattern-art" viewBox="0 0 340 90" role="img" aria-label="Alternating shapes">{(id==='A003'?[0,1,0,1,0]:[1,0,1,0,1]).map((k,i)=><g key={i}>{symbol(k,28+i*58,42,1.25)}</g>)}<text x="318" y="52" fontSize="28" fill="#1d5944">?</text></svg>;
    return <svg className="pattern-art" viewBox="0 0 120 76" role="img" aria-label="Answer shape">{symbol((id==='A003'?[0,1,2,3]:[2,1,0,3])[variant],60,38,1.2)}</svg>;
  }
  if(id==='A202'||id==='A205'||id==='A004') {
    if(large) {
      const seq=id==='A202'?['↑','→','↓','←','↑']:(id==='A004'?['↑','→','↓']:['→','↓']);
      return <svg className="pattern-art" viewBox={id==='A202'?"0 0 330 90":"0 0 180 90"} role="img" aria-label="Arrow rotation sequence">{seq.map((v,i)=><text key={i} x={id==='A202'?30+i*55:40+i*75} y="59" textAnchor="middle" fontSize="42" fill="#1d5944">{v}</text>)}<text x={id==='A202'?300:170} y="60" fontSize="26" fill="#1d5944">?</text></svg>;
    }
    const arrows=id==='A202'?['↑','←','→','↓']:['↑','→','↓','←'];
    return <svg className="pattern-art" viewBox="0 0 100 80" role="img" aria-label="Arrow answer"><text x="50" y="58" textAnchor="middle" fontSize="58" fill="#1d5944">{arrows[variant]}</text></svg>;
  }
  if(id==='A203') {
    if(large)return <svg className="pattern-art" viewBox="0 0 300 90" role="img" aria-label="One circle, two circles, three circles, missing group">{[1,2,3].map((n,i)=><g key={n}>{Array.from({length:n},(_,j)=><circle key={j} cx={35+i*90+j*19} cy="42" r="7" fill="#1d5944"/>)}</g>)}<text x="285" y="52" fontSize="25" fill="#1d5944">?</text></svg>;
    const count=[1,2,4,5][variant];
    return <svg className="pattern-art" viewBox="0 0 120 76" role="img" aria-label={`${count} circles`}>{Array.from({length:count},(_,i)=><circle key={i} cx={18+(i%5)*21} cy={25+Math.floor(i/5)*25} r="7" fill="#1d5944"/>)}</svg>;
  }
  if(id==='A206') {
    const arrangements=[['white','white'],['green','green'],['green','white'],['white','green']];
    const draw=(arr:any[]) => <><rect x="0" y="0" width="24" height="24" fill={arr[0]==='green'?'#1d5944':'white'} stroke="#1d5944" strokeWidth="2"/><rect x="30" y="0" width="24" height="24" fill={arr[1]==='green'?'#1d5944':'white'} stroke="#1d5944" strokeWidth="2"/></>;
    if(large)return <svg className="pattern-art" viewBox="0 0 280 80" role="img" aria-label="Alternating filled and empty square pairs">{[2,3,2,3].map((v,i)=><g key={i} transform={`translate(${12+i*65},25)`}>{draw(arrangements[v])}</g>)}<text x="270" y="50" fontSize="24" fill="#1d5944">?</text></svg>;
    return <svg className="pattern-art" viewBox="0 0 120 76" role="img" aria-label="Square pair answer"><g transform="translate(30,25)">{draw(arrangements[variant])}</g></svg>;
  }
  if(id==='A204') {
    const pairs=['IJ','JK','KL','MN'];
    if(large)return <svg className="pattern-art" viewBox="0 0 280 80" role="img" aria-label="AB, DE, GH, missing letter pair"><text x="140" y="52" textAnchor="middle" fontSize="30" fontWeight="700" fill="#1d5944">AB　 DE　 GH　 ?</text></svg>;
    return <svg className="pattern-art" viewBox="0 0 120 76" role="img" aria-label="Letter pair answer"><text x="60" y="52" textAnchor="middle" fontSize="30" fontWeight="700" fill="#1d5944">{pairs[variant]}</text></svg>;
  }
  return <svg className="pattern-art" viewBox="0 0 120 76" role="img" aria-label="Abstract visual answer">{symbol(variant,60,38,1.2)}</svg>;
}

export default function Home() {
  const [mode, setMode] = useState<Mode>('home');
  const [tips, setTips] = useState(true);
  const [check, setCheck] = useState<CheckMode>('after');
  const [questionMode, setQuestionMode] = useState<QuestionMode>('quick');
  const [difficulty, setDifficulty] = useState('All');
  const [subject, setSubject] = useState('All');
  const [category, setCategory] = useState('All');
  const [count, setCount] = useState(20);
  const [items, setItems] = useState<Question[]>([]);
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [show, setShow] = useState(false);
  const [ai, setAi] = useState('');
  const [aiBusy, setAiBusy] = useState(false);
  const [saveStatus, setSaveStatus] = useState('');
  const [progress, setProgress] = useState<ProgressEntry[]>([]);
  const [progressReady, setProgressReady] = useState(false);
  const [resetNotice, setResetNotice] = useState('');
  const [aiProgressAnalysis, setAiProgressAnalysis] = useState('');
  const [aiProgressBusy, setAiProgressBusy] = useState(false);
  useEffect(() => {
    try {
      const saved = localStorage.getItem(PROGRESS_KEY);
      if (saved) setProgress(JSON.parse(saved) as ProgressEntry[]);
    } catch { setProgress([]); }
    setProgressReady(true);
  }, []);
  useEffect(() => {
    if (progressReady) localStorage.setItem(PROGRESS_KEY, JSON.stringify(progress));
  }, [progress, progressReady]);

  const resultSaved = useRef(false);
  const current = items[index];
  const score = items.reduce((n, q) => n + (answers[q.id] === q.answer ? 1 : 0), 0);
  const filtered = useMemo(() => questions.filter(q => (subject === 'All' || q.subject === subject) && (category === 'All' || q.category === category) && (difficulty === 'All' || q.difficulty === difficulty)), [subject, category, difficulty]);

  useEffect(() => {
    if (mode !== 'result' || resultSaved.current || items.length === 0) return;
    resultSaved.current = true;
    setSaveStatus('Saving your result…');
    setProgress(previous => [...previous, ...items.map(q => ({
      questionId: q.id, subject: q.subject, category: q.category, difficulty: q.difficulty,
      correct: answers[q.id] === q.answer, timestamp: Date.now()
    }))]);

    const subjectBreakdown = items.reduce<Record<string, { correct: number; total: number }>>((acc, q) => {
      if (!acc[q.subject]) acc[q.subject] = { correct: 0, total: 0 };
      acc[q.subject].total += 1;
      if (answers[q.id] === q.answer) acc[q.subject].correct += 1;
      return acc;
    }, {});
    fetch('/api/results', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ score, total_questions: items.length, answers, subject_breakdown: subjectBreakdown }) })
      .then(async response => { const data = await response.json(); if (!response.ok) throw new Error(data.error || 'Could not save result'); setSaveStatus('Result saved to your study history.'); })
      .catch(() => setSaveStatus('Result could not be saved. You can still review your answers.'));
  }, [mode, items, answers, score]);

  function start() {
    const pool = questionMode === 'simulation' || questionMode === 'quick' ? questions : (filtered.length ? filtered : questions);
    const sessionCount = questionMode === 'simulation' ? 150 : questionMode === 'quick' ? 10 : count;
    const seenIds = new Set(progress.map(entry => entry.questionId).filter((id): id is string => Boolean(id)));
    const unseenPool = pool.filter(q => !seenIds.has(q.id));
    const freshSet = questionMode === 'quick'
      ? buildQuickBalancedSet(unseenPool, progress)
      : buildAdaptiveSet(unseenPool, Math.min(sessionCount, unseenPool.length), progress);
    const freshIds = new Set(freshSet.map(q => q.id));
    const repeatPool = pool.filter(q => !freshIds.has(q.id));
    const repeatSet = buildAdaptiveSet(repeatPool, Math.max(0, sessionCount - freshSet.length), progress);
    const adaptiveSet = [...freshSet, ...repeatSet].slice(0, sessionCount);
    setItems(adaptiveSet);
    resultSaved.current = false; setSaveStatus('');
    setAnswers({}); setIndex(0); setShow(false); setMode('exam');
  }
  function pick(n: number) {
    if (!current) return;
    setAnswers(a => ({ ...a, [current.id]: n }));
    if (check === 'instant') setShow(true);
  }
  function next() {
    if (index < items.length - 1) { setIndex(i => i + 1); setShow(false); }
    else setMode('result');
  }
  async function analyzeProgress() {
    setAiProgressBusy(true); setAiProgressAnalysis('');
    try {
      const summary = categories.map(c => {
        const rows = progress.filter(p => p.subject === c.subject);
        return { subject: c.subject, attempts: rows.length, correct: rows.filter(p=>p.correct).length,
          topics: Array.from(new Set(rows.map(p=>p.category))).map(category => {
            const topicRows=rows.filter(p=>p.category===category);
            return { category, attempts: topicRows.length, correct: topicRows.filter(p=>p.correct).length,
              byDifficulty: ['Easy','Moderate','Hard'].map(difficulty => {
                const d=topicRows.filter(p=>p.difficulty===difficulty);
                return { difficulty, attempts:d.length, correct:d.filter(p=>p.correct).length };
              }) };
          }) };
      });
      const response=await fetch('/api/analyze-progress',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({summary})});
      const data=await response.json();
      if(!response.ok) throw new Error(data.error || 'AI analysis is unavailable.');
      setAiProgressAnalysis(data.analysis || 'No analysis was returned.');
    } catch (error) { setAiProgressAnalysis(error instanceof Error ? error.message : 'Could not analyze progress.'); }
    finally { setAiProgressBusy(false); }
  }

  async function askAI() {
    setAiBusy(true); setAi('');
    try {
      const r = await fetch('/api/generate', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ prompt: 'Teach me the following CSC reviewer topic: ' + (subject === 'All' ? 'Civil Service Exam Professional Level' : subject) + '. Explain from zero in very simple words. Define important terms, give practical examples, and show numbered steps. For English and Filipino grammar, teach parts of speech such as noun, pronoun, verb, adjective, adverb, preposition, and conjunction.' }) });
      const d = await r.json(); setAi(d.text || d.error || 'No response.');
    } catch { setAi('Could not connect. Please try again.'); }
    finally { setAiBusy(false); }
  }

  return (
    <main className="shell">
      <header className="top"><div className="brand"><span className="brandmark">C</span><div><b>CSC READY</b><small>PROFESSIONAL LEVEL REVIEWER</small></div></div><span className="pill">YOUR DAILY REVIEW</span></header>
      {mode === 'home' && <>
        <section className="hero"><div className="eyebrow">YOUR NEXT CHAPTER STARTS HERE</div><h1>Prepare with purpose.<br /><em>Pass with confidence.</em></h1><p>A simple, guided reviewer for the Civil Service Exam – Professional Level. Practice at your pace and learn from every answer.</p><div className="heroactions"><button className="primary" onClick={start}>Start practice <span>→</span></button><span className="muted">No question generation needed to begin.</span></div><div className="stats"><div><b>{questions.length}</b><small>QUESTIONS LOADED</small></div><div><b>4</b><small>MAIN SUBJECTS</small></div><div><b>{questions.length}</b><small>QUESTIONS LOADED</small></div></div></section>
        <section className="panel"><div className="sectionhead"><div><div className="eyebrow">CHOOSE HOW TO STUDY</div><h2>Question Mode</h2></div><span className="step">01 / 02</span></div><div className="mode-grid">
          <button type="button" className={questionMode === 'quick' ? 'mode-card active' : 'mode-card'} onClick={() => setQuestionMode('quick')}><b>Quick Practice</b><small>10 mixed questions for a short study session.</small></button>
          <button type="button" className={questionMode === 'topic' ? 'mode-card active' : 'mode-card'} onClick={() => setQuestionMode('topic')}><b>Topic Practice</b><small>Choose a subject, topic, difficulty, and question count.</small></button>
          <button type="button" className={questionMode === 'simulation' ? 'mode-card active' : 'mode-card'} onClick={() => setQuestionMode('simulation')}><b>CSC Simulation</b><small>150 mixed questions using the available question bank.</small></button>
        </div><div className="settings">
          <label>Subject<select value={subject} disabled={questionMode !== 'topic'} onChange={e => { setSubject(e.target.value); setCategory('All'); }}><option>All</option>{categories.map(c => <option key={c.subject}>{c.subject}</option>)}</select></label>
          <label>Topic<select value={category} disabled={questionMode !== 'topic'} onChange={e => setCategory(e.target.value)}><option value="All">All topics</option>{categories.filter(c => subject === 'All' || c.subject === subject).flatMap(c => c.items).map(item => <option key={item} value={item}>{item}</option>)}</select></label>
          <label>Difficulty<select value={difficulty} disabled={questionMode !== 'topic'} onChange={e => setDifficulty(e.target.value)}><option>All</option><option>Easy</option><option>Moderate</option><option>Hard</option></select></label>
          <label>Questions<select value={count} disabled={questionMode !== 'topic'} onChange={e => setCount(Number(e.target.value))}><option value="10">10 questions</option><option value="20">20 questions</option><option value="30">30 questions</option><option value={questions.length}>{questions.length} questions (all available)</option></select></label>
        </div><div className="options"><label className="toggle"><input type="checkbox" checked={tips} onChange={e => setTips(e.target.checked)} /><span className="switch" /><span><b>Tips & Tricks</b><small>Show a helpful solving tip with each question</small></span></label><div className="checkmode"><b>Check answers</b><div><label><input type="radio" checked={check === 'after'} onChange={() => setCheck('after')} /> After the exam</label><label><input type="radio" checked={check === 'instant'} onChange={() => setCheck('instant')} /> Immediately</label></div></div></div><p className="mode-note">{questionMode === 'quick' ? 'Quick Practice starts with 10 mixed questions.' : questionMode === 'simulation' ? 'CSC Simulation starts with 150 mixed questions. This is a practice simulation, not an official CSC test.' : 'Topic Practice uses the subject, topic, difficulty, and question count selected above.'}</p><button className="primary full" onClick={start}>Begin session <span>→</span></button></section>

        <section className="panel progress-panel">
          <div className="sectionhead"><div><div className="eyebrow">YOUR STUDY ANALYTICS</div><h2>Progress tracker</h2></div><button className="secondary reset-progress" onClick={() => { if (window.confirm('Reset all saved study progress on this browser? This cannot be undone.')) { setProgress([]); setResetNotice('Your progress has been reset.'); } }}>Reset progress</button></div>
          <p className="progress-intro">Adaptive practice is ON: each completed session influences the topics and difficulty you see next. Weak topics appear more often; as your accuracy improves, harder questions become more common.</p>
          <p className="progress-intro">Your strengths and improvement areas are calculated from your actual answered questions. Every answered question counts. The tracker compares your accuracy by subject and topic, and waits for enough attempts before labelling an area strong or weak.</p>
          {progress.length === 0 ? <div className="progress-empty">Complete a practice session to see your accuracy, strongest subjects, weak areas, and recommended next steps.</div> : <>
            <div className="progress-summary">
              <div><b>{progress.length}</b><small>QUESTIONS ATTEMPTED</small></div>
              <div><b>{Math.round(progress.filter(p=>p.correct).length/progress.length*100)}%</b><small>OVERALL ACCURACY</small></div>
              <div><b>{new Set(progress.map(p=>p.category)).size}</b><small>TOPICS PRACTICED</small></div>
            </div>
            <div className="progress-list">{categories.map(c => {
              const rows=progress.filter(p=>p.subject===c.subject);
              const correct=rows.filter(p=>p.correct).length;
              const pct=rows.length ? Math.round(correct/rows.length*100) : 0;
              const label=!rows.length?'Not enough data':rows.length<5?'Building data':pct>=80?'Strong':pct>=60?'Developing':'Needs practice';
              return <div className="progress-row" key={c.subject}><div className="progress-row-head"><b>{c.subject}</b><span>{rows.length ? `${pct}% · ${label} · ${rows.length} attempted` : 'Not attempted yet'}</span></div><div className="progress-track"><i style={{width:`${pct}%`}} /></div></div>;
            })}</div>
            <div className="progress-advice"><b>What to improve next</b><ul>{(() => {
              const cats = Array.from(new Set(progress.map(p=>p.category))).map(category => {
                const rows=progress.filter(p=>p.category===category);
                const weighted=rows.reduce((sum,p)=>sum+(p.correct?1:0),0)/rows.length;
                const difficultyRows=rows.filter(p=>p.difficulty==='Hard');
                return {category,rows:rows.length,accuracy:weighted,hard:difficultyRows.length,subject:rows[0].subject};
              }).filter(x=>x.rows>=2).sort((a,b)=>a.accuracy-b.accuracy);
              return cats.length ? cats.slice(0,3).map(x=><li key={x.category}><strong>{x.category}</strong>: {Math.round(x.accuracy*100)}% accuracy across {x.rows} attempts. {x.accuracy<.6?'Review the lesson, then retry similar questions.':'Keep practicing to make this skill consistent.'}</li>) : <li>Answer at least two questions in a topic to receive a more reliable recommendation.</li>;
            })()}</ul><small>Accuracy is calculated from your actual answers. AI recommendations interpret this data; they do not invent or change your scores.</small></div>
            <button className="secondary ai-progress-button" onClick={analyzeProgress} disabled={aiProgressBusy}>{aiProgressBusy?'Analyzing your results…':'Get AI study recommendations'}</button>
            {aiProgressAnalysis && <div className="airesult progress-ai" role="status">{aiProgressAnalysis}</div>}
          </>}
          {resetNotice && <p className="reset-notice" role="status">{resetNotice}</p>}
        </section>
        <section className="bottomgrid"><div className="panel subjects"><div className="eyebrow">WHAT YOU'LL REVIEW</div><h2>Four areas. One goal.</h2>{categories.map((c, i) => <div className="subjectrow" key={c.subject}><span className="subjectnum">0{i + 1}</span><div><b>{c.subject}</b><small>{c.items.join(' · ')}</small></div></div>)}</div><div className="panel tutor"><div className="eyebrow">NEED A LITTLE HELP?</div><h2>Learn it step by step.</h2><p>Ask the AI tutor to explain a topic from the beginning, with simple definitions, examples, and a solving method.</p><button className="secondary" onClick={askAI} disabled={aiBusy}>{aiBusy ? 'Preparing explanation…' : 'Explain a topic →'}</button>{ai && <div className="airesult">{ai}</div>}</div></section>
        <section className="panel lyqa-panel"><div className="eyebrow">SMARTER STUDY METHOD</div><h2>Learn the way Team Lyqa teaches.</h2><p>These practice tips are adapted in our own words from Team Lyqa’s public Civil Service review outline and test-preparation lessons.</p><div className="lyqa-points"><div><b>1. Translate the problem</b><small>Put word problems into simple everyday language first (“Tagalize it!”), then identify what is given and what is being asked.</small></div><div><b>2. Find the shortcut only after the rule</b><small>Learn the basic method, then use number patterns, fractions, percentages, ratios, or unit rates to solve faster.</small></div><div><b>3. Diagnose your weak topics</b><small>Practice, check your mistakes, and spend more time on the topics that slow you down.</small></div><div><b>4. Build speed gradually</b><small>Understand the solution first. Then repeat similar questions and practice managing your time.</small></div></div><p className="lyqa-links"><a href="https://teamlyqa.com/category/test-tips/" target="_blank" rel="noreferrer">Team Lyqa test-preparation tips ↗</a><span> · </span><a href="https://teamlyqa.com/wp-content/uploads/2018/06/Study-Guide-2025-1.pdf" target="_blank" rel="noreferrer">Team Lyqa review outline ↗</a></p></section>
        <section className="panel grammar-panel"><div className="eyebrow">QUICK GRAMMAR REFRESHER</div><h2>Basic English words you may have forgotten</h2><p className="grammar-intro">These are called parts of speech. Each type of word has a different job in a sentence.</p><div className="grammar-grid">{grammarBasics.map(([name, meaning, examples]) => <div className="grammar-card" key={name}><b>{name}</b><p>{meaning}</p><small>Examples: {examples}</small></div>)}</div><div className="grammar-example"><b>See the difference:</b><p>Alex <u>runs</u> quickly.</p><small>Alex = noun (person) · runs = verb (action) · quickly = adverb (how he runs)</small></div></section>
        <p className="footnote">This bank combines practice questions adapted from your uploaded reviewer with original practice items. It currently contains {questions.length} questions.</p>
      </>}
      {mode === 'exam' && current && <section className="exam"><div className="examtop"><button className="back" onClick={() => setMode('home')}>← Exit session</button><span className="pill">{current.subject}</span></div><div className="progresslabel"><span>QUESTION {index + 1} OF {items.length}</span><span>{Math.round((index + 1) / items.length * 100)}%</span></div><div className="progress"><i style={{ width: `${(index + 1) / items.length * 100}%` }} /></div><div className="qmeta"><span>{current.category}</span><span className="difficulty">{current.difficulty}</span></div>{current.category === 'Abstract Reasoning' && <section className="visual-question"><div className="visual-caption">{current.abstractOddOneOut ? 'VISUAL CLASSIFICATION · FIND THE ODD TILE' : current.abstractMatrix ? 'FIGURE MATRIX · FIND THE MISSING BOX' : 'FIGURE SERIES · FIND THE NEXT FIGURE'}</div><AbstractQuestionVisual q={current}/></section>}{current.category === 'Reading Comprehension' ? <div className="reading-layout"><div className="eyebrow">READING</div><h2>Read the passage carefully.</h2>{readingParts(current).passage && <div className="reading-passage">{readingParts(current).passage}</div>}<h3 className="reading-question-label">QUESTION</h3><h1 className="question">{readingParts(current).prompt}</h1></div> : <div className="question-content">{questionContent(current)}</div>}<div className={`choices ${current.category === 'Abstract Reasoning' ? 'visual-choices' : ''}`}>{current.choices.map((c, n) => <button key={n} className={`choice ${answers[current.id] === n ? 'selected' : ''} ${show && n === current.answer ? 'correct' : ''} ${show && answers[current.id] === n && n !== current.answer ? 'wrong' : ''}`} onClick={() => pick(n)}><span>{String.fromCharCode(65 + n)}</span>{current.category === 'Abstract Reasoning' ? <><AbstractAnswerVisual q={current} index={n}/><small>{String.fromCharCode(65+n)}. {c}</small></> : c}</button>)}</div>
        {tips && <section className="learningbox tipbox"><div className="learningheading"><b>TIP — HOW TO APPROACH IT</b><span>STRATEGY</span></div><p>{tipFor(current)}</p></section>}
        <section className="learningbox learnbox"><div className="learningheading"><b>LEARN — WHAT YOU NEED TO KNOW</b><span>BEGINNER LESSON</span></div><h3>{lessonFor(current).title}</h3><p>{lessonFor(current).body}</p>{lessonFor(current).example && <div className="lesson-example"><b>Example</b><p>{lessonFor(current).example}</p></div>}{lessonFor(current).remember && <p className="remember-line"><strong>Remember:</strong> {lessonFor(current).remember}</p>}</section>
        {mathGuideFor(current) && <section className="learningbox shortcutbox math-formula"><div className="learningheading"><b>FORMULA — WHAT TO USE</b><span>{mathGuideFor(current)!.title.toUpperCase()}</span></div><p><strong>Formula:</strong></p><pre>{mathGuideFor(current)!.formula}</pre><p><strong>What to look for:</strong> {mathGuideFor(current)!.clues}</p></section>}
        {show && <section className="learningbox solutionbox"><div className="learningheading"><b>SOLUTION — WHY THIS IS THE ANSWER</b><span>{answers[current.id] === current.answer ? 'CORRECT' : 'REVIEW'}</span></div><p className="answerline">{answers[current.id] === current.answer ? 'Correct answer!' : `Correct answer: ${String.fromCharCode(65 + current.answer)}. ${current.choices[current.answer]}`}</p><ol className="solution-steps">{stepsFor(current).map((step, i) => <li key={i}>{step}</li>)}</ol></section>}
        {show && shortcutFor(current) && <section className="learningbox shortcutbox"><div className="learningheading"><b>SHORTCUT — FASTER WAY</b><span>AFTER ANSWERING</span></div><p>{shortcutFor(current)}</p></section>}
        {tips && shortcutGuideFor(current) && <section className="learningbox shortcutbox"><div className="learningheading"><b>HINT — QUICK CLUE</b><span>BEFORE ANSWERING</span></div><p>{shortcutGuideFor(current)}</p></section>}
        <div className="examnav"><span>{Object.keys(answers).length} answered</span><button className="primary" disabled={answers[current.id] === undefined} onClick={() => check === 'instant' && !show ? setShow(true) : next()}>{check === 'instant' && !show ? 'Check answer' : index === items.length - 1 ? 'Finish session' : 'Next question →'}</button></div></section>}
      {mode === 'result' && <section className="panel result"><div className="eyebrow">SESSION COMPLETE</div><h1>Good work.<br /><em>Keep building momentum.</em></h1><div className="score"><b>{score}</b><span>/ {items.length}</span></div><p>You answered {score} correctly out of {items.length} questions ({Math.round(score / items.length * 100)}%).</p>{saveStatus && <p className="muted" role="status">{saveStatus}</p>}<div className="resultactions"><button className="primary" onClick={() => { setMode('home'); setSubject('All'); }}>Back to home</button><button className="secondary" onClick={start}>Try another session</button></div>{<div className="reviewsection"><div className="eyebrow">LEARN FROM EVERY QUESTION</div><h2>Answer review</h2>{items.map((q, i) => <article className="reviewcard" key={q.id}><div className="reviewmeta">QUESTION {i + 1} · {q.category}</div>{q.category === 'Abstract Reasoning' && <div className="review-visual"><div className="visual-caption">{q.abstractOddOneOut ? 'ODD ONE OUT' : q.abstractMatrix ? 'FIGURE MATRIX' : 'FIGURE SERIES'}</div><AbstractQuestionVisual q={q}/></div>}{q.category === 'Reading Comprehension' ? <div className="reading-layout review-reading"><div className="eyebrow">READING</div>{readingParts(q).passage && <div className="reading-passage">{readingParts(q).passage}</div>}<h4 className="reading-question-label">QUESTION</h4><h3>{readingParts(q).prompt}</h3></div> : q.category === 'Abstract Reasoning' ? <div className="review-question-content">{q.question}</div> : <div className="review-question-content">{questionContent(q)}</div>}<p className="reviewanswer">Your answer: {answers[q.id] === undefined ? 'Not answered' : `${String.fromCharCode(65 + answers[q.id])}. ${q.choices[answers[q.id]]}`}</p><p className="reviewanswer">Correct answer: {String.fromCharCode(65 + q.answer)}. {q.choices[q.answer]}</p>{q.choices.map((choice, choiceIndex) => <div className={choiceIndex === q.answer ? 'review-choice correct-choice' : answers[q.id] === choiceIndex ? 'review-choice wrong-choice' : 'review-choice'} key={choiceIndex}><b>{String.fromCharCode(65 + choiceIndex)}.</b> {q.category === 'Abstract Reasoning' ? <span className="review-visual-choice"><AbstractAnswerVisual q={q} index={choiceIndex}/><span>{choice}</span></span> : choice}{choiceIndex === q.answer ? ' ✓ Correct answer' : answers[q.id] === choiceIndex ? ' · Your answer' : ''}</div>)}{tips && <div className="reviewpart"><b>TIP — HOW TO APPROACH IT</b><p>{tipFor(q)}</p></div>}<div className="reviewpart"><b>LEARN — WHAT YOU NEED TO KNOW</b><h4>{lessonFor(q).title}</h4><p>{lessonFor(q).body}</p>{lessonFor(q).example && <p className="review-example">Example: {lessonFor(q).example}</p>}</div><div className="reviewpart"><b>SOLUTION — WHY THIS IS THE ANSWER</b><ol className="solution-steps">{stepsFor(q).map((step, j) => <li key={j}>{step}</li>)}</ol></div>{mathGuideFor(q) && <div className="reviewpart shortcut-review math-formula"><b>FORMULA — WHAT TO USE · {mathGuideFor(q)!.title.toUpperCase()}</b><p><strong>Formula:</strong></p><pre>{mathGuideFor(q)!.formula}</pre><p><strong>What to look for:</strong> {mathGuideFor(q)!.clues}</p></div>}{shortcutFor(q) && <div className="reviewpart shortcut-review"><b>SHORTCUT — FASTER WAY</b><p>{shortcutFor(q)}</p></div>}</article>)}</div>}</section>}
      <footer>CSC READY <span>·</span> Study consistently. Improve steadily.</footer>
    </main>
  );
}
