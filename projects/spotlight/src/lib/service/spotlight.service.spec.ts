import { TestBed } from '@angular/core/testing';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { SpotlightEntry, SpotlightService } from './spotlight.service';
import { provideSpotlight } from '../config/spotlight.config';

function entry(order: number, type: 'circle' | 'box' = 'box'): SpotlightEntry {
  const element = document.createElement('div');
  document.body.appendChild(element);
  return { order, type, element };
}

const lit = (e: SpotlightEntry) => e.element.classList.contains('spotlight-target');

describe('SpotlightService', () => {
  let service: SpotlightService;

  function setup(providers: unknown[] = []) {
    TestBed.configureTestingModule({ providers: providers as never[] });
    service = TestBed.inject(SpotlightService);
  }

  beforeEach(() => vi.useFakeTimers());
  afterEach(() => {
    vi.useRealTimers();
    document.body.innerHTML = '';
  });

  it('adds its styles to the page once', () => {
    setup();
    service.init();
    service.init();
    const styles = Array.from(document.head.querySelectorAll('style')).filter(s =>
      s.textContent?.includes('.spotlight-target'),
    );
    expect(styles.length).toBe(1);
  });

  it('runs a tour in spotOrder order and ends after the last', async () => {
    const onTourEnd = vi.fn();
    setup([provideSpotlight({ onTourEnd })]);
    const [b, a, c] = [entry(2), entry(1, 'circle'), entry(3)];
    [b, a, c].forEach(e => service.register(e));

    service.start();
    expect(service.active()).toBe(true);
    expect(service.total()).toBe(3);
    expect(lit(a)).toBe(true);
    expect(a.element.classList.contains('box')).toBe(false);

    let p = service.next();
    vi.advanceTimersByTime(400);
    await p;
    expect(lit(a)).toBe(false);
    expect(lit(b)).toBe(true);
    expect(b.element.classList.contains('box')).toBe(true);

    p = service.next();
    vi.advanceTimersByTime(400);
    await p;
    p = service.next();
    vi.advanceTimersByTime(400);
    await p;
    expect(service.active()).toBe(false);
    expect(lit(c)).toBe(false);
    expect(onTourEnd).toHaveBeenCalledTimes(1);
  });

  it('works with a single element', () => {
    setup();
    const a = entry(1);
    service.register(a);
    service.start();
    expect(lit(a)).toBe(true);
  });

  it('stop() ends the tour and clears the highlight at once', () => {
    setup();
    const a = entry(1);
    service.register(a);
    service.register(entry(2));
    service.start();
    service.stop();
    expect(service.active()).toBe(false);
    expect(lit(a)).toBe(false);
  });

  it('click toggles a single highlight outside a tour', async () => {
    setup();
    const [a, b] = [entry(1), entry(2)];
    service.register(a);
    service.register(b);

    service.handleClick(a);
    expect(lit(a)).toBe(true);
    service.handleClick(b);
    vi.advanceTimersByTime(400);
    expect(lit(a)).toBe(false);
    expect(lit(b)).toBe(true);
    service.handleClick(b);
    vi.advanceTimersByTime(400);
    expect(lit(b)).toBe(false);
  });

  it('respects toggleOnClick and advanceOnClick', () => {
    setup([provideSpotlight({ toggleOnClick: false, advanceOnClick: false })]);
    const [a, b] = [entry(1), entry(2)];
    service.register(a);
    service.register(b);
    service.handleClick(a);
    expect(lit(a)).toBe(false);

    service.start();
    service.handleClick(a);
    vi.advanceTimersByTime(400);
    expect(service.currentIndex()).toBe(0);
  });

  it('moves on when the lit element is removed during a tour', () => {
    setup();
    const [a, b] = [entry(1), entry(2)];
    service.register(a);
    service.register(b);
    service.start();
    service.unregister(a);
    expect(lit(a)).toBe(false);
    expect(lit(b)).toBe(true);
    expect(service.total()).toBe(1);
  });

  it('does not register the same element twice', () => {
    setup();
    const a = entry(1);
    service.register(a);
    service.register(a);
    service.start();
    expect(service.total()).toBe(1);
  });

  describe('outside clicks', () => {
    const outside = () => {
      const el = document.createElement('p');
      document.body.appendChild(el);
      return el;
    };

    it('moves the tour on when clicking outside the lit element', async () => {
      setup();
      const [a, b] = [entry(1), entry(2)];
      service.register(a);
      service.register(b);
      service.start();
      vi.advanceTimersByTime(1); // arm the listener
      outside().click();
      vi.advanceTimersByTime(400);
      await Promise.resolve();
      expect(lit(a)).toBe(false);
      expect(lit(b)).toBe(true);
    });

    it('ignores the click that started the tour', () => {
      setup();
      const [a, b] = [entry(1), entry(2)];
      service.register(a);
      service.register(b);
      const trigger = outside();
      trigger.addEventListener('click', () => service.start());
      trigger.click();
      vi.advanceTimersByTime(500);
      expect(service.currentIndex()).toBe(0);
      expect(lit(a)).toBe(true);
    });

    it('does not skip steps on rapid outside clicks', async () => {
      setup();
      const [a, b, c] = [entry(1), entry(2), entry(3)];
      [a, b, c].forEach(e => service.register(e));
      service.start();
      vi.advanceTimersByTime(1);
      const out = outside();
      out.click();
      out.click();
      vi.advanceTimersByTime(400);
      await Promise.resolve();
      expect(lit(b)).toBe(true);
      expect(service.currentIndex()).toBe(1);
    });

    it('closes a single highlight when clicking outside it', () => {
      setup();
      const a = entry(1);
      service.register(a);
      service.handleClick(a);
      vi.advanceTimersByTime(1);
      outside().click();
      vi.advanceTimersByTime(400);
      expect(lit(a)).toBe(false);
    });

    it('keeps a single highlight when clicking inside it', () => {
      setup();
      const a = entry(1);
      const child = document.createElement('span');
      a.element.appendChild(child);
      service.register(a);
      service.handleClick(a);
      vi.advanceTimersByTime(1);
      child.dispatchEvent(new MouseEvent('click', { bubbles: true }));
      vi.advanceTimersByTime(400);
      expect(lit(a)).toBe(true);
    });

    it('can be switched off', async () => {
      setup([provideSpotlight({ advanceOnOutsideClick: false, closeOnOutsideClick: false })]);
      const [a, b] = [entry(1), entry(2)];
      service.register(a);
      service.register(b);
      service.handleClick(a);
      vi.advanceTimersByTime(1);
      outside().click();
      vi.advanceTimersByTime(400);
      expect(lit(a)).toBe(true);

      service.start();
      vi.advanceTimersByTime(1);
      outside().click();
      vi.advanceTimersByTime(400);
      await Promise.resolve();
      expect(service.currentIndex()).toBe(0);
    });
  });

  it('start(group) only visits elements of that group', () => {
    setup();
    const a = { ...entry(1), group: 'home' };
    const b = { ...entry(2), group: 'home' };
    const other = entry(0);
    [a, b, other].forEach(e => service.register(e));
    service.start('home');
    expect(service.total()).toBe(2);
    expect(lit(a)).toBe(true);
    expect(lit(other)).toBe(false);
  });
});
