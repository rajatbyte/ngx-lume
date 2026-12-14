import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { afterEach, describe, expect, it } from 'vitest';
import { SpotlightDirective } from './spotlight.directive';
import { SpotlightService } from '../service/spotlight.service';
import { provideSpotlight } from '../config/spotlight.config';

@Component({
  imports: [SpotlightDirective],
  template: `
    @if (show()) {
      <div id="two" lumeSpotlight [spotOrder]="2">Two</div>
    }
    <div id="one" lumeSpotlight [spotOrder]="1" spotlightType="circle">One</div>
  `,
})
class HostComponent {
  show = signal(true);
}

describe('SpotlightDirective', () => {
  afterEach(() => (document.body.innerHTML = ''));

  function setup() {
    TestBed.configureTestingModule({ imports: [HostComponent], providers: [provideSpotlight({ defaultType: 'circle' })] });
    const fixture = TestBed.createComponent(HostComponent);
    fixture.detectChanges();
    return { fixture, service: TestBed.inject(SpotlightService) };
  }

  it('registers elements and starts with the lowest spotOrder', () => {
    const { fixture, service } = setup();
    service.start();
    const one: HTMLElement = fixture.nativeElement.querySelector('#one');
    expect(service.total()).toBe(2);
    expect(one.classList.contains('spotlight-target')).toBe(true);
  });

  it('uses the configured default shape', () => {
    const { fixture } = setup();
    const two: HTMLElement = fixture.nativeElement.querySelector('#two');
    two.click();
    expect(two.classList.contains('spotlight-target')).toBe(true);
    expect(two.classList.contains('box')).toBe(false);
  });

  it('unregisters when the element is removed', () => {
    const { fixture, service } = setup();
    fixture.componentInstance.show.set(false);
    fixture.detectChanges();
    service.start();
    expect(service.total()).toBe(1);
  });
});
