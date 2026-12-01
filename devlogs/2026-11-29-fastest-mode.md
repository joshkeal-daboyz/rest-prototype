# Rest: Circuits — Dev log, 29 November 2026

## A faster mode for slow computers

This update is all about speed. Nothing in the puzzles has changed.

### A new Graphics choice: Fastest

- **Fastest is a new tier in the settings gear.** The Graphics row now reads Auto, Fastest, Fast, High. (What used to be called "Sharp" is now "High".)
- **Auto picks Fastest on weaker graphics chips**, such as the ones in many Chromebooks and tablets. In Fastest the view reaches a little less far, the frame rate is capped at 30, and the screen only redraws when something has changed, so a still camera costs very little.

### Smoother in Fast too

- **The city's buildings are now drawn in far fewer pieces.** This helps Fast as well as Fastest, so a Surface-class laptop on Auto should feel quicker without you changing anything.

### Still working on speed

- I haven't been able to try this on the Chromebook yet, so I don't know if it is fast enough there. If you try it, switch on Show frame rate in the settings gear and tell me what you see; your numbers are what steers the next step.
