import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { afterEach, describe, expect, it } from 'vitest';
import { CoachmarkDirective } from './coachmark.directive';
import { CoachmarkService } from '../service/coachmark.service';
import { provideCoachmark } from '../config/coachmark.config';

@Component({
  imports: [CoachmarkDirective],
  template: `
    <button id="custom" lumeCoachmark header="Title" body="Text" iconClass="i-star">Custom</button>
    <button id="plain" lumeCoachmark>Plain</button>
  `,
})
class HostComponent {}

describe('CoachmarkDirective', () => {
  afterEach(() => {
    TestBed.inject(CoachmarkService).destroy();
    document.body.innerHTML = '';
  });

  function setup() {
    TestBed.configureTestingModule({
      imports: [HostComponent],
      providers: [provideCoachmark({ defaultHeader: 'Default H', defaultBody: 'Default B' })],
    });
    const fixture = TestBed.createComponent(HostComponent);
    fixture.detectChanges();
    return { fixture, service: TestBed.inject(CoachmarkService) };
  }

  it('opens with its own header, body and icon on click', () => {
    const { fixture, service } = setup();
    fixture.nativeElement.querySelector('#custom').click();
    expect(service.overlayVisible()).toBe(true);
    expect(service.currentPopover()).toMatchObject({ header: 'Title', body: 'Text', iconClass: 'i-star' });
  });

  it('falls back to the configured default text', () => {
    const { fixture, service } = setup();
    fixture.nativeElement.querySelector('#plain').click();
    expect(service.currentPopover()).toMatchObject({ header: 'Default H', body: 'Default B' });
  });
});
