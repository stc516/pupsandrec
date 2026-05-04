import React, { useEffect, useRef } from 'react';
import { Animated, Easing } from 'react-native';
import type { SvgProps } from 'react-native-svg';
import { Circle, Ellipse, Path, Polygon, Rect, Svg, Text as SvgText } from 'react-native-svg';

export type HuskyExpression = 'HAPPY' | 'SAD' | 'EXCITED' | 'CURIOUS';

type HuskyMascotProps = {
  /**
   * Scales the whole component.
   */
  size?: number;
  /**
   * Toggles breathing idle loop.
   */
  animate?: boolean;
  /**
   * Kept for compatibility; this spec focuses on the cheerful pose.
   */
  expression?: HuskyExpression;
  /**
   * Hero cards: slightly lifted charcoal fur so it reads on dark blue without a blue tint.
   */
  tone?: 'default' | 'onDark';
  svgProps?: SvgProps;
};

/** Black / charcoal husky — no bright blue fur or eyes */
const BRAND = {
  fur: '#1A1A1E',
  furDeep: '#121216',
  eyeIris: '#3A3A42',
  eyePupil: '#0D0D10',
  coral: '#FF6B3D',
  tonguePink: '#FF6B8A',
  cream: '#FFF8F3',
  pawToes: '#f0f0f0',
};

/** On dark blue hero: a touch lighter charcoal so silhouette stays visible */
const ON_DARK = {
  ...BRAND,
  fur: '#3F3F48',
  furDeep: '#2A2A30',
  eyeIris: '#2E2E34',
  eyePupil: '#0A0A0C',
};

const STAR = '★';

export function HuskyMascot({
  size = 90,
  animate = true,
  expression = 'HAPPY',
  tone = 'default',
  svgProps,
}: HuskyMascotProps) {
  const C = tone === 'onDark' ? ON_DARK : BRAND;
  const fur = C.fur;
  const furDeep = C.furDeep;
  const scale = useRef(new Animated.Value(1)).current;
  const translateX = useRef(new Animated.Value(-2)).current;

  useEffect(() => {
    if (!animate) {
      scale.setValue(1);
      translateX.setValue(0);
      return;
    }

    const breatheLoop = Animated.loop(
      Animated.sequence([
        Animated.timing(scale, {
          toValue: 1.04,
          duration: 2200,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
        Animated.timing(scale, {
          toValue: 1,
          duration: 2200,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
      ]),
    );

    const swayDelayMs = 600;
    const swayLoop = Animated.loop(
      Animated.sequence([
        Animated.delay(swayDelayMs),
        Animated.timing(translateX, {
          toValue: 2,
          duration: 1500,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
        Animated.timing(translateX, {
          toValue: -2,
          duration: 1500,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
      ]),
    );

    Animated.parallel([breatheLoop, swayLoop]).start();
    return () => {
      breatheLoop.stop();
      swayLoop.stop();
    };
  }, [animate, scale, translateX]);

  const isSad = expression === 'SAD';

  // Mouth: spec gives smile. For SAD we subtly swap to a downward curve.
  const smileD = 'M53 74 Q60 80 67 74';
  const sadSmileD = 'M53 78 Q60 72 67 78';

  return (
    <Animated.View style={{ transform: [{ translateX }, { scale }] }}>
      <Svg width={size} height={size} viewBox="0 0 120 160" fill="none" {...svgProps}>
        {/* BODY (Duolingo-style round chonk) */}
        <Ellipse cx="60" cy="115" rx="30" ry="28" fill={fur} />
        {/* Belly patch */}
        <Ellipse cx="60" cy="120" rx="18" ry="18" fill={C.cream} />
        {/* Coral collar/bandana */}
        <Rect x="42" y="95" width="36" height="10" rx="5" fill={C.coral} />
        {/* Star centered on collar */}
        <SvgText x="60" y="103" fontSize="10" fill="#ffffff" textAnchor="middle">
          {STAR}
        </SvgText>

        {/* LEFT ARM/PAW */}
        <Ellipse
          cx="28"
          cy="108"
          rx="9"
          ry="14"
          fill={fur}
          transform="rotate(-15 28 108)"
        />
        <Circle cx="22" cy="120" r="8" fill={C.cream} />
        <Circle cx="16" cy="114" r="3" fill={C.pawToes} />
        <Circle cx="22" cy="114" r="3" fill={C.pawToes} />
        <Circle cx="28" cy="114" r="3" fill={C.pawToes} />

        {/* RIGHT ARM/PAW */}
        <Ellipse
          cx="92"
          cy="108"
          rx="9"
          ry="14"
          fill={fur}
          transform="rotate(15 92 108)"
        />
        <Circle cx="98" cy="120" r="8" fill={C.cream} />
        <Circle cx="92" cy="114" r="3" fill={C.pawToes} />
        <Circle cx="98" cy="114" r="3" fill={C.pawToes} />
        <Circle cx="104" cy="114" r="3" fill={C.pawToes} />

        {/* HEAD (coordinates from brand spec) */}
        <Ellipse cx="60" cy="58" rx="34" ry="32" fill={C.cream} />

        {/* Ears (outer white, inner dark) */}
        <Polygon points="30,36 20,14 44,28" fill={C.cream} />
        <Polygon points="90,36 100,14 76,28" fill={C.cream} />
        <Polygon points="32,34 24,18 42,28" fill={furDeep} />
        <Polygon points="88,34 96,18 78,28" fill={furDeep} />

        {/* Dark head cap */}
        <Ellipse cx="60" cy="44" rx="28" ry="20" fill={furDeep} />

        {/* White face mask */}
        <Ellipse cx="60" cy="64" rx="22" ry="18" fill={C.cream} />

        {/* Eyes */}
        <Circle cx="47" cy="54" r="8" fill={C.cream} />
        <Circle cx="73" cy="54" r="8" fill={C.cream} />
        <Circle cx="47" cy="54" r="5" fill={C.eyeIris} />
        <Circle cx="73" cy="54" r="5" fill={C.eyeIris} />
        <Circle cx="48" cy="53" r="2.5" fill={C.eyePupil} />
        <Circle cx="74" cy="53" r="2.5" fill={C.eyePupil} />
        <Circle cx="49" cy="52" r="1" fill={C.cream} />
        <Circle cx="75" cy="52" r="1" fill={C.cream} />

        {/* Nose */}
        <Ellipse cx="60" cy="68" rx="7" ry="5" fill={furDeep} />
        <Ellipse cx="59" cy="66" rx="2" ry="1.5" fill="rgba(255,255,255,0.4)" />

        {/* Mouth + tongue */}
        <Path
          d={isSad ? sadSmileD : smileD}
          stroke={furDeep}
          strokeWidth={2.5}
          fill="none"
          strokeLinecap="round"
        />
        <Ellipse
          cx="60"
          cy="79"
          rx="5"
          ry="4"
          fill={C.tonguePink}
          opacity={isSad ? 0.35 : 1}
        />
      </Svg>
    </Animated.View>
  );
}

export default HuskyMascot;

