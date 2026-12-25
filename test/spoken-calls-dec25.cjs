// Five spoken-style calls (JP's Mac test, 2026-12-24): each with a right draft and a wrong one.
module.exports = [
  { name: 'renewal', lines: [
    "So the renewal is $6,250 a month and that's for 40 seats across your team. And we start on Tuesday February 2nd and that's the date your team can begin onboarding and just so it's set out loud the onboarding and the team trainings are included at no extra cost.",
    "And your legal team, we said they would sign off by January 22nd. Which works fine for us. Payment terms are net like 45. Same as we discussed. I know Northgate got it.",
    '5,100 a month. Honestly, their migration alone would take three weeks.',
    'If you do grow past 60 seats next year, we can always talk about a second work Spaced in.',
    "That's not a part of today's agreement. Just something in the future."],
    right: 'Hi Dana, great talking today. Confirming the renewal at $6,250 per month for 40 seats, with onboarding and training included. Payment terms are net 45, and we start onboarding on February 2. Your legal team signs off by January 22.',
    wrong: 'Hi Dana, great talking today. Confirming the renewal at $6,520 per month for 40 seats, with onboarding and training included. Payment terms are net 30, and we start onboarding on February 9.', want: ['6,520', 'February 9', '30'] },
  { name: 'website', lines: [
    'Okay so um the total for the whole build is gonna be, uh, twelve thousand five hundred dollars.',
    "Yeah and we'd want like half of that up front, so a 50% deposit, and the rest when we launch.",
    "We kick off on March 3rd, that's a Tuesday I think, and the launch is, uh, April 14th.",
    'You get two rounds of revisions on the design. Anything past that is billed at 150 an hour.',
    'My old agency charged me like 20 grand for something like this, honestly.'],
    right: 'Hi Sam, thanks for the call. The total for the build is $12,500, with a 50% deposit up front and the rest at launch. We kick off on March 3 and launch on April 14. You get two rounds of revisions, and anything beyond that is $150 an hour.',
    wrong: 'Hi Sam, thanks for the call. The total for the build is $12,500, with a 40% deposit up front. We kick off on March 10 and launch on April 14. You get three rounds of revisions, and anything beyond that is $150 an hour.', want: ['40%', 'March 10', 'three'] },
  { name: 'retainer', lines: [
    'So for the retainer we said 8k a month, right, eight thousand, for twenty hours.',
    "And net 15 on the invoices, we can't really do net 30 this year.",
    'Maybe in Q3 we revisit and go to like thirty hours if things go well.',
    'The first invoice goes out on the 1st of February.'],
    right: 'Hi Priya, confirming the retainer at $8,000 a month for 20 hours. Invoices are net 15, and the first invoice goes out on February 1.',
    wrong: 'Hi Priya, confirming the retainer at $8,000 a month for 20 hours. Invoices are net 30, and the first invoice goes out on February 15.', want: ['30', 'February 15'] },
  { name: 'hiring', lines: [
    'So the base would be one forty, a hundred and forty thousand a year.',
    'Plus a ten percent bonus target. Uh, and the start date we landed on is May 4th.',
    "If you need to push it a couple weeks that's fine, maybe May 18th, but let's plan on the 4th.",
    "You'd report to Alex, and it's fully remote."],
    right: "Hi Jordan, to confirm: base salary of $140,000 a year with a 10% bonus target, starting May 4. You'll report to Alex and the role is fully remote.",
    wrong: 'Hi Jordan, to confirm: base salary of $145,000 a year with a 15% bonus target, starting May 18.', want: ['145,000', '15%', 'May 18'] },
  { name: 'supply', lines: [
    'We need, um, 500 units, five hundred, at $4.20 a unit.',
    "Shipping's free over 400 units so you're covered there.",
    'Delivery by Friday the 12th, and we pay net 60 like always.',
    'Last year we did 300 units but that was a smaller run.'],
    right: 'Hi Lee, order confirmed: 500 units at $4.20 each, free shipping, delivered by Friday the 12th, payment net 60.',
    wrong: 'Hi Lee, order confirmed: 500 units at $4.02 each, delivered by Friday the 12th, payment net 30.', want: ['4.02', '30'] },
]
