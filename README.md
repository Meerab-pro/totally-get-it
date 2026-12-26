# I Totally Get It

**You know how a bicycle works. Right? Build one, ride it, and find out.**

**Live website:** https://meerab-pro.github.io/totally-get-it/

## The problem

Students often feel they understand something until they have to use it. Reading and nodding feels like learning. Then the exam comes. Scientists call this the illusion of explanatory depth.

This app lets you find out what you don't understand in about 30 seconds, in a funny way, before an exam does it for you. It is for students aged about 11 to 18, and for teachers who want a good first 5 minutes of a lesson.

## How to use it

1. Say how well you know how a bicycle works, from 1 to 10.
2. Build one. Tap two dots to join them. Add the chain. Press **Ride it**.
3. See how long it lasts, and why it broke. Fix it and ride again.
4. Be honest: what was your real score?

Then light a bulb and make summer. In a hurry? Press **Watch a 30-second demo**. Teachers can open **For teachers**.

It runs in the browser with no accounts. To run it yourself, download the project and open `index.html`.

## How it works

- `js/rules.js`: what really happens. It takes the bars and the chain and returns the first thing that goes wrong, in the order you would notice it on the road.
- `js/bike-scene.js`: draws the bicycle and every crash as a little film. `js/other-scenes.js`: the bulb and summer.
- `js/words.js`: every sentence, in one place. `js/app.js`: the screens.

## Tests

Run `node --test tests/` (needs [Node.js](https://nodejs.org)). They check that:

- all 4,096 possible bicycles get exactly one known result, and no broken one is called a bicycle;
- the part that glows really is part of the problem;
- only 2 of the 15 ways to use two wires light the bulb;
- only the tilt gives London summer while Sydney has winter.

**Real people:** not tested yet. Notes go in `real-test.md`. The plan for a fair test is on the science page.

## Limits

- A real frame depends on materials and welding. We use a simple rule: at least one triangle.
- The seconds come from the cartoons, not from a physics test.
- The weather only looks at the Sun's height and distance.
- We don't know yet if students remember more after using it.

## Sources

- Lawson, R. (2006). The science of cycology. *Memory & Cognition, 34*(8), 1667-1675. https://doi.org/10.3758/BF03195929
- Lawson, R. The Science of Cycology (web page). https://www.liverpool.ac.uk/~rlawson/Cycology.htm
- Rozenblit, L., and Keil, F. (2002). The misunderstood limits of folk science. *Cognitive Science, 26*, 521-562.

We read the summaries and Lawson's own web page, not the full papers. People have drawn bicycles from memory for years. What we add: yours comes alive, and you find out why it fails.

## How AI helped

AI (Claude Code by Anthropic) suggested this idea, and wrote the code, drawings, tests and first draft of the text. The student asked for an idea scored the way a judge would, chose this one after trying a small version, and asked for the Apple style.
