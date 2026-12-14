import { ApplicationRef } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { CoachmarkService } from '../service/coachmark.service';
import { provideCoachmark } from '../config/coachmark.config';

describe('CoachmarkComponent (rendered overlay)', () => {
  let service: CoachmarkService;
  let target: HTMLElement;

  async function render() {
    TestBed.inject(ApplicationRef).tick();
    await Promise.resolve();
    TestBed.inject(ApplicationRef).tick();
  }

  function setup(config = {}) {
    TestBed.configureTestingModule({ providers: [provideCoachmark(config)] });
    service = TestBed.inject(CoachmarkService);
    target = document.createElement('button');
    document.body.appendChild(target);
  }

  beforeEach(() => vi.useFakeTimers());
  afterEach(() => {
    service.destroy();
    vi.useRealTimers();
    document.body.innerHTML = '';
  });

  it('shows header, body and a Done button for a single coachmark', async () => {
    setup();
    service.setPopover({ element: target, header: 'Hello', body: 'World' });
    service.open(target);
    vi.runOnlyPendingTimers();
    await render();

    const dialog = document.querySelector('[role="dialog"]')!;
    expect(dialog).not.toBeNull();
    expect(dialog.getAttribute('aria-modal')).toBe('true');
    expect(dialog.textContent).toContain('Hello');
    expect(dialog.textContent).toContain('World');
    const buttons = Array.from(dialog.querySelectorAll('button')).map(b => b.textContent?.trim());
    expect(buttons).toEqual(['Done']);
  });

  it('shows Skip, Next and progress during a tour, with custom labels', async () => {
    setup({ showProgress: true, labels: { skip: 'Not now', next: 'Continue' } });
    const second = document.createElement('button');
    document.body.appendChild(second);
    service.startTour([{ element: target, header: 'A' }, { element: second, header: 'B' }]);
    vi.runOnlyPendingTimers();
    await render();

    const dialog = document.querySelector('[role="dialog"]')!;
    const buttons = Array.from(dialog.querySelectorAll('button')).map(b => b.textContent?.trim());
    expect(buttons).toEqual(['Not now', 'Continue']);
    expect(dialog.textContent).toContain('1 of 2');
  });

  it('uses the built-in icon by default and the icon classes when configured', async () => {
    setup();
    service.setPopover({ element: target, header: 'x' });
    service.open(target);
    vi.runOnlyPendingTimers();
    await render();
    expect(document.querySelector('.lume-icon svg')).not.toBeNull();

    service.configure({ iconBaseClass: 'my-icons', defaultIconClass: 'my-icon-info' });
    await render();
    const span = document.querySelector('.lume-icon span')!;
    expect(span.className).toContain('my-icons');
    expect(span.className).toContain('my-icon-info');
  });

  it('sets dir on the popover', async () => {
    setup({ dir: 'rtl' });
    service.setPopover({ element: target, header: 'x' });
    service.open(target);
    vi.runOnlyPendingTimers();
    await render();
    expect(document.querySelector('[role="dialog"]')!.getAttribute('dir')).toBe('rtl');
  });

  it('closes on backdrop click only when enabled', async () => {
    setup({ closeOnBackdropClick: true });
    service.setPopover({ element: target, header: 'x' });
    service.open(target);
    vi.runOnlyPendingTimers();
    await render();
    (document.querySelector('.lume-overlay') as HTMLElement).click();
    vi.advanceTimersByTime(400);
    expect(service.overlayVisible()).toBe(false);
  });
});
