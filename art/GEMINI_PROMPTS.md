# Gemini prompts for a real, living tiger

Version 2. The first version came out looking animated, so these are short and describe **real zoo footage** and things real tigers do. The start image makes him fat; the words only need to make him real.

## Settings that matter most

1. **Use image-to-video** with the start image named above each prompt. Text alone gives you a different tiger each time.
2. **Paste one box only**, into a **new chat** each time. An earlier cartoon-looking result in the same chat pulls new ones towards it.
3. **Don't add** words like cute, funny, chubby, adorable, jiggle, bouncy, animate, character, 4K, ultra-realistic or masterpiece. They lead to a 3D-film look.
4. Choose the **highest-quality video model** offered, not the fast one. Landscape 16:9, 8 seconds.
5. Run the same prompt **two or three times** and keep the best.

## Test `walk` in this order

1. Run the **Walk** prompt below.
2. Still looks animated? Run the **Realism test**. It is the same walk outdoors, without the blue screen.
   - If that looks real, the blue screen is the problem.
   - If that also looks animated, the video model or the start image is the problem.

Save either result in this folder, even a bad one, so the cause can be seen.

**Realism test.** Start image: none. Save as `art/test-real.mp4`

```text
Real footage of a live, very overweight Siberian tiger at a zoo, filmed by a wildlife cameraman on a full-frame cinema camera with an 85mm lens, 24 fps, natural colour. The tiger walks slowly from left to right along a snowy enclosure path, seen from the side. The camera pans with him. Four-beat walk, each paw pressing into the snow under his weight, shoulder blades rising and falling, belly swaying. Heavy adult animal, about 400 kg, with a thick winter coat and a loose hanging belly. Skin and fat slide over the muscles as he moves, and the fur shifts and catches the light. Small uneven movements, nothing repeated exactly. Natural breathing. Overcast winter daylight, slight film grain.
```

## Start images

**A, walking:** `tiger-reference.jpg` (already made)

**B, sitting:** attach `tiger-reference.jpg`, save as `art/start-sit.jpg`

```text
Photograph of this same tiger, with the same face, stripes and heavy build, sitting on his haunches and facing the camera, front paws on the ground, belly resting between them. Shot at a zoo on a full-frame camera with an 85mm lens, f/5.6, soft overcast light, natural colour, individual hairs and whiskers in focus. Plain, evenly lit, solid blue (#0000FF) screen behind him. Whole body in frame with space around him. Landscape 16:9.
```

**C, against the glass:** attach `tiger-reference.jpg`, save as `art/start-squish.jpg`

```text
Photograph through a clean zoo viewing window of this same tiger, with the same face, stripes and heavy build, standing up and leaning his weight on the glass. His pale belly is pressed flat and fills most of the frame, the pads of both front paws are spread on the glass, one cheek is pushed sideways. Full-frame camera, 35mm lens, soft overcast light, individual hairs in focus. Plain solid blue (#0000FF) behind him. Landscape 16:9.
```

## Video clips

Listed by importance. The first six are enough for a good version. For clips marked *loop*, use the start image as the last frame too, if the tool allows it.

### 1. Walk (loop)

Do this one first. Start image: `tiger-reference.jpg`. Save as `art/walk.mp4`

```text
Real footage of a live, very overweight Siberian tiger at a zoo, filmed by a wildlife cameraman on a full-frame cinema camera with an 85mm lens, 24 fps, natural colour. The tiger walks slowly from left to right, seen from the side. The camera tracks alongside at his pace and keeps him centred. Four-beat walk, one paw lifted at a time, each paw pressing flat under his weight. Shoulder blades rise and fall under the skin, the belly sways, the head hangs low and steady, the tail trails behind. Heavy adult animal, about 400 kg, with a thick winter coat and a loose hanging belly. Skin and fat slide over the muscles as he moves, and the fur shifts and catches the light. Small uneven movements, nothing repeated exactly. Natural breathing. Soft overcast light. Behind him is a plain, evenly lit, solid blue (#0000FF) screen that fills the whole frame. His whole body stays in frame with space around him.
```

### 2. Sit and wait (loop)

While he waits for your answer. Start image: `start-sit.jpg`. Save as `art/sit.mp4`

```text
Real footage of a live, very overweight Siberian tiger at a zoo, filmed by a wildlife cameraman on a full-frame cinema camera with an 85mm lens, 24 fps, natural colour. The tiger sits on his haunches facing the camera, front paws on the ground, belly resting between them. He breathes, blinks slowly, turns one ear towards a sound, glances to the side, then looks back into the lens. Heavy adult animal, about 400 kg, with a thick winter coat and a loose hanging belly. Skin and fat slide over the muscles as he moves, and the fur shifts and catches the light. Small uneven movements, nothing repeated exactly. Natural breathing. The camera is on a tripod and does not move. Soft overcast light. Behind him is a plain, evenly lit, solid blue (#0000FF) screen that fills the whole frame. His whole body stays in frame with space around him.
```

