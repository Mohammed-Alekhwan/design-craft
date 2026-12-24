# Native apps: iOS and Android

The platform decides structure, navigation and controls. The brand shows in color, type, content and small moments. Motion code is in [native-motion.md](native-motion.md).

## Never fake these

- **System bars, keyboard, home indicator.** Content runs under them, controls stay inside the safe area.
- **Standard controls.** A look-alike tab bar, switch, sheet or picker misses text scaling, screen readers and every system redesign.
- **Back.** Gesture and button always return to the previous place. Interrupt only when data would be lost.
- **Permission dialogs.** Ask at first use, not at launch. iOS stops asking after one refusal, Android after two.
- **First start:** as in [onboarding](product-ui.md#notifications-surroundings-onboarding).
- **Text size.** Use text styles or `sp`. Never switch scaling off or fix a row's height.
- **Glass.** No blurred panels in its place on Android or older iOS. Use the plain system surface.

Web habits to drop: hover, hamburger menus, footers, a card around every row, centered pop-ups for tasks, toasts on iOS.

## iOS 26 and 27

- **Liquid Glass is for bars and controls floating above content,** never cards, lists or backgrounds. Standard parts get it from a current Xcode; custom bar backgrounds hide it, so remove them. For your own control use `.buttonStyle(.glass)` or `.glassEffect()`, neighbors inside one `GlassEffectContainer`. Apps built for iOS 27 cannot opt out.
- **Tabs** go to places, never do actions, and stay visible. Search is its own: `Tab(role: .search)`.
- **The back swipe starts anywhere in the content,** not only at the edge. Test carousels and swipeable rows against it.
- **Sheets:** Cancel leading, Done trailing, swipe down closes. A confirmation grows from the button that asked, so attach it there.
- **Text:** body 17 pt, minimum 11. At the largest setting body is 53 and large title 60, so size no longer shows rank, and side-by-side items must stack.
- **Targets:** 44 × 44 pt.
- **iPhone Duo folds.** Lay out by size class, never by device or orientation. Give grids an even number of columns so nothing important sits on the fold.

## Android 16 and later

- **Targeting API 36,** the app always draws behind the system bars, so apply insets. Predictive back is on, and `onBackPressed` is never called.
- **A portrait lock is ignored** from 600 dp wide; API 37 removes the last opt-out. Design the wide layout.
- **Material 3 Expressive:** a navigation bar with 3 to 5 places, a rail on wide screens. The drawer and bottom app bar are being retired for the expanded rail and docked toolbar. One floating action button at most.
- **Text** grows to 200%, small text more than large. Never compute sizes from the scale yourself.
- **Targets:** 48 × 48 dp, 8 dp apart. **Dynamic color** needs Android 12 and a fallback.

## React Native, Expo and Flutter

- **Expo `app.json`:** without `"userInterfaceStyle": "automatic"` the app stays light. `android.predictiveBackGestureEnabled` is off until you set it. The starter locks to portrait.
- `SafeAreaView` from `react-native` is deprecated. Use `react-native-safe-area-context`.
- **Real tab bar:** `NativeTabs` from `expo-router/native-tabs` (SDK 58; `unstable-native-tabs` in 54 to 57).
- **Real glass:** `expo-glass-effect`, only after `isGlassEffectAPIAvailable()`.
- **Flutter** draws its own controls, without Liquid Glass (December 2026). Say so; do not imitate it.

## Check

Capture from a simulator or emulator, never a browser. Try dark mode, the largest text, high contrast and right-to-left. Gestures and haptics need a real device. Say which you used.
