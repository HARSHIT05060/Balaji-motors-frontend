'use client';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { MotionPathPlugin } from 'gsap/MotionPathPlugin';
import { SplitText } from 'gsap/SplitText';
import { useGSAP } from '@gsap/react';

if (typeof window !== 'undefined') {
  gsap.registerPlugin(ScrollTrigger, MotionPathPlugin, SplitText, useGSAP);
  gsap.defaults({ ease: 'power3.out', duration: 0.9 });
}

export const MOTION_OK = '(prefers-reduced-motion: no-preference)';
export { gsap, ScrollTrigger, MotionPathPlugin, SplitText, useGSAP };