### 3. Roar

Minute 5. Start image: `start-sit.jpg`. Save as `art/roar.mp4`

```text
Real footage of a live, very overweight Siberian tiger at a zoo, filmed by a wildlife cameraman on a full-frame cinema camera with an 85mm lens, 24 fps, natural colour. The tiger sits facing the camera. He draws a breath, his flanks widen, then he opens his jaws fully and roars at the lens. Lips pull back from the canines, nose wrinkles, ears flatten, the throat and belly shake. He closes his mouth and licks his nose. Heavy adult animal, about 400 kg, with a thick winter coat and a loose hanging belly. Skin and fat slide over the muscles as he moves, and the fur shifts and catches the light. Small uneven movements, nothing repeated exactly. Natural breathing. The camera is on a tripod and does not move. Soft overcast light. Behind him is a plain, evenly lit, solid blue (#0000FF) screen that fills the whole frame. His whole body stays in frame with space around him.
```

### 4. Flop

Minute 2. Start image: `tiger-reference.jpg`. Save as `art/flop.mp4`

```text
Real footage of a live, very overweight Siberian tiger at a zoo, filmed by a wildlife cameraman on a full-frame cinema camera with an 85mm lens, 24 fps, natural colour. The tiger stops walking, seen from the side. He lowers his hindquarters, then drops heavily onto his side the way big cats do when they are tired. The belly spreads on the ground and settles. He lays his head down, exhales, and looks at the camera. Heavy adult animal, about 400 kg, with a thick winter coat and a loose hanging belly. Skin and fat slide over the muscles as he moves, and the fur shifts and catches the light. Small uneven movements, nothing repeated exactly. Natural breathing. The camera is on a tripod and does not move. Soft overcast light. Behind him is a plain, evenly lit, solid blue (#0000FF) screen that fills the whole frame. His whole body stays in frame with space around him.
```

### 5. Pull the tab shut

The finale. Real tigers do this at zoos. The blue rope disappears with the background. Start image: `start-sit.jpg`. Save as `art/pull.mp4`

```text
Real footage of a live, very overweight Siberian tiger at a zoo, filmed by a wildlife cameraman on a full-frame cinema camera with an 85mm lens, 24 fps, natural colour. Zoo enrichment tug of war, seen from the side, tiger facing right. He grips a thick blue rope in his jaws and front paws; the rope leads out of the frame at the upper right. He leans his full weight backwards and hauls three times, hind paws digging in and slipping, neck muscles straining. Heavy adult animal, about 400 kg, with a thick winter coat and a loose hanging belly. Skin and fat slide over the muscles as he moves, and the fur shifts and catches the light. Small uneven movements, nothing repeated exactly. Natural breathing. The camera is on a tripod and does not move. Soft overcast light. Behind him is a plain, evenly lit, solid blue (#0000FF) screen that fills the whole frame. His whole body stays in frame with space around him.
```

### 6. Against the glass

Minute 6. He should fill the frame here. Start image: `start-squish.jpg`. Save as `art/squish.mp4`

```text
Real footage of a live, very overweight Siberian tiger at a zoo, filmed by a wildlife cameraman on a full-frame cinema camera with an 85mm lens, 24 fps, natural colour. Filmed through a clean zoo viewing window. The tiger is standing up and leaning his full weight on the glass. His pale belly presses flat and fills most of the frame, the pads of both front paws are spread on the glass, one cheek is pushed sideways. He breathes, shifts his weight, looks down into the lens and slides down slightly. Heavy adult animal, about 400 kg, with a thick winter coat and a loose hanging belly. Skin and fat slide over the muscles as he moves, and the fur shifts and catches the light. Small uneven movements, nothing repeated exactly. Natural breathing. The camera is on a tripod and does not move. Soft overcast light. Any background that shows is plain, solid blue (#0000FF).
```

### 7. Swat

Minute 3. Start image: `start-sit.jpg`. Save as `art/swipe.mp4`

```text
Real footage of a live, very overweight Siberian tiger at a zoo, filmed by a wildlife cameraman on a full-frame cinema camera with an 85mm lens, 24 fps, natural colour. The tiger sits facing the camera, watching something just out of frame on the right. He lifts one front paw, holds it still, then swats once, fast and heavy, towards the right edge. He puts the paw down and looks back into the lens. Heavy adult animal, about 400 kg, with a thick winter coat and a loose hanging belly. Skin and fat slide over the muscles as he moves, and the fur shifts and catches the light. Small uneven movements, nothing repeated exactly. Natural breathing. The camera is on a tripod and does not move. Soft overcast light. Behind him is a plain, evenly lit, solid blue (#0000FF) screen that fills the whole frame. His whole body stays in frame with space around him.
```

### 8. Eat

Minute 4. Start image: `start-sit.jpg`. Save as `art/chomp.mp4`

