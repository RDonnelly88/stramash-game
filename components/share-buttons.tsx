"use client";

import { Check, Download, Share2, Swords } from "lucide-react";
import { useState, type ReactNode } from "react";

import { Go, Quiet } from "@/components/button";
import { drawCard, type Card } from "@/lib/share-card";

const onPhone = () => window.matchMedia("(pointer: coarse)").matches;

type Props = { text: () => string };

/** Sends a message: a phone's own share sheet, straight into a group chat; elsewhere the clipboard. */
function Send({ text, as: Button, children }: Props & { as: typeof Go; children: ReactNode }) {
  const [copied, setCopied] = useState(false);
  const share = async () => {
    try {
      if (navigator.share && onPhone()) await navigator.share({ text: text() });
      else {
        await navigator.clipboard.writeText(text());
        setCopied(true);
      }
    } catch {}
  };
  return (
    <>
      <Button onClick={share}>
        {copied ? (
          <>
            <Check className="size-5" aria-hidden />
            Copied
          </>
        ) : (
          children
        )}
      </Button>
      <output className="sr-only">{copied ? "Copied to the clipboard" : ""}</output>
    </>
  );
}

export const ShareButton = ({ text }: Props) => (
  <Send text={text} as={Go}>
    <Share2 className="size-5" aria-hidden />
    Share
  </Send>
);

/** Hands the day to somebody else, with the score to beat. */
export const ChallengeButton = ({ text }: Props) => (
  <Send text={text} as={Quiet}>
    <Swords className="size-5" aria-hidden />
    Beat my score
  </Send>
);

/** The result as a picture: shared from a phone, saved anywhere else. */
export function CardButton({ card }: { card: Card }) {
  const save = async () => {
    const blob = await drawCard(card);
    if (!blob) return;
    const file = new File([blob], `stramash-${card.day}.png`, { type: "image/png" });
    if (onPhone() && navigator.canShare?.({ files: [file] })) {
      await navigator.share({ files: [file] }).catch(() => {});
      return;
    }
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = file.name;
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 10_000);
  };
  return (
    <Quiet onClick={save}>
      <Download className="size-5" aria-hidden />
      Picture
    </Quiet>
  );
}
