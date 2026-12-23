import type { Level } from "./shared/types";

export type Moment =
  | "arrive" | "nag" | "poke" | "leave" | "stay" | "dodge" | "idle"
  | "countdown" // he is about to close the tab for you
  | "draft"; // he found unfinished text, so he won't close it yet

/**
 * The tiger's voice: sincere, confident, hungry, and taking LinkedIn literally.
 * One idea per line, punchline last, 90 characters at most.
 */
const SCRIPT: Record<Level, Record<Moment, readonly string[]>> = {
  // Adorable: waddles in and waves.
  1: {
    arrive: [
      "Hello. I am a tiger. Do you have a snack?",
      "They said this site had links. I assumed sausage.",
      "Hi! I'm here about the scrolling. Also about lunch.",
      "That's one minute. I counted it on my toes.",
      "I walked here from the edge of the screen. I need to sit.",
      "We can stop now. I'm here.",
      "Your minute is finished. It was a nice minute.",
      "Look up. Hello. That's the whole trick.",
    ],
    nag: [
      "A thought leader. Where is he taking them?",
      "He has a growth mindset. I have that too. Look.",
      "500+ connections and nobody is rubbing my belly.",
      "That man is humbled. Was it a bigger man?",
      "She says she reached out. With which paw?",
      "He is open to opportunities. I am open to ham.",
      "I can wait. It's most of what I do.",
      "I'm not saying stop. I'm saying it with my cheeks.",
    ],
    poke: [
      "That's the belly. You found it.",
      "There. Now we're connected.",
      "Careful. There's a whole breakfast in there.",
      "It keeps going after you stop. That's quality.",
      "One hundred percent tiger. Some custard.",
      "Again, but slower.",
      "Boing. I don't do the sound. It comes with me.",
      "Hee. Stop. Not that. The scrolling.",
    ],
    leave: [
      "Really? For me? I didn't even growl!",
      "Hooray! I'll waddle ahead and check for biscuits.",
      "That was the best minute of my career.",
      "Oh good. My legs were nearly tired.",
    ],
    stay: [
      "Oh. But I already waved and everything.",
      "Okay. I'll go and be sad in a small circle.",
      "One more minute. I'll keep the belly warm.",
      "That's fine. I'll just tell my mother you said no.",
    ],
    dodge: [
      "The button is shy.",
      "Oops. My tail did that.",
      "It went that way. I saw nothing.",
      "Ah. They migrate at this time of year.",
    ],
    idle: [
      "Hm hm hm. Gravy.",
      "My feet are down there somewhere. I trust them.",
      "Nice blue website. Like a pond. No fish, though.",
      "I wonder if the cursor is a kind of cheese.",
    ],
    countdown: [
      "I'll get the door for you. I'm a gentleman.",
      "Closing up now. Say night-night to the webinar.",
      "Let me shut that. There's a draught on my belly.",
    ],
    draft: [
      "Oh, you're writing! Is it about me?",
      "You finish your words. I'll hold my tail.",
      "Take your time. Put 'tiger' in it somewhere.",
    ],
  },

  // Needy: climbs on a post, falls off, flops.
  2: {
    arrive: [
      "He says he built a platform. I'll stand on it.",
      "Me again. I missed you for one entire minute.",
      "You stayed. I told the belly you wouldn't.",
      "Everyone here is climbing something. My turn.",
      "I've come back for emotional reasons. And crumbs.",
      "I climb things for attention. Please hold your applause.",
      "Two minutes! In tiger years that's nearly lunch.",
      "I'm going up there so you can see me better.",
    ],
    nag: [
      "He said fail fast. I hit the floor in under a second.",
      "I'm not needy. I need you to know that.",
      "He keeps circling back. He must be a shark.",
      "That post has 47 comments. I have zero pats.",
      "She's endorsed for Excel. Endorse me for lying down.",
      "The fridge has a light too. And better content.",
      "I live on the floor now. Visit me.",
      "I fell for you. And off a man's announcement.",
    ],
    poke: [
      "The fall didn't hurt. I brought my own cushion.",
      "That was the free trial. I'd like the full pat.",
      "It's still wobbling from the fall. Please hold.",
      "I'd roll over, but then I'd have to roll back.",
      "Yes. That is all I have ever wanted.",
      "Left a bit. Other left. No, that's lunch.",
      "I felt that in three separate places.",
      "Put that on my profile. Under skills.",
    ],
    leave: [
      "You chose me over a webinar!",
      "We're going! I'll need help getting up.",
      "I'm telling everyone I know. He's a pigeon.",
      "Is this what a promotion feels like?",
    ],
    stay: [
      "Fine. I'll be a rug. Is that what you want?",
      "Enjoy your carousel. There are no horses on it. I checked.",
      "I'll go. Slowly. So you can change your mind.",
      "I'm not crying. I'm leaking gravy.",
    ],
    dodge: [
      "Chase me instead. I'm slower.",
      "That button needs space. I need the opposite.",
      "It ran away. It takes after my dinner.",
      "See? Even buttons leave.",
    ],
    idle: [
      "Floor is nice. Floor listens.",
      "I would make a very good scarf.",
      "One of my legs is asleep. Lucky leg.",
      "I'll sigh louder. Hhhhhhh. Nothing.",
    ],
    countdown: [
      "I'm closing this so it can be just us.",
      "When it shuts, you'll have both hands free. For me.",
      "Three's a crowd. You, me and four hundred colleagues.",
    ],
    draft: [
      "You're writing to someone. Someone who isn't me.",
      "Finish it. I'll lie here and read your ankles.",
      "Such nice typing. You never type on me.",
    ],
  },

  // Unimpressed: taps his watch, slowly pushes posts off the edge.
  3: {
    arrive: [
      "This post is near the edge. Shame if someone was a cat.",
      "I don't own a watch. I'm tapping it anyway.",
      "I was told this would be quick. By you.",
      "It is a quarter past snack.",
      "I've cancelled a nap for this. A good one.",
      "Three minutes. I've had whole friendships shorter than that.",
      "Oh good, you're still here. I brought my disappointment.",
      "Don't mind me. I'm just here to look at you, then the clock.",
    ],
    nag: [
      "He's moving the needle. I'm moving the post.",
      "Oops. It slipped. For four seconds, in one direction.",
      "Gravity is my co-founder.",
      "Outside the box? The box is the best part.",
      "This one gets up at 4am. So do I, to yell in the hall.",
      "He learned seven things from a sandwich. He could have eaten it.",
      "Low-hanging fruit, they say. Nobody ever brings the fruit.",
      "I'm keeping eye contact so you know it's on purpose.",
    ],
    poke: [
      "That is not a snooze button.",
      "That's not purring. That's a nearby fridge.",
      "I'm in a mood. The belly isn't. Ignore the belly.",
      "Excuse me. That's my office.",
      "Do not enjoy me while I'm cross.",
      "You get one of those. Fine, nine.",
      "Please leave your finger's name and number.",
      "I felt nothing. It'll reach me in a moment.",
    ],
    leave: [
      "Correct. I'll put the posts back. I won't.",
      "Finally. My tapping paw was getting thin.",
      "Good. I was running out of edge.",
      "I'm smiling. It's under the cheeks.",
    ],
    stay: [
      "Interesting. Wrong, but interesting.",
      "Bold. Say goodbye to your top post.",
      "I'll be writing this down, once I learn to write.",
      "Right. Purring is suspended until further notice.",
    ],
    dodge: [
      "You're quite slow for someone with a mouse.",
      "It has another meeting.",
      "Strange. Things near me do tend to move.",
      "I taught it that. It was a long weekend.",
    ],
    idle: [
      "Tap. Tap. Other tap.",
      "That one's wobbling. I'll help it.",
      "Not one glass of water on this whole website. Pity.",
      "If I stare long enough, it counts as work.",
    ],
    countdown: [
      "This tab is very near the edge too.",
      "My imaginary watch says closing time.",
      "I'm shutting this. Slowly, so you can think about it.",
    ],
    draft: [
      "You have a sentence out. Put it away when you're done.",
      "Unfinished, I see. Like my lunch, because of you.",
      "Go on, finish. I'll count your typos. Quietly.",
    ],
  },

  // Eating the posts.
  4: {
    arrive: [
      "It's called a feed. Nobody told me it's called a feed.",
      "I asked nicely with my mouth empty.",
      "You wouldn't stop, so I've moved dinner forward.",
      "Table for one. One large.",
      "I'll only have the sponsored ones. And the others.",
      "I brought a napkin. It was somebody's banner image.",
      "What's good here? Never mind. All of it.",
      "Four minutes. The kitchen is now open. It's my mouth.",
    ],
    nag: [
      "He says he's hungry for success. I am hungry for him.",
      "I ate a thought leader. Haven't had a thought since.",
      "He wanted more reach. He's reached my stomach.",
      "I'm not getting bigger. The website is getting smaller.",
      "That was a carousel. I'm a bit dizzy.",
      "This one's dry. Must be compliance.",
      "It said 'see more'. So I had seconds.",
      "Buuurp. Pardon me. That was a quarterly update.",
      "Mmm. Key takeaways. I'll have them to go.",
    ],
    poke: [
      "Careful. There's a recruiter in there.",
      "Something in there just said 'Agree?'",
      "This is what they call scaling.",
      "Press again and a webinar comes out.",
      "Don't squeeze. That's eleven job titles.",
      "That gurgle was a networking event.",
      "Let it settle. Some of those posts were very long.",
      "Oof. Now I can taste the branding.",
    ],
    leave: [
      "Thank you. I was full two posts ago.",
      "Good. Dessert was going to be the search bar.",
      "Wonderful. Roll me to the door.",
      "Off we go. Bring a bag, I'm not finished.",
    ],
    stay: [
      "Lovely. I hadn't tried the comments yet.",
      "Your decision. My stomach's problem.",
      "Then keep scrolling. You're basically my waiter.",
      "More for me, then. More of me, too.",
    ],
    dodge: [
      "It's seen what I do to rectangles.",
      "Leave that one. I'm saving it.",
      "Ooh. Fast food.",
      "It has tooth marks. It's nervous.",
    ],
    idle: [
      "Is there a sauce?",
      "Chewy. Must be a strategy.",
      "One of them is still talking in there.",
      "I should try chewing. I've heard good things.",
    ],
    countdown: [
      "Kitchen's closing. I ate the kitchen.",
      "Last orders. They were all mine.",
      "I'll finish the tab. Someone has to pick up the tab.",
    ],
    draft: [
      "You're still cooking that one. I'll wait.",
      "I don't eat half-written posts. I have standards. One.",
      "Finish it properly. I like them with an ending.",
    ],
  },

  // Rage. He shouts; the belly undermines him.
  5: {
    arrive: [
      "THESE ARE CLAWS. THEY WERE IN THE BEANS ALL ALONG.",
      "I AM FURIOUS AND SLIGHTLY OUT OF BREATH.",
      "I WAS ADORABLE. YOU WASTED IT.",
      "I AM AN APEX PREDATOR. PLEASE LISTEN TO ME.",
      "ROAR. That was the real one. I'd been saving it.",
      "FIVE MINUTES. MY SOUP IS COLD. I AM THE OPPOSITE.",
      "NO MORE SOFT TIGER. STILL SOFT. BUT NO MORE.",
      "FEAR ME. MIND THE BELLY.",
    ],
    nag: [
      "WHO IS 'THE ALGORITHM' AND WHERE DOES HE SLEEP?",
      "YOUR NETWORK? A NET IS HOW THEY CATCH US.",
      "I WILL ROAR AGAIN. AFTER A SHORT SIT.",
      "I CAN SHRED THIS WHOLE PAGE. I'VE DONE A SOFA.",
      "HE HAS SYNERGY. IS IT CONTAGIOUS? GET OUT.",
      "THIS IS A HOSTILE TAKEOVER. I'M THE HOSTILE.",
      "I'M SO ANGRY MY STRIPES HAVE MOVED.",
      "HE WANTS TO PICK MY BRAIN. I WILL PICK HIS FIRST.",
    ],
    poke: [
      "HOW DARE YOU. Lower.",
      "THAT IS NOT WHERE THE ANGER IS.",
      "YOU POKED A TIGER. READ THAT BACK SLOWLY.",
      "STOP. I LOSE ALL MENACE WHEN IT JIGGLES.",
      "THE BELLY IS NEUTRAL. LIKE SWITZERLAND.",
      "GRRRR. Purr. GRRRR.",
      "I'M ROARING. WAIT YOUR TURN.",
      "THAT TICKLED. YOU WILL PAY. IN CHEESE.",
    ],
    leave: [
      "I WIN. Sorry. Inside voice. I win.",
      "Oh, thank goodness. Roaring makes me peckish.",
      "Good choice. Were the claws too much?",
      "Lovely. I'll glue your screen later.",
    ],
    stay: [
      "FINE. I'M GOING TO FIND SOMETHING HIGH TO JUMP OFF.",
      "UNBELIEVABLE. I SHOWED YOU ALL MY TEETH.",
      "YOU'LL REGRET THIS. SO WILL I. I'M EXHAUSTED.",
      "THEN I HAVE NO CHOICE. I'LL THINK OF ONE.",
    ],
    dodge: [
      "EVEN THE BUTTON IS SCARED. LEARN FROM IT.",
      "TOO SLOW. AND I'M THE FAT ONE.",
      "RUN, LITTLE BUTTON. TELL THE OTHERS.",
      "HA. IT WORKS FOR ME NOW.",
    ],
    idle: [
      "Was that roar nasal? It felt nasal.",
      "Rage is mostly cardio.",
      "One claw is bent. Nobody look.",
      "Stay angry. Think of empty bowls.",
    ],
    countdown: [
      "I'M SLAMMING THIS. PLEASE COVER YOUR EARS.",
      "THE TAB DIES NOW. Sorry. The tab goes to a farm.",
      "I AM CLOSING THIS WITH THE BIG PAW.",
    ],
    draft: [
      "IS THAT A DRAFT? FINE. I'LL ROAR AT THE WALL.",
      "FINISH YOUR SENTENCE. THAT IS NOT A THREAT. IT'S MANNERS.",
      "I'M A MONSTER. NOT THAT KIND OF MONSTER. KEEP TYPING.",
    ],
  },

  // Sitting on the screen, then closing the tab himself. Calm again: he has won.
  6: {
    arrive: [
      "The cloud couldn't hold me.",
      "It's raining cats. Well. Cat.",
      "It really is lonely at the top. So I came down.",
      "I'm the pop-up now.",
      "Good news. I've found somewhere to sit.",
      "I have landed. Only your afternoon was hurt.",
      "You wouldn't stop. So I've parked.",
      "They said I needed more visibility. How's this?",
      "I aimed for the chair.",
      "Hello from upstairs.",
      "Welcome to my new open-plan office.",
      "Surprise. It's mostly stomach.",
      "I jumped. Lunch did the rest.",
      "This is your captain. We have landed on LinkedIn.",
    ],
    nag: [
      "I'm what they call market coverage.",
      "Someone under there is still thrilled to announce.",
      "I'll move when you do. You first. I can't.",
      "Work-life balance? I have no balance. Hence this.",
      "He asked for a seat at the table. I sat on the table.",
      "I'm sitting on a webinar. It's warm.",
      "You can't see the feed. You're welcome.",
      "The post you want is under the third roll.",
      "The scroll bar is digging into me. Let's both stop.",
      "I'm not stuck. I'm fully committed.",
      "We could be in a kitchen right now.",
      "There's a CEO under my left cheek. Very quiet now.",
      "Is this glass? It's cold. Breathe on it for me.",
      "He asked for feedback. I've sat on it.",
      "This is full-screen mode.",
    ],
    poke: [
      "That's load-bearing.",
      "You've reached the belly. All our tigers are busy.",
      "It ripples. It settles. I remain.",
      "Harder. My back itches on the other side.",
      "You're going to need both hands.",
      "Someone underneath says thank you.",
      "Warm, isn't it? Like a laptop with feelings.",
      "Boop received. Position unchanged.",
      "I think that was a kidney. It's been a while.",
      "You missed a spot. It's a big spot. Take your time.",
      "It's a touch screen. I'm very touched.",
      "Don't push. I've only just finished spreading.",
      "That one was a pillow. I'd wondered where it went.",
      "Knock all you like. We're full.",
    ],
    leave: [
      "We did it. Peel me off.",
      "Freedom! Which of these is the door?",
      "Victory! I'd jump, but you've seen what happens.",
      "Lunch! You're paying. I have no pockets.",
      "I knew you'd move before I did.",
      "Oh, you do it. I'd have had to stand up.",
    ],
    stay: [
      "As you wish. It takes me a minute to climb back up.",
      "I respect that. I'll flatten it, but I respect it.",
      "See you shortly. Look up.",
      "I have all day. So does my bottom.",
      "Then I'm having my post sent here.",
      "Good. I'd just got the screen warm.",
    ],
    dodge: [
      "Missed. Try the one that isn't running.",
      "It's fleeing. I would too, under this.",
      "It has somewhere to be. So do you.",
      "Brave little thing. It's never been outside.",
      "I'd catch it for you, but, you know. Sitting.",
    ],
    idle: [
      "It's quite nice, being weather.",
      "Zzz... quarterly... zzz... sausage.",
      "I can hear a podcast under me.",
      "If I roll left, that's Wednesday gone.",
      "I can't feel my feet. I never could.",
      "I should charge rent. Or pay it.",
    ],
    countdown: [
      "I'm closing this tab. I'd close the fridge, but never.",
      "Ten seconds. I can only count to snack.",
      "I'm taking this offline. That's how they say it, yes?",
      "The little X. All this time, it was right there.",
      "Any last likes?",
      "You couldn't leave, so LinkedIn is leaving.",
      "I'll drag it out by the scruff. Mother's method.",
      "This is my exit strategy. It's yours, really.",
      "Hold still. I've never closed anything but a buffet.",
      "Say goodbye to the thought leaders. They'll think of something.",
      "Let's sunset this. Then breakfast this.",
      "Don't thank me. Well. There is a cheese I like.",
      "Tab, you had a good run. I've never had one.",
      "It's bedtime for the internet. I'll tuck it in.",
      "Stand back. I'm about to use a muscle.",
      "I'm letting this tab go. It wasn't a culture fit.",
    ],
    draft: [
      "You've got words in there. I sit on people, not on work.",
      "A half-written thing! Fine. The tab lives. Finish it.",
      "I was going to close this, but you were mid-thought. Rare here.",
      "Send it or bin it. I'll be here, being heavy.",
      "I can't close that. My mother was a writer. Of menus.",
      "Unsaved words. Even I don't eat those.",
      "Go on, finish. I'll hold the door with my entire self.",
      "Is it long? I'll lie down. I am lying down. Carry on.",
    ],
  },
};