```text
Real footage of a live, very overweight Siberian tiger at a zoo, filmed by a wildlife cameraman on a full-frame cinema camera with an 85mm lens, 24 fps, natural colour. The tiger sits facing the camera, chewing a large mouthful of meat with his mouth mostly closed. Jaw muscles bulge at the temples, he tips his head to use his back teeth, swallows, then licks his lips and nose. Heavy adult animal, about 400 kg, with a thick winter coat and a loose hanging belly. Skin and fat slide over the muscles as he moves, and the fur shifts and catches the light. Small uneven movements, nothing repeated exactly. Natural breathing. The camera is on a tripod and does not move. Soft overcast light. Behind him is a plain, evenly lit, solid blue (#0000FF) screen that fills the whole frame. His whole body stays in frame with space around him.
```

### 9. Paw

Minute 1. Start image: `start-sit.jpg`. Save as `art/wave.mp4`

```text
Real footage of a live, very overweight Siberian tiger at a zoo, filmed by a wildlife cameraman on a full-frame cinema camera with an 85mm lens, 24 fps, natural colour. The tiger sits facing the camera, raises one front paw and bats softly at the air twice, as a cat does at a dangling string, then sets it down and blinks. Heavy adult animal, about 400 kg, with a thick winter coat and a loose hanging belly. Skin and fat slide over the muscles as he moves, and the fur shifts and catches the light. Small uneven movements, nothing repeated exactly. Natural breathing. The camera is on a tripod and does not move. Soft overcast light. Behind him is a plain, evenly lit, solid blue (#0000FF) screen that fills the whole frame. His whole body stays in frame with space around him.
```

### 10. Charge (loop)

Minutes 5 and 6. Start image: `tiger-reference.jpg`. Save as `art/walk-angry.mp4`

```text
Real footage of a live, very overweight Siberian tiger at a zoo, filmed by a wildlife cameraman on a full-frame cinema camera with an 85mm lens, 24 fps, natural colour. The tiger charges from left to right, seen from the side, in a heavy bounding gallop. The camera tracks alongside and keeps him centred. Ears flat, teeth showing, hind legs driving together, belly swinging with each bound. Heavy adult animal, about 400 kg, with a thick winter coat and a loose hanging belly. Skin and fat slide over the muscles as he moves, and the fur shifts and catches the light. Small uneven movements, nothing repeated exactly. Natural breathing. Soft overcast light. Behind him is a plain, evenly lit, solid blue (#0000FF) screen that fills the whole frame. His whole body stays in frame with space around him.
```

### 11. Impatient (loop)

Minute 3. Start image: `start-sit.jpg`. Save as `art/tap.mp4`

```text
Real footage of a live, very overweight Siberian tiger at a zoo, filmed by a wildlife cameraman on a full-frame cinema camera with an 85mm lens, 24 fps, natural colour. The tiger sits facing the camera, irritated. His tail tip lashes, his ears turn half back, he huffs through his nose, looks away, then stares into the lens again. Heavy adult animal, about 400 kg, with a thick winter coat and a loose hanging belly. Skin and fat slide over the muscles as he moves, and the fur shifts and catches the light. Small uneven movements, nothing repeated exactly. Natural breathing. The camera is on a tripod and does not move. Soft overcast light. Behind him is a plain, evenly lit, solid blue (#0000FF) screen that fills the whole frame. His whole body stays in frame with space around him.
```

### 12. Sleep (loop)

Repeat visits. Start image: `tiger-reference.jpg`. Save as `art/sleep.mp4`

```text
Real footage of a live, very overweight Siberian tiger at a zoo, filmed by a wildlife cameraman on a full-frame cinema camera with an 85mm lens, 24 fps, natural colour. The tiger is asleep on the ground, seen from the side, chin on his front paws. His flank rises and falls slowly. One ear flicks and one paw twitches. Heavy adult animal, about 400 kg, with a thick winter coat and a loose hanging belly. Skin and fat slide over the muscles as he moves, and the fur shifts and catches the light. Small uneven movements, nothing repeated exactly. Natural breathing. The camera is on a tripod and does not move. Soft overcast light. Behind him is a plain, evenly lit, solid blue (#0000FF) screen that fills the whole frame. His whole body stays in frame with space around him.
```

### 13. Happy

When you agree to leave. Start image: `start-sit.jpg`. Save as `art/happy.mp4`

```text
Real footage of a live, very overweight Siberian tiger at a zoo, filmed by a wildlife cameraman on a full-frame cinema camera with an 85mm lens, 24 fps, natural colour. The tiger sees his keeper. He gets up, facing the camera, rubs his cheek against the air with half-closed eyes, sways his hips and trots lightly on the spot with his tail up. Heavy adult animal, about 400 kg, with a thick winter coat and a loose hanging belly. Skin and fat slide over the muscles as he moves, and the fur shifts and catches the light. Small uneven movements, nothing repeated exactly. Natural breathing. The camera is on a tripod and does not move. Soft overcast light. Behind him is a plain, evenly lit, solid blue (#0000FF) screen that fills the whole frame. His whole body stays in frame with space around him.
```
