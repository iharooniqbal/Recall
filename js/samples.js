"use strict";
/* Sample decks. Generated from the CSV files in data/ by build.py. */
const SAMPLES = [
 {
  "name": "Maths formulas",
  "lang": "en-US",
  "csv": "Derivative of x^n,n·x^(n−1)\nDerivative of sin x,cos x\nDerivative of cos x,−sin x\nDerivative of e^x,e^x\nDerivative of ln x,1/x\nProduct rule,(fg)′ = f′g + fg′\nQuotient rule,(f/g)′ = (f′g − fg′) / g²\nChain rule,(f(g(x)))′ = f′(g(x))·g′(x)\nIntegral of x^n (n ≠ −1),x^(n+1)/(n+1) + C\nIntegral of 1/x,ln|x| + C\nQuadratic formula,x = (−b ± √(b² − 4ac)) / 2a\nSum of an arithmetic series,n/2 · (first + last)\n"
 },
 {
  "name": "Python basics",
  "lang": "en-US",
  "csv": "What does len([1, 2, 3]) return?,3\nWhat is a list comprehension?,A short way to build a list: [x*2 for x in nums]\nWhat does the keyword yield do?,Makes a function a generator that hands back values one at a time\nDifference between a list and a tuple?,Lists can change (mutable); tuples cannot (immutable)\nWhat does if __name__ == '__main__' do?,Runs the code only when the file is run directly and not when it is imported\nHow do you read a file safely?,with open('f.txt') as f: data = f.read()\nWhat is a decorator?,A function that wraps another function to add behaviour: @name\nWhat does Flask's @app.route do?,Maps a URL to a Python function\n"
 },
 {
  "name": "English to Urdu",
  "lang": "ur-PK",
  "csv": "water,پانی\nbook,کتاب\nfriend,دوست\nhouse,گھر\nsun,سورج\nmoon,چاند\nfood,کھانا\nschool,اسکول\nteacher,استاد\nthank you,شکریہ\n"
 }
];
