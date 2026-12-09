/**
 * A small stand-in for react-native-reanimated in Jest. Reanimated's own mock loads the real
 * library, which cannot start in Jest here. Animations jump straight to their end value, so
 * components render in their final state; tests check behavior, not frames.
 * Add what the app starts using.
 */
const React = require('react');
const { Text, View } = require('react-native');

const toEnd = (value, _config, callback) => {
  callback?.(true);
  return value;
};

/** Entering and exiting animations: chainable builders that do nothing. */
function layoutAnimation() {
  const builder = new Proxy(
    {},
    {
      get: (_, key) =>
        key === 'build' ? () => () => ({ initialValues: {}, animations: {} }) : () => builder,
    },
  );
  return builder;
}

function createAnimatedComponent(Component) {
  return React.forwardRef(function Animated(props, ref) {
    const { entering: _entering, exiting: _exiting, layout: _layout, ...rest } = props;
    return React.createElement(Component, { ...rest, ref });
  });
}

const Animated = {
  View: createAnimatedComponent(View),
  Text: createAnimatedComponent(Text),
  createAnimatedComponent,
};

module.exports = {
  __esModule: true,
  default: Animated,
  ...Animated,
  useSharedValue: (initial) => {
    const ref = React.useRef(null);
    if (ref.current === null) {
      const shared = {
        value: initial,
        get: () => shared.value,
        set: (next) => (shared.value = next),
      };
      ref.current = shared;
    }
    return ref.current;
  },
  useAnimatedStyle: (updater) => updater(),
  useReducedMotion: () => false,
  withTiming: toEnd,
  withSpring: toEnd,
  withDelay: (_delay, animation) => animation,
  withSequence: (...animations) => animations.at(-1),
  cancelAnimation: () => undefined,
  runOnJS: (fn) => fn,
  interpolate: (_value, _input, output) => output.at(-1),
  Easing: new Proxy({}, { get: () => () => (t) => t }),
  ReduceMotion: { System: 'system', Always: 'always', Never: 'never' },
  LayoutAnimationConfig: ({ children }) => children,
  FadeIn: layoutAnimation(),
  FadeInLeft: layoutAnimation(),
  FadeOut: layoutAnimation(),
  ZoomIn: layoutAnimation(),
  ZoomOut: layoutAnimation(),
  LinearTransition: layoutAnimation(),
};
