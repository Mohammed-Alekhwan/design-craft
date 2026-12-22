# Motion in native apps

Code for React Native, SwiftUI and Compose, checked against the documentation in December 2026. Whether something should move, and how long, is in [motion.md](motion.md). Drag physics are in [gestures.md](gestures.md).

## React Native and Expo

Use Reanimated 4 (New Architecture only) and Gesture Handler 3 (React Native 0.82 or later). `npx expo install` gives Gesture Handler 3 from Expo SDK 58, version 2 before.

| Need | Use |
|---|---|
| Press, toggle, color | CSS transition in the style: `transitionProperty`, `transitionDuration` |
| Loop or first appearance | CSS animation: `animationName` |
| Items appearing, leaving, reordering | `entering`, `exiting`; `itemLayoutAnimation` on a one-column `Animated.FlatList` |
| Screen to screen | the native stack's own transition |
| A sheet that is a screen | `presentation: 'formSheet'`. On Android: at most three heights, no header |
| UI that follows the keyboard | `react-native-keyboard-controller` |

```jsx
// A sheet that follows the finger and settles with its speed
const y = useSharedValue(0), start = useSharedValue(0);
const pan = usePanGesture({
  onActivate: () => { start.set(y.get()); },                 // catch it mid-flight
  onUpdate: e => { const next = start.get() + e.translationY; y.set(next > 0 ? next : next * 0.2); },
  onDeactivate: e => {
    const v = e.velocityY, close = !e.canceled && y.get() + v * 0.5 > height / 2;  // where it would land
    y.set(withSpring(close ? height : 0, { duration: 300, dampingRatio: close ? 1 : 0.8, velocity: v },
      done => { if (done && close) scheduleOnRN(onClose); })); // from react-native-worklets
  },
});
const style = useAnimatedStyle(() => ({ transform: [{ translateY: y.get() }] }));
// <GestureDetector gesture={pan}><Animated.View style={style}>
```

- **Version 2** wrote `Gesture.Pan().onStart().onEnd()`. It still runs in 3 but is deprecated.
- **Spring `duration` is the felt time.** The spring takes 1.5 times as long: 300 ends after 450 ms. `stiffness` and `damping` are ignored beside it.
- **Curves:** `cubicBezier(0.23, 1, 0.32, 1)` in CSS transitions, `Easing.bezier(...)` in `withTiming`.
- **Reduced motion:** by default `withTiming` and `withSpring` jump to the end, so a replacement crossfade vanishes too. Give that fade `reduceMotion: ReduceMotion.Never`. For CSS transitions, branch on `useReducedMotion()`, which reads the setting only when the app starts.
- **`scheduleOnRN`** takes a function defined in the component or module, not inside the worklet. Never in `onUpdate`.
- **Never** set React state on each frame, touch a shared value while rendering, or animate `height`, `margin`, `elevation` or blur strength. Fade a layer that already has the shadow or blur.
- **Haptics:** `expo-haptics`; on Android its `performAndroidHapticsAsync`. iPhones stay silent in Low Power Mode, so never the only signal.

## SwiftUI

```swift
withAnimation(.smooth(duration: 0.3)) { isOpen.toggle() }          // no bounce, the default choice
withAnimation(.spring(duration: 0.4, bounce: 0.2)) { offset = 0 }  // after a throw only
```

- **Springs keep their speed.** From iOS 17 gesture callbacks record the finger's speed, and a spring started in `onEnded` continues it. Do not calculate a starting velocity.
- **Shared element:** `matchedGeometryEffect` within a screen. Between screens (iOS 18), `.matchedTransitionSource(id:in:)` on the thumbnail and `.navigationTransition(.zoom(sourceID:in:))` on the destination's outermost view.
- **Numbers:** `.contentTransition(.numericText(value: total))` (iOS 17) does nothing unless the change is animated: `.animation(.smooth, value: total)`.
- **Reduced motion:** `@Environment(\.accessibilityReduceMotion)`, then opacity only. For sheets, iOS 27 has `.navigationTransition(.crossFade)`.
- **Haptics** (iOS 17): `.sensoryFeedback(.selection, trigger: value)`. System controls have their own.

## Jetpack Compose

- **Default `spring()` is stiff** (1500, no bounce). `Spring.StiffnessMediumLow` (400) is calmer.
- **With Material 3** (1.5), use `MaterialTheme.motionScheme`: `defaultSpatialSpec()` for position and size, `defaultEffectsSpec()` for color and fades, which must not bounce.
- **Gestures:** `Animatable`, `snapTo` while dragging, then `animateTo(target, initialVelocity = v)` in pixels per second.
- **Read moving values inside** `Modifier.graphicsLayer { }` or `offset { }`, so nothing recomposes.
- **Shared elements** (1.10): `sharedElement` for the same picture, `sharedBounds` for text.
- **Predictive back:** follow `PredictiveBackHandler` progress. On `CancellationException`, restore and rethrow.
- **Animations turned off** are handled: they end on the next frame. Check your own frame code.

## Check

Judge smoothness only in a **release** build on a slow phone. Say what you ran.
