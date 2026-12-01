# Rest: Circuits — Dev log, 29 November 2026

## The first-play update

The first itch.io build went up on 26 November. Since then, a player new to this kind of game played it and told me where she got stuck:

- She couldn't tell what the box marked "2 of 3" meant, or the box with the lightning bolt, or the +/− numbers next to the controls.
- When asked to light "the bathhouse", she had no way to know which building that was.
- She didn't know what she could click.
- She cleared the first three stages by clicking at random and got lost on stage 6.
- The game ran slowly on her five-year-old Surface.

This update tries to fix every one of those.

### Knowing what you're looking at

- **Buildings have plain names.** Goals now read "Building 1", "Building 2" and so on, and the same names appear on the map. Click a goal in the list to centre the camera on that building.
- **Goal markers over the city.** Every building you're asked to light has a star and its name floating above it, pulsing until the building is lit. If it's off screen, an arrow at the screen's edge points to it, and clicking the arrow takes you there.
- **You can see what's clickable.** Every breaker and switch you can throw breathes softly until you hover over it.
- **A lamp on every powered building.** Every building on a circuit shows a bulb icon that says whether it's getting power. Before, if a switch went the wrong way, the only clue was a small "+1" on the switch.
- **"Power source", not "feed".** The lightning-bolt box is now called a power source everywhere: on the screen, in the tips and in the messages.

### Learning as you play

- **A first-time explanation for each symbol.** The first time you meet a symbol (a power source, its load, a breaker, a fuse, a junction, a battery, a relay and the rest), a small bubble points at it and explains it in one line. Each one shows only once.
- **A guided start.** Stages 1 to 3 walk you through step by step: the guide points at a control and waits for you to use it. You can skip it, and once you've won the stage it doesn't come back.
- **A tips box on the stages that add something new.** It opens when the stage starts and holds the clock until you close it. It shows the same icons you see on the map, so you know exactly which thing it means. You can reopen it any time with the Tips button.
- **A tip for your parts.** On stage 4, the first stage that gives you parts, a callout points at the parts panel and explains your bulbs, fuses and wires.
- **Failures tell you why.** A wrong move now gives the reason with the numbers: "Too much load: 9 of 6", or "Too much load for that fuse: 4 of 3".
- **Stages 4 to 10 were rebuilt to teach.** Each keeps its lesson but now has one tempting wrong move that visibly fails and tells you why. You learn from it instead of getting through by luck.
- **Stages unlock in order.** You can't skip ahead from the Map menu any more. Each stage opens when you win the one before it, and locked ones are marked "· locked". Your progress is saved in your browser.

### Running on smaller machines

The city was drawing far more than it had to: every building on the map, every frame, at full sharpness.

- **A Fast mode for modest graphics chips.** On integrated graphics (Intel UHD and HD, most Chromebooks, phones) the game starts in Fast mode. Fast mode draws at normal resolution without edge smoothing, uses fewer lights, and fades the city into fog past about 120 metres so the far streets aren't drawn at all. A large stage now draws roughly a third of the geometry it used to.
- **Only what you can see gets drawn.** The city is split into blocks about 60 metres across, and blocks out of view are skipped. Pieces that never move are no longer recalculated every frame.
- **A Graphics setting.** In the sound menu, choose **Auto**, **Fast** or **Sharp**. Auto shows which one it picked, and your choice is remembered.
- **A frame-rate readout.** In the same menu, turn on **Show frame rate** to see how the game runs on your machine.

### Tell me how it runs

If you play on a Chromebook, an older laptop or a tablet, turn on **Show frame rate** and tell me:

- your device and browser;
- which stage was slow;
- whether it was slow standing still or only while the camera moved;
- the number you saw in Fast mode and in Sharp mode.

Those answers decide what gets trimmed next.
