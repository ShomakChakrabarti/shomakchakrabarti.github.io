/* The sentences for translate.js, one list for each chapter.
   answer: the translation. test: easy numbers (for an equation they must fit the words).
   wrong: known mistakes, each with an explanation. */
var TR_DATA = {
1: ['Words into symbols', 'Translate each sentence. If your answer is not right, the page explains what it says instead.', [
  {field: 'school', words: 'There are eight times as many pupils as teachers.', names: {p: 'the number of pupils', t: 'the number of teachers'}, answer: 'p=8t', test: [{p: 80, t: 10}],
   wrong: [['t=8p', 'This follows the order of the words. With 10 teachers it gives 10 = 8p, so there would be about one pupil. The smaller number must be multiplied.'], ['p=t+8', 'This says eight more than, and not eight times as many.']],
   note: 'With 10 teachers there are 80 pupils, and 80 = 8 × 10. In words: “to get the pupils, take the teachers eight times.”'},
  {field: 'travel', words: 'Hiring a bicycle costs £7, plus £2 for each hour.', names: {h: 'the number of hours'}, ask: 'Write the cost in pounds.', answer: '7+2h', test: [{h: 3}],
   wrong: [['7h+2', 'You have exchanged the two numbers. The £7 is paid once. The £2 is paid for each hour.'], ['9h', 'This charges £9 for each hour. The £7 is paid only once, so it stands alone.'], ['2h', 'This is the cost of the hours. The fixed £7 is missing.']],
   note: 'The fixed amount stands alone. The word “each” has become a multiplication.'},
  {field: 'medicine', words: 'A bottle holds 120 ml, and the patient takes 5 ml a day.', names: {d: 'the number of days'}, ask: 'Write how much is left, in ml.', answer: '120-5d', test: [{d: 4}],
   wrong: [['5d', 'This is how much has been taken. The question asks how much is left.'], ['5d-120', 'The order is reversed. Begin with the full bottle and take away.'], ['120+5d', 'The amount falls each day, so we subtract.']],
   note: 'After 4 days there are 120 − 20 = 100 ml. Taking away becomes a minus sign.'},
  {field: 'law', words: 'You must be at least 18 years old.', names: {a: 'your age in years'}, answer: 'a>=18', test: [{a: 18}, {a: 30}],
   wrong: [['a>18', 'This leaves out a person who is exactly 18. “At least” includes the number itself.'], ['a<=18', 'This says at most 18. The word “least” can mislead us here. Test it with somebody who is 30.'], ['a=18', 'This allows only people who are exactly 18.']],
   note: '“At least 18” means 18 or more.'},
  {field: 'geography', maths: 'T = 12 − 0.6<i>h</i>', ask: 'T is the temperature in degrees. h is the height in hundreds of metres above a village. What does this say?', choices: [
    ['It is 12 degrees in the village, and it gets 0.6 degrees colder for every hundred metres we climb.', true],
    ['It is 0.6 degrees in the village, and it gets 12 degrees colder as we climb.', 'The number that stands alone, 12, is the temperature when h = 0.'],
    ['It gets 12 degrees colder for every hundred metres we climb.', 'The number that multiplies h is 0.6, so this is the change for each hundred metres.'],
    ['It is 12 degrees in the village, and it gets warmer as we climb.', 'The minus sign says that the temperature falls when h grows.']],
   note: 'The number that stands alone is the start. The number beside h is the change for each step.'},
  {field: 'sport', words: 'Maya scored five fewer points than twice Ben’s score.', names: {m: 'Maya’s score', b: 'Ben’s score'}, answer: 'm=2b-5', test: [{m: 15, b: 10}],
   wrong: [['m=5-2b', 'The words “five fewer than” turn the order around. Begin with twice Ben’s score, and then take away five.'], ['b=2m-5', 'This describes Ben’s score. The sentence is about Maya’s.'], ['m=2(b-5)', 'This takes five away before doubling. The sentence doubles first.']],
   note: 'If Ben has 10, then Maya has 20 − 5 = 15.'}
]],
2: ['Two statements at once', 'Write each statement as an equation. Then read what the meeting point says.', [
  {field: 'music', words: 'The choir has 40 singers, who are either adults or children.', names: {a: 'the number of adults', c: 'the number of children'}, answer: 'a+c=40', test: [{a: 25, c: 15}, {a: 10, c: 30}],
   wrong: [['a=c+40', 'This says that there are 40 more adults than children.'], ['ac=40', 'This multiplies the two numbers. The word “and” inside a total is an addition.']], note: 'The two groups together make 40.'},
  {field: 'cinema', words: 'Adults pay £9 and children pay £4. The cinema takes £310.', names: {a: 'the number of adults', c: 'the number of children'}, answer: '9a+4c=310', test: [{a: 30, c: 10}, {a: 10, c: 55}],
   wrong: [['a+c=310', 'This counts people. The £310 is money, so each person must be multiplied by a price.'], ['4a+9c=310', 'The two prices are exchanged.'], ['13(a+c)=310', 'This charges everybody £13.']], note: 'Each group brings in its number times its price.'},
  {field: 'internet', words: 'Company A charges £12 a month and £1 for each film. Company B charges £3 for each film and nothing else. They cost the same.', names: {f: 'the number of films in a month'}, answer: '12+f=3f', test: [{f: 6}],
   wrong: [['12f+1=3f', 'The £12 is paid once a month, and the £1 is paid for each film.'], ['12+f+3f=0', 'This adds the two companies together. “The same” is the verb =, between them.']], note: '“They cost the same” becomes the equals sign. The solution is f = 6, and both cost £18.'},
  {field: 'sport', words: 'A cyclist starts 100 metres ahead and rides at 5 metres a second.', names: {t: 'the time in seconds'}, ask: 'Write the distance from the starting line, in metres.', answer: '100+5t', test: [{t: 10}],
   wrong: [['100-5t', 'The cyclist rides forward, so the distance from the starting line grows.'], ['105t', 'The 100 metres are a head start. They are not ridden again in every second.'], ['5t', 'The head start of 100 metres is missing.']], note: 'The head start stands alone. The speed multiplies the time.'},
  {field: 'economics', maths: 'Q<sub>d</sub> = 80 − 2P,&ensp; Q<sub>s</sub> = 3P,&ensp; Q<sub>d</sub> = Q<sub>s</sub>', ask: 'P is a price in pounds. What does the last equation say?', choices: [
    ['At this price, people want to buy exactly as much as is offered.', true],
    ['The price is equal to the quantity.', 'Both sides are quantities. The price is the letter P inside them.'],
    ['Demand and supply are the same at every price.', 'The two formulas differ. They agree only at one price, P = 16.'],
    ['Buyers pay twice as much as sellers.', 'The subscripts d and s are name tags. Nothing here compares payments.']], note: 'Solving 80 − 2P = 3P gives P = 16 and a quantity of 48.'},
  {field: 'biology', maths: 'births = 200,&ensp; deaths = 0.1<i>N</i>,&ensp; 200 = 0.1<i>N</i>', ask: 'N is the number of deer in a forest. What does the last equation say?', choices: [
    ['Births and deaths balance, so the number of deer stays the same.', true],
    ['There are 200 deer.', '200 is the number of births each year. The equation gives N = 2000.'],
    ['One tenth of the births die.', 'The deaths are one tenth of N, the number of deer.'],
    ['The number of deer grows by 200 a year.', 'It would grow by 200 only if there were no deaths.']], note: 'The balance is at N = 2000 deer.'}
]],
3: ['Functions and graphs', 'Say what depends on what.', [
  {field: 'language', words: 'A learner knows 150 words and learns 20 more each week.', names: {w: 'the number of weeks'}, ask: 'Write the number of words after w weeks.', answer: '150+20w', test: [{w: 2}],
   wrong: [['170w', 'The 150 words are known once. They are not learned again each week.'], ['150w+20', 'The two numbers are exchanged. The number for each week is 20.'], ['20w', 'The 150 words at the start are missing.']], note: 'The start is the intercept. The change for each week is the slope.'},
  {field: 'environment', words: 'A glacier is 800 metres long and loses 15 metres a year.', names: {t: 'the time in years'}, ask: 'Write its length after t years.', answer: '800-15t', test: [{t: 10}],
   wrong: [['800+15t', 'It loses length, so the slope is negative.'], ['15t', 'This is the length that has been lost.']], note: 'The slope is −15 metres a year.'},
  {field: 'medicine', maths: 'D(6) = 20', ask: 'D(t) is the amount of a drug in the blood, in mg, t hours after a pill. What does this say?', choices: [
    ['Six hours after the pill there are 20 mg in the blood.', true],
    ['After 20 hours there are 6 mg in the blood.', 'The input is in the brackets. Here it is the time, 6 hours.'],
    ['The drug falls by 20 mg in 6 hours.', 'One value says where we are. It does not say how much has changed.'],
    ['Six pills contain 20 mg.', 'The input t is a time, and not a number of pills.']], note: 'Brackets hold the input. The other side of the equals sign is the output.'},
  {field: 'photography', words: 'The area of a square print is the side times itself.', names: {s: 'the length of the side in cm'}, ask: 'Write the area.', answer: 's^2', test: [{s: 5}],
   wrong: [['2s', 'This doubles the side. “Times itself” is a power: a side of 5 gives 25, and not 10.'], ['4s', 'This is the distance around the square.']], note: 'We say “s squared”. The name comes from this shape.'},
  {field: 'theatre', words: 'If a ticket costs p pounds, then 200 − 10p people come. The income is the price times the number of people.', names: {p: 'the price in pounds'}, ask: 'Write the income.', answer: 'p(200-10p)', test: [{p: 5}],
   wrong: [['200-10p', 'This is the number of people. Multiply it by the price.'], ['p*200-10p', 'The price must multiply the whole bracket, and not only the 200.'], ['p+200-10p', 'The income is a product. “Times” is a multiplication.']], note: 'You may also write 200p − 10p². It is the same function in another form.'},
  {field: 'psychology', maths: 'slope &gt; 0 at first, and slope &lt; 0 later', ask: 'The graph shows test results (upwards) against stress (to the right). What does it say?', choices: [
    ['A little stress helps, but too much stress harms.', true],
    ['The more stress, the better the result.', 'This is true only for the first part. Later the slope is negative.'],
    ['Stress makes no difference.', 'This would be a slope of zero everywhere.'],
    ['Results fall at first and then recover.', 'The signs are the other way round. The graph rises first.']], note: 'A positive slope says “rises”, and a negative slope says “falls”.'}
]],
4: ['Percentages', 'Turn each change into a multiplier.', [
  {field: 'housing', words: 'The rent goes up by 8%.', names: {r: 'the old rent'}, ask: 'Write the new rent.', answer: '1.08r', test: [{r: 100}],
   wrong: [['0.08r', 'This is only the increase. The old rent must be paid as well.'], ['r+8', 'This adds £8. We need 8% of the rent, which depends on r.'], ['1.8r', 'This is a rise of 80%. Eight per cent is 0.08.'], ['r+0.08', 'This adds eight pence. The 8% must be 8% of r.']], note: '100% + 8% = 108%, so the multiplier is 1.08.'},
  {field: 'environment', words: 'The forest loses 5% of its area.', names: {A: 'the old area'}, ask: 'Write the new area.', answer: '0.95A', test: [{A: 100}],
   wrong: [['0.05A', 'This is the part that is lost.'], ['A-5', 'This takes away 5 units of area. We need 5% of A.'], ['0.5A', 'This loses half. Five per cent is 0.05.'], ['A-0.05', 'The 5% must be 5% of A.']], note: '95% is left, so the multiplier is 0.95.'},
  {field: 'shopping', words: 'After a discount of 20% the shoes cost £48.', names: {x: 'the old price in pounds'}, answer: '0.8x=48', test: [{x: 60}],
   wrong: [['0.2x=48', 'This says that the discount was £48. The £48 is what remains, which is 80%.'], ['1.2x=48', 'A discount lowers the price, so the multiplier is below 1.'], ['x-20=48', 'The discount is 20% of the old price, and not £20.'], ['x=0.8*48', 'This takes 20% off the new price. The 20% was taken from the old price.']], note: 'The old price was 48 / 0.8 = 60 pounds.'},
  {field: 'education', words: 'The number of students rises by 10%, and in the next year it falls by 10%.', names: {n: 'the number at the start'}, ask: 'Write the number at the end.', answer: '1.1*0.9n', test: [{n: 100}],
   wrong: [['n', 'The fall is taken from a larger number than the rise. Start with 100 and follow it through both years.'], ['1.1n', 'The second year is missing.']], note: 'The result is 0.99n, which is a fall of 1%.'},
  {field: 'politics', maths: '30% → 36%', ask: 'This is the share of votes for a party in two elections. Which sentence is right?', choices: [
    ['The share rose by 6 percentage points, which is a rise of 20%.', true],
    ['The share rose by 6%.', 'The gap is 6 points. Compared with the start of 30, it is 6/30 = 20%.'],
    ['The share rose by 20 percentage points.', 'The gap between 30 and 36 is 6 points.'],
    ['The share rose by 36%.', '36% is the new level, and not the change.']], note: 'Points are a difference. Per cent is a comparison with the start.'},
  {field: 'sport', maths: '0.97<i>t</i>', ask: 't is last year’s time in a race. What does this say about this year’s time?', choices: [
    ['It is 3% shorter.', true], ['It is 97% shorter.', '97% of the old time is left. Only 3% is gone.'], ['It is 3 seconds shorter.', 'A multiplier gives a percentage, and not a number of seconds.'], ['It is 3% longer.', 'A multiplier below 1 makes the number smaller.']], note: 'Compare the multiplier with 1. The gap is the percentage change.'}
]],
5: ['Elasticity', 'The response goes on top of the fraction, and the cause goes below.', [
  {field: 'transport', words: 'Fares rise by 10%, and journeys fall by 4%.', names: {}, ask: 'Write the elasticity of journeys with respect to fares. You may write a fraction.', answer: '-4/10', test: [{}],
   wrong: [['4/10', 'The size is right. The two changes have opposite signs.'], ['-10/4', 'The fraction is upside down. The response is the number of journeys.'], ['10/4', 'The fraction is upside down, and the sign is missing.']], note: 'The elasticity is −0.4. When fares rise by 1%, journeys fall by about 0.4%.'},
  {field: 'farming', words: 'The harvest changes by 0.3 times the percentage change in rain.', names: {h: 'the percentage change in the harvest', r: 'the percentage change in rain'}, answer: 'h=0.3r', test: [{h: 3, r: 10}],
   wrong: [['r=0.3h', 'The roles are exchanged. The harvest is the response.'], ['h=r+0.3', 'The word “times” is a multiplication.']], note: 'The elasticity is 0.3. Rain is the cause and the harvest is the response.'},
  {field: 'health', words: 'The elasticity of cigarette sales with respect to their price is −0.4. The price rises by p per cent.', names: {p: 'the percentage rise in the price'}, ask: 'Write the percentage change in sales.', answer: '-0.4p', test: [{p: 10}],
   wrong: [['0.4p', 'The size is right. Sales fall when the price rises, so keep the minus sign.'], ['p/(-0.4)', 'The elasticity is the response divided by the cause. To find the response, multiply.'], ['p-0.4', 'The elasticity multiplies the change in the price.']], note: 'If the price rises by 10%, sales fall by about 4%.'},
  {field: 'museums', maths: 'E = −1.6', ask: 'E is the elasticity of visits with respect to the ticket price. What happens if the price rises a little?', choices: [
    ['Visits fall by a larger percentage, so the money taken falls.', true], ['Visits fall by a smaller percentage, so the money taken rises.', 'This is true when the size of E is below 1. Here it is 1.6.'],
    ['Visits rise by 1.6%.', 'The minus sign says that visits fall when the price rises.'], ['Visits fall by 1.6 people for each pound.', 'An elasticity compares percentages. It has no units.']], note: 'A size above 1 is called elastic.'},
  {field: 'biology', maths: 'E = 0.75', ask: 'E is the elasticity of an animal’s energy use with respect to its mass. What does this say?', choices: [
    ['An animal that is 1% heavier uses about 0.75% more energy.', true], ['An animal uses 75% of its mass as energy.', 'An elasticity compares two percentage changes, and not two amounts.'],
    ['A heavier animal uses less energy.', 'E is positive, so energy use rises with mass.'], ['An animal that is 1 kg heavier uses 0.75 units more energy.', 'This would be a slope. An elasticity uses percentages.']], note: 'Energy use rises with mass, but less than in proportion.'}
]],
6: ['The language of change', 'A derivative is a sentence about how fast something changes.', [
  {field: 'baking', words: 'Making 20 loaves costs £50, and making 21 loaves costs £52.', names: {}, ask: 'Write the marginal cost of loaf 21, in pounds.', answer: '52-50', test: [{}],
   wrong: [['52/21', 'This is the average cost of a loaf. The marginal cost is what one more loaf adds.'], ['52', 'This is the total cost.']], note: 'One more loaf adds £2.'},
  {field: 'physics', words: 'The distance is 3t², measured in metres.', names: {t: 'the time in seconds'}, ask: 'Write the speed at time t, which is the derivative.', answer: '6t', test: [{t: 2}],
   wrong: [['3t^2', 'This is the distance itself. The speed is how fast it changes.'], ['3t', 'Multiply by the power. The derivative of t² is 2t.'], ['6t^2', 'The power also falls by one.'], ['2t', 'The factor 3 stays.']], note: 'At two seconds the speed is 12 metres a second.'},
  {field: 'medicine', maths: 'T′(4) = −0.5', ask: 'T(h) is a patient’s temperature in degrees, h hours after a medicine. What does this say?', choices: [
    ['After four hours the temperature is falling at half a degree an hour.', true], ['After four hours the temperature is −0.5 degrees.', 'This would be T(4). The mark in T′ says “how fast it changes”.'],
    ['The temperature has fallen by half a degree in four hours.', 'The derivative is the rate at that moment, and not the total change.'], ['The temperature will stop falling after half an hour.', 'The value −0.5 is a rate in degrees an hour, and not a time.']], note: 'The brackets give the moment. The sign gives the direction.'},
  {field: 'news', maths: 'slope &gt; 0, and the slope is getting smaller', ask: 'The graph shows prices against time. Which headline fits?', choices: [
    ['Prices are still rising, but more slowly', true], ['Prices are falling', 'The slope is positive, so prices go up.'], ['Prices are rising faster and faster', 'Then the slope would be getting larger.'], ['Prices have stopped changing', 'Then the slope would be zero.']], note: 'The sign of the slope and the change in the slope are two different facts.'},
  {field: 'economics', words: 'One more unit brings in exactly as much as it costs.', names: {R: 'marginal revenue', C: 'marginal cost'}, answer: 'R=C', test: [{R: 8, C: 8}],
   wrong: [['R>C', 'This says that one more unit still brings in more than it costs. Then it would be worth making.'], ['R+C=0', '“As much as” is the verb =, between the two.']], note: 'At this point there is no reason to make more, and no reason to make less.'},
  {field: 'gardening', words: 'A bed is x metres wide and 20 − 2x metres long. Its area is the width times the length.', names: {x: 'the width in metres'}, ask: 'Write the derivative of the area with respect to x.', answer: '20-4x', test: [{x: 3}],
   wrong: [['x(20-2x)', 'This is the area. Now find how fast it changes with x.'], ['20-2x', 'Expand the area first: 20x − 2x². The derivative of 2x² is 4x.'], ['-2', 'This is the derivative of the length. The area is a product of two things that change.']], note: 'It is zero at x = 5, where the area is largest.'}
]],
7: ['Growth and time', 'Listen for the difference between adding and multiplying. Write a power with ^.', [
  {field: 'savings', words: 'An account starts with £300 and grows by 4% a year.', names: {t: 'the number of years'}, ask: 'Write the amount after t years.', answer: '300*1.04^t', test: [{t: 2}],
   wrong: [['300+12t', 'This adds £12 every year. After the first year the 4% is taken from a larger amount.'], ['300*1.04t', 'This multiplies by t. The multiplier must be used t times, so t is a power.'], ['300*0.04^t', 'This keeps only 4% each year. The multiplier is 1.04.'], ['300*1.4^t', 'This is growth of 40%.']], note: 'The same percentage each time means the same multiplier each time.'},
  {field: 'reading', words: 'A shelf holds 60 books, and 5 are added each month.', names: {m: 'the number of months'}, ask: 'Write the number of books after m months.', answer: '60+5m', test: [{m: 4}],
   wrong: [['60*5^m', 'This multiplies by five each month. The sentence adds five.'], ['60*1.05^m', 'This grows by 5%. The sentence adds five books.'], ['65m', 'The 60 books are there once, at the start.']], note: 'The same amount each time means adding.'},
  {field: 'biology', words: 'There are 50 bacteria, and their number doubles every hour.', names: {h: 'the number of hours'}, ask: 'Write the number after h hours.', answer: '50*2^h', test: [{h: 3}],
   wrong: [['100h', 'This adds 100 every hour. Doubling multiplies.'], ['50*h^2', 'The hours count how many times we double, so h is the power and 2 is the base.'], ['100^h', 'Only the 2 is raised to the power. The 50 is the start.'], ['50+2h', 'This adds two each hour.']], note: 'After three hours there are 50 × 8 = 400.'},
  {field: 'medicine', words: 'A dose of 80 mg halves every hour.', names: {t: 'the number of hours'}, ask: 'Write the amount after t hours.', answer: '80*0.5^t', test: [{t: 2}],
   wrong: [['80-40t', 'This takes away 40 mg each hour. After two hours nothing would be left. Half of what remains is taken each time.'], ['80*2^t', 'This doubles every hour.'], ['80/(2t)', 'The number 2 must be used t times as a divisor. This is a power.'], ['40t', 'After zero hours there should be 80 mg.']], note: 'You may also write 80/2^t.'},
  {field: 'news', maths: '1.02<sup>12</sup> ≈ 1.268', ask: 'A debt grows by 2% each month. What does this say?', choices: [
    ['In a year the debt grows by about 26.8%.', true], ['In a year the debt grows by 24%.', 'This adds the twelve rates. Each month’s interest is also charged on earlier interest.'],
    ['After a year the debt is 12.68 times as large.', 'The multiplier for the year is 1.268.'], ['The debt grows by 1.268% a month.', 'The power 12 has already taken us to a full year.']], note: 'The gap between the multiplier and 1 is the yearly growth.'},
  {field: 'music', maths: 'log<sub>2</sub> 8 = 3', ask: 'Each octave doubles the frequency of a note. What does this say?', choices: [
    ['To make the frequency 8 times as large, we go up 3 octaves.', true], ['To make the frequency 3 times as large, we go up 8 octaves.', 'The logarithm is the number of doublings. Here it is 3.'],
    ['Eight octaves make the frequency 2 times as large.', 'One octave is enough for this.'], ['The frequency rises by 3.', 'A logarithm counts how many times we multiply, and not an amount that is added.']], note: 'A logarithm asks: “to what power?”'}
]],
8: ['Data and evidence', 'Say what the numbers show, and no more.', [
  {field: 'sport', words: 'The mean of three scores is their total divided by three.', names: {a: 'the first score', b: 'the second score', c: 'the third score'}, ask: 'Write the mean.', answer: '(a+b+c)/3', test: [{a: 2, b: 4, c: 9}],
   wrong: [['a+b+c/3', 'Only c is divided by 3 here. Put the total in brackets.'], ['a+b+c', 'This is the total. Now divide it.'], ['3(a+b+c)', 'Divide by three, and do not multiply.']], note: 'The brackets say: add first, and then divide.'},
  {field: 'housing', words: 'The predicted rent is £250, plus £9 for each square metre.', names: {x: 'the size in square metres'}, ask: 'Write the predicted rent.', answer: '250+9x', test: [{x: 40}],
   wrong: [['250x+9', 'The two numbers are exchanged. The £9 belongs to each square metre.'], ['259x', 'The £250 is counted once.']], note: 'A regression line is a sentence of this kind. It predicts an average, and not each flat.'},
  {field: 'health', maths: 'blood pressure = 100 + 0.5 × age', ask: 'This line was fitted to data on 2000 adults. Which sentence do the data allow?', choices: [
    ['In this group, people who are one year older tend to have a blood pressure that is about 0.5 higher.', true], ['Your blood pressure will rise by 0.5 this year.', 'The line compares different people. It does not follow one person through time.'],
    ['Everybody aged 40 has a blood pressure of 120.', 'The line gives the typical value. Real people lie above and below it.'], ['A newborn baby has a blood pressure of 100.', 'The data are about adults. The line should not be used far outside them.']], note: 'Name the group, use “tend to”, and give the units.'},
  {field: 'school', maths: 'r = 0.8', ask: 'r is the correlation between shoe size and reading level among children aged 4 to 11. What does it say?', choices: [
    ['Children with larger feet tend to read better. Age may explain both.', true], ['Large feet help children to read.', 'A correlation shows that two things go together. It does not show a cause.'],
    ['80% of the children read well.', 'A correlation is not a percentage of people.'], ['Reading makes feet grow.', 'This is also a claim about a cause.']], note: 'Ask what else could lie behind both quantities.'},
  {field: 'medicine', maths: 'P(ill | positive)', ask: 'Which question does this symbol ask?', choices: [
    ['Among people who test positive, what share is ill?', true], ['Among people who are ill, what share tests positive?', 'This is P(positive | ill). The group stands after the line.'],
    ['What share of all people is ill and tests positive?', 'The line | means “given”. It limits the question to people who tested positive.'], ['Is the test positive for everybody who is ill?', 'The symbol is a number between 0 and 1, and not a yes or no.']], note: 'Read the line | as “given that”. What follows it is the group.'},
  {field: 'statistics', words: 'How far is the value from the mean? Square this distance.', names: {x: 'the value', m: 'the mean'}, answer: '(x-m)^2', test: [{x: 7, m: 4}],
   wrong: [['x-m^2', 'Only m is squared here. Put the distance in brackets.'], ['x^2-m^2', 'This squares each number first. The distance must be found first.'], ['x-m', 'This is the distance. Now square it.']], note: 'The average of these squares is the variance.'}
]],
9: ['Many variables', 'Name what changes, and name what is held still.', [
  {field: 'events', words: 'A party costs £15 for each guest and £40 for each hour of music.', names: {g: 'the number of guests', h: 'the number of hours'}, ask: 'Write the cost.', answer: '15g+40h', test: [{g: 10, h: 2}],
   wrong: [['55(g+h)', 'Guests and hours have different prices.'], ['40g+15h', 'The two prices are exchanged.'], ['15g*40h', 'The two costs are added, and not multiplied.']], note: 'Each quantity is multiplied by its own price.'},
  {field: 'geometry', words: 'The area of a rectangle is its length times its width.', names: {x: 'the length', y: 'the width'}, ask: 'Write the area.', answer: 'xy', test: [{x: 3, y: 4}],
   wrong: [['x+y', 'This adds the two sides.'], ['2x+2y', 'This is the distance around the rectangle.']], note: 'Here the effect of one more metre of length depends on the width.'},
  {field: 'geometry', words: 'Hold the width still. How fast does the area xy grow with the length?', names: {x: 'the length', y: 'the width'}, ask: 'Write the partial derivative with respect to x.', answer: 'y', test: [{x: 3, y: 4}],
   wrong: [['x', 'This is the derivative with respect to y. Here x changes and y is frozen.'], ['1', 'With y frozen at 4 the area is 4x, and its slope is 4.'], ['xy', 'This is the area itself.'], ['x+y', 'Only one variable may change at a time.']], note: 'If the width is 4, each extra metre of length adds 4 square metres.'},
  {field: 'time', words: 'You have 12 hours for reading and sport together, and you use all of them.', names: {r: 'the hours of reading', s: 'the hours of sport'}, answer: 'r+s=12', test: [{r: 5, s: 7}, {r: 10, s: 2}],
   wrong: [['r=s+12', 'This says that reading takes 12 hours more than sport.'], ['rs=12', 'The hours are added, and not multiplied.'], ['r+s<=12', 'This allows some time to be left over. The sentence says that all of it is used.']], note: 'A limit is an equation that every choice must satisfy.'},
  {field: 'weather', maths: '∂W/∂v = −0.3', ask: 'W(T, v) is how cold it feels at temperature T and wind speed v, in km/h. What does this say?', choices: [
    ['If the temperature stays the same, one more km/h of wind makes it feel about 0.3 degrees colder.', true], ['If the wind stays the same, one degree less makes it feel 0.3 degrees colder.', 'The letter below is v, so the wind changes and the temperature is frozen.'],
    ['It feels like −0.3 degrees.', 'This would be W itself. The symbol ∂ speaks about change.'], ['Wind and temperature fall together.', 'In a partial derivative only one variable changes.']], note: 'The curved ∂ says that the other variables are held still.'},
  {field: 'farming', maths: '∂H/∂f &gt; 0, but profit falls', ask: 'H is the harvest, and f is the amount of fertiliser. What does this say?', choices: [
    ['More fertiliser still raises the harvest, but the extra harvest is worth less than the extra fertiliser costs.', true], ['More fertiliser lowers the harvest.', 'The sign of ∂H/∂f is positive, so the harvest rises.'],
    ['The farmer should use as much fertiliser as possible.', 'The profit falls, so the last amount was too much.'], ['Fertiliser has no effect.', 'Then the derivative would be zero.']], note: 'The largest harvest and the best choice are different things.'}
]]
};
