import { useEffect, useState } from "react";
import type { Phase, Status } from "../state/timer";

type Mood = "typing" | "eating" | "sleeping";
const MOOD: Record<Phase, Mood> = {
  focus: "typing",
  shortBreak: "eating",
  longBreak: "sleeping",
};
const LABEL: Record<Mood, string> = {
  typing: "Bunny typing on a tiny laptop",
  eating: "Bunny eating a carrot",
  sleeping: "Bunny napping",
};

function Head({ mood }: { mood: Mood }) {
  return (
    <>
      <g className="ear ear-left">
        <ellipse className="fur" cx="80" cy="40" rx="13" ry="32" transform="rotate(-9 80 40)" />
        <ellipse className="pink" cx="80" cy="43" rx="6" ry="21" transform="rotate(-9 80 43)" />
      </g>
      <g className="ear ear-right">
        <ellipse className="fur" cx="120" cy="40" rx="13" ry="32" transform="rotate(9 120 40)" />
        <ellipse className="pink" cx="120" cy="43" rx="6" ry="21" transform="rotate(9 120 43)" />
      </g>
      <ellipse className="fur" cx="100" cy="92" rx="43" ry="35" />
      <ellipse className="blush" cx="72" cy="101" rx="8" ry="5" />
      <ellipse className="blush" cx="128" cy="101" rx="8" ry="5" />
      {mood === "sleeping" ? (
        <path className="line" d="M77 91q6 6 12 0M111 91q6 6 12 0" />
      ) : (
        <g className="eyes">
          <circle className="ink" cx="84" cy="91" r="5" />
          <circle className="ink" cx="116" cy="91" r="5" />
          <circle className="shine" cx="86" cy="89" r="1.7" />
          <circle className="shine" cx="118" cy="89" r="1.7" />
        </g>
      )}
      <ellipse className="nose" cx="100" cy="98" rx="4" ry="3" />
      <path className="line thin" d="M100 101q-1 6-7 5M100 101q1 6 7 5" />
    </>
  );
}

function Body() {
  return (
    <>
      <ellipse className="fur" cx="100" cy="150" rx="38" ry="34" />
      <ellipse className="belly" cx="100" cy="154" rx="23" ry="23" />
      <ellipse className="fur" cx="76" cy="181" rx="17" ry="9" />
      <ellipse className="fur" cx="124" cy="181" rx="17" ry="9" />
    </>
  );
}

function Typing() {
  return (
    <>
      <Body />
      <g className="nod">
        <Head mood="typing" />
      </g>
      <rect className="laptop" x="66" y="134" width="68" height="43" rx="7" />
      <path
        className="laptop-mark"
        d="M100 163c-12-8-9-16-4-16 2 0 4 2 4 4 0-2 2-4 4-4 5 0 8 8-4 16z"
      />
      <rect className="laptop-base" x="54" y="176" width="92" height="8" rx="4" />
      <ellipse className="fur paw paw-left" cx="61" cy="168" rx="10" ry="8" />
      <ellipse className="fur paw paw-right" cx="139" cy="168" rx="10" ry="8" />
    </>
  );
}

function Eating() {
  return (
    <>
      <Body />
      <Head mood="eating" />
      <g className="carrot">
        <path className="leaf" d="M100 148q-13 6-15 17M100 148v21M100 148q13 6 15 17" />
        <path className="carrot-body" d="M100 109c7 0 14 33 11 40-2 6-20 6-22 0-3-7 4-40 11-40z" />
        <path className="carrot-line" d="M94 127h7M100 137h8" />
      </g>
      <ellipse className="fur" cx="83" cy="138" rx="10" ry="8" />
      <ellipse className="fur" cx="117" cy="138" rx="10" ry="8" />
    </>
  );
}

function Sleeping() {
  return (
    <>
      <ellipse className="cushion" cx="102" cy="178" rx="80" ry="13" />
      <g className="breathe">
        <circle className="belly" cx="168" cy="146" r="12" />
        <ellipse className="fur" cx="122" cy="146" rx="48" ry="33" />
        <path className="line thin soft" d="M138 170q-6-22 16-26" />
      </g>
      <g transform="translate(-24 56) rotate(-8 100 92)">
        <Head mood="sleeping" />
      </g>
      <ellipse className="fur" cx="112" cy="174" rx="14" ry="8" />
      <path className="z z1" d="M124 88h10l-10 12h10" />
      <path className="z z2" d="M142 64h13l-13 15h13" />
      <path className="z z3" d="M162 36h16l-16 18h16" />
    </>
  );
}

interface Props {
  phase: Phase;
  status: Status;
  completedSeq: number;
}

export function Bunny({ phase, status, completedSeq }: Props) {
  const [hopping, setHopping] = useState(false);
  const [seenSeq, setSeenSeq] = useState(completedSeq);
  if (completedSeq !== seenSeq) {
    setSeenSeq(completedSeq);
    setHopping(true);
  }
  useEffect(() => {
    if (!hopping) return;
    const id = setTimeout(() => setHopping(false), 1300);
    return () => clearTimeout(id);
  }, [hopping]);

  const mood = MOOD[phase];
  return (
    <svg
      className={`bunny ${mood}${hopping ? " hop" : ""}`}
      data-status={status}
      viewBox="0 0 200 200"
      role="img"
      aria-label={LABEL[mood]}
    >
      <ellipse className="shadow" cx="100" cy="189" rx="52" ry="6" />
      <g className="hopper">
        <g className="pose" key={mood}>
          {mood === "typing" && <Typing />}
          {mood === "eating" && <Eating />}
          {mood === "sleeping" && <Sleeping />}
        </g>
      </g>
    </svg>
  );
}
