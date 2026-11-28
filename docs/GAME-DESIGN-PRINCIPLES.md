# How we design learning games

Rules every game in this repo follows, based on the research below. The short version: make the
learning *be* the gameplay, practise by recalling (not re-reading), explain every mistake, space
practice out, and keep rewards about mastery.

## 1. Put the learning inside the core mechanic
A quiz with a fun skin ("chocolate-covered broccoli") teaches less than a game where the action *is*
the skill. In studies with 4th–5th graders, the version whose maths was built into the core mechanic
produced larger learning gains than the same game with the maths bolted on, and later work suggests
this works by focusing attention on the content.
- Examples: number bonds = splitting a snack between monsters; Hebrew roots = growing word trees from a root.
- Exception: a test only days away. Then retrieval practice (section 2) comes first, because it has
  the strongest evidence for test results. Orbit Command is built mainly this way.
- The core mechanic matters more than the story or setting. Use the setting for fun, the mechanic for learning.
- Ask of every screen: if we swapped the questions for other questions, would the game still make sense?
  If yes, the learning is bolted on. Redesign it.

## 2. Practise by recalling, then space it out
Retrieval practice (quizzing) and spacing each improve final test scores by roughly half a standard
deviation in meta-analyses. They are the best-supported tools for test prep. Retrieval without
feedback can backfire, so every recall gets immediate feedback.
- Every game has a "review your mistakes" queue that brings missed items back later.
- Mix topics in mock tests (interleaving), but keep first-time teaching in blocks. Mixing is less
  reliable than spacing.
- Test prep games end with a mock test that matches the real one: same topics, no hints until the end.

## 3. Explain every mistake
Reviews of popular early-reading games found that they handle success well but handle errors badly,
leaving children to guess. Every wrong answer shows *why*, in one or two plain sentences, and never
just "wrong".
- Mistakes cost nothing permanent: no game over, and no lost progress.
- For young children, teach how the game works before the content (a short guided first round).

## 4. Rewards for mastery, not for clicking
Gamification has a small-to-moderate positive effect on average, with large variation, and
unbalanced game elements can backfire with young children.
- Rewards say something true about learning: a gold patch means everything was right first time,
  and mastery bars show the percentage right per topic.
- Celebrate streaks, fixing mistakes and practising on several days, not just raw speed.
- No leaderboards between siblings. Each child competes with their own best.
- No purchases, ads, loot boxes or timers that pressure young children.

## 5. Built for each child
- **Ofer (grade 8):** test prep straight from the teachers' syllabus and slides, with mock tests and
  a countdown to the test date.
- **Inbar (grade 5):** reading and Hebrew language skills, with difficulty that adapts.
- **Erez (grade 1):** audio for every instruction, big targets, very short rounds, no reading needed to play.

## 6. Quality bar
- Phone (375px) and desktop, touch and keyboard, tap targets of at least 44px, no sideways scrolling.
- Works offline, Hebrew right-to-left, respects reduced-motion settings.
- A Node test checks the content (facts, answers, every question has an explanation), and a Playwright
  test plays the whole game at phone and desktop sizes.
- Playtest with the kid, and watch the "How was it?" ratings in Game Workshop.

## Sources
- Habgood & Ainsworth (2011), *Motivating children to learn effectively: exploring the value of intrinsic integration in educational games*, Journal of the Learning Sciences. [PDF](https://tecfa.unige.ch/tecfa/teaching/BSEP/articles/Habgood_Ainsworth_2011.pdf)
- Cutting & Iacovides, *Learning by doing: intrinsic integration directs attention to increase learning in games*. [PDF](https://eprints.whiterose.ac.uk/id/eprint/189921/1/LearningByDoingCuttingAndIacovides090822.pdf)
- Nicholson, *Improving the trivia game model*. [PDF](https://scottnicholson.com/pubs/gameplaymatterpreprint.pdf)
- Review of retrieval, spacing and interleaving, citing Latimier et al. (2021) and Yang et al. (2021). [PMC](https://pmc.ncbi.nlm.nih.gov/articles/PMC10950551)
- Benton et al., *A critical examination of feedback in early reading games*, CHI. [PDF](https://discovery.ucl.ac.uk/10041423/1/A%20Critical%20Examination%20of%20Feedback%20in%20Early%20Reading%20Games%20camera%20ready.pdf)
- Benton et al. (2023), *Exploring how children with reading difficulties respond to instructional supports*, BJET. [PDF](https://discovery.ucl.ac.uk/id/eprint/10168485/1/Brit%20J%20Educational%20Tech%20-%202023%20-%20Benton%20-%20Exploring%20how%20children%20with%20reading%20difficulties%20respond%20to%20instructional.pdf)
- Meta-analysis of gamification and intrinsic motivation (2023). [Springer](https://link.springer.com/article/10.1007/s11423-023-10337-7)
- Meta-analysis of gamification in early childhood education (2025). [PDF](https://scitepress.org/publishedPapers/2025/140690/pdf/index.html)
- Teach Your Monster on avoiding "chocolate-covered broccoli". [Blog](https://www.teachyourmonster.org/?p=3079)