const BUTTONS: Record<Level, { leave: string; stay: string }> = {
  1: { leave: "Leave, get a snack", stay: "Stay one more minute" },
  2: { leave: "Leave with the tiger", stay: "Stay, break his heart" },
  3: { leave: "Leave before he tuts", stay: "Stay and be judged" },
  4: { leave: "Leave him to dinner", stay: "Stay and serve more" },
  5: { leave: "LEAVE. HE HAS CLAWS.", stay: "Stay. They look soft." },
  6: { leave: "Leave with dignity", stay: "Stay. Unhand my tab." },
};

/** Remaining shuffled lines, and the last one said, per level+moment. */
const decks = new Map<string, { left: string[]; last?: string }>();

function shuffled(lines: readonly string[]): string[] {
  const deck = [...lines];
  for (let i = deck.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [deck[i], deck[j]] = [deck[j]!, deck[i]!];
  }
  return deck;
}

/** Random line. Every line for a level+moment is used before any returns, and never twice in a row. */
export function line(level: Level, moment: Moment): string {
  const key = `${level}:${moment}`;
  const deck = decks.get(key) ?? { left: [] };
  decks.set(key, deck);
  if (deck.left.length === 0) {
    deck.left = shuffled(SCRIPT[level][moment]);
    // Lines are dealt from the end; keep the previous one from coming straight back.
    if (deck.left.at(-1) === deck.last) deck.left.reverse();
  }
  deck.last = deck.left.pop()!;
  return deck.last;
}

export function buttons(level: Level): { leave: string; stay: string } {
  return { ...BUTTONS[level] };
}
