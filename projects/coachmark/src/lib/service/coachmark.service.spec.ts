import { TestBed } from '@angular/core/testing';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { CoachmarkService, CoachmarkStep } from './coachmark.service';
import { provideCoachmark } from '../config/coachmark.config';

function makeTarget(id: string): HTMLElement {
  const el = document.createElement('button');
  el.id = id;
  document.body.appendChild(el);
  return el;
}

describe('CoachmarkService', () => {
  let service: CoachmarkService;
  let steps: CoachmarkStep[];

  function setup(providers: unknown[] = []) {
    TestBed.configureTestingModule({ providers: providers as never[] });
    service = TestBed.inject(CoachmarkService);
  }

  beforeEach(() => {
    vi.useFakeTimers();
    steps = ['a', 'b', 'c'].map(id => ({ element: makeTarget(id), header: `H-${id}`, body: `B-${id}` }));
  });

  afterEach(() => {
    service?.destroy();
    vi.useRealTimers();
    document.body.innerHTML = '';
    document.documentElement.removeAttribute('dir');
  });

  it('mounts the overlay on <body> when there is no <ion-app>', () => {
    setup();
    service.init();
    expect(document.body.querySelector('lume-coachmark')).not.toBeNull();
  });

  it('mounts inside <ion-app> when present', () => {
    const ionApp = document.createElement('ion-app');
    document.body.appendChild(ionApp);
    setup();
    service.init();
    expect(ionApp.querySelector('lume-coachmark')).not.toBeNull();
  });

  it('uses the configured host selector', () => {
    const host = document.createElement('div');
    host.id = 'my-host';
    document.body.appendChild(host);
    setup([provideCoachmark({ host: '#my-host' })]);
    service.init();
    expect(host.querySelector('lume-coachmark')).not.toBeNull();
  });

  it('only mounts once', () => {
    setup();
    service.init();
    service.init();
    expect(document.querySelectorAll('lume-coachmark').length).toBe(1);
  });

  it('runs a tour step by step and closes after the last one', () => {
    const onClose = vi.fn();
    const onStepChange = vi.fn();
    setup([provideCoachmark({ onClose, onStepChange })]);
    service.startTour(steps);
    expect(service.overlayVisible()).toBe(true);
    expect(service.currentPopover().header).toBe('H-a');
    expect(service.inTour()).toBe(true);
    expect(service.primaryLabel()).toBe('Next');

    service.next();
    vi.advanceTimersByTime(350 + 300 + 50);
    expect(service.currentIndex()).toBe(1);
    expect(service.currentPopover().header).toBe('H-b');

    service.next();
    vi.advanceTimersByTime(700);
    expect(service.currentIndex()).toBe(2);
    expect(service.isLastStep()).toBe(true);
    expect(service.primaryLabel()).toBe('Done');

    service.next();
    vi.advanceTimersByTime(400);
    expect(service.overlayVisible()).toBe(false);
    expect(onClose).toHaveBeenCalledTimes(1);
    expect(onStepChange.mock.calls.map(c => c[0])).toEqual([0, 1, 2]);
  });

  it('ignores a second next() while the first is animating', () => {
    setup();
    service.startTour(steps);
    service.next();
    service.next();
    vi.advanceTimersByTime(1000);
    expect(service.currentIndex()).toBe(1);
  });

  it('skip() ends the tour', () => {
    setup();
    service.startTour(steps);
    service.skip();
    vi.advanceTimersByTime(400);
    expect(service.overlayVisible()).toBe(false);
    expect(service.steps()).toEqual([]);
  });

  it('skips steps whose element is missing', () => {
    setup();
    service.startTour([{ element: null, header: 'gone' }, steps[1]]);
    vi.advanceTimersByTime(1000);
    expect(service.currentPopover().header).toBe('H-b');
  });

  it('does nothing for an empty tour', () => {
    setup();
    service.startTour([]);
    expect(service.overlayVisible()).toBe(false);
  });

  it('closes on Escape when enabled, not when disabled', () => {
    setup();
    service.startTour(steps);
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
    vi.advanceTimersByTime(400);
    expect(service.overlayVisible()).toBe(false);

    service.configure({ closeOnEscape: false });
    service.startTour(steps);
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
    vi.advanceTimersByTime(400);
    expect(service.overlayVisible()).toBe(true);
  });

  it('places text away from the screen edge', () => {
    setup();
    service.open(new MouseEvent('click', { clientX: 5, clientY: 5 }));
    expect(service.textPositionX()).toBe('right');
    expect(service.textPositionY()).toBe('bottom');

    service.open(new MouseEvent('click', { clientX: window.innerWidth - 5, clientY: window.innerHeight - 5 }));
    expect(service.textPositionX()).toBe('left');
    expect(service.textPositionY()).toBe('top');
  });

  it('merges labels and resolves direction from config or <html dir>', () => {
    setup([provideCoachmark({ labels: { next: 'Continue' } })]);
    expect(service.config().labels.next).toBe('Continue');
    expect(service.config().labels.skip).toBe('Skip');

    expect(service.resolvedDir()).toBe('ltr');
    document.documentElement.setAttribute('dir', 'rtl');
    expect(service.resolvedDir()).toBe('rtl');
    service.configure({ dir: 'ltr' });
    expect(service.resolvedDir()).toBe('ltr');
  });

  it('formats progress text', () => {
    setup([provideCoachmark({ labels: { progress: 'Step {current}/{total}' } })]);
    service.startTour(steps);
    expect(service.progressText()).toBe('Step 1/3');
  });

  it('destroy() removes the overlay', () => {
    setup();
    service.init();
    service.destroy();
    expect(document.querySelector('lume-coachmark')).toBeNull();
  });
});
