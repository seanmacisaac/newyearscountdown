import { COUNTRY_BY_CODE } from "./data/countries";
import { slotAt, type Granted, type Slot } from "./rotation";
import type { Moment, Season } from "./schedule";

export interface Request {
  code: string;
  quiz: boolean;
}

/** Countries people have asked for. Each takes over one whole slot, in the order asked. */
export class Requests {
  readonly queue: Request[] = [];
  private readonly granted = new Map<number, Granted>();
  private readonly lastVisit = new Map<string, number>();
  private latestSlot = -Infinity;

  /** Asking for a quiz upgrades a country already waiting, as a double click arrives after its clicks. */
  add(code: string, quiz: boolean): void {
    if (!COUNTRY_BY_CODE.has(code)) return;
    const waiting = this.queue.find((request) => request.code === code);
    if (waiting) waiting.quiz ||= quiz;
    else this.queue.push({ code, quiz });
  }

  slotAt(season: Season, next: Moment, now: number): Slot | undefined {
    const planned = slotAt(season, next, now, this.granted);
    if (!planned || planned.slotStartsAt <= this.latestSlot) return planned;
    const isFirstLook = this.latestSlot === -Infinity;
    this.latestSlot = planned.slotStartsAt;
    if (!isFirstLook) this.grantNext(season, planned.slotStartsAt);
    const slot = slotAt(season, next, now, this.granted);
    if (slot && !slot.quizOn)
      this.lastVisit.set(slot.featured.code, slot.featured.visit);
    return slot;
  }

  private grantNext({ moments }: Season, slotStartsAt: number): void {
    const request = this.queue.shift();
    if (!request) return;
    const { code, quiz } = request;
    for (const { at, celebrants } of moments) {
      const celebrant = celebrants.find((candidate) => candidate.code === code);
      if (!celebrant) continue;
      const seen = this.lastVisit.get(code);
      const visit = quiz ? (seen ?? 0) : (seen ?? -1) + 1;
      this.granted.set(slotStartsAt, {
        showing: { ...celebrant, at, visit },
        quiz,
      });
    }
  }
}
