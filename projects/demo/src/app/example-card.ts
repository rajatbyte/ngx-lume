import { ChangeDetectionStrategy, Component, input, signal } from '@angular/core';

export interface CodeFile {
  label: string;
  code: string;
}

/** A docs-style card: live example plus tabs with the code for it. */
@Component({
  selector: 'demo-example',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <article class="card" [attr.id]="anchor()">
      <header class="head">
        <div class="titles">
          <h3>{{ heading() }}</h3>
          @if (description()) {
            <p>{{ description() }}</p>
          }
        </div>
        <div class="tabs" role="tablist" [attr.aria-label]="heading() + ' views'">
          <button role="tab" type="button" [class.on]="tab() === -1" [attr.aria-selected]="tab() === -1" (click)="tab.set(-1)">Example</button>
          @for (f of files(); track f.label; let i = $index) {
            <button role="tab" type="button" [class.on]="tab() === i" [attr.aria-selected]="tab() === i" (click)="tab.set(i)">{{ f.label }}</button>
          }
        </div>
      </header>

      <div class="demo" [hidden]="tab() !== -1">
        <ng-content />
      </div>

      @if (tab() >= 0 && files()[tab()]; as file) {
        <div class="code">
          <button type="button" class="copy" (click)="copy(file.code)">{{ copied() ? 'Copied' : 'Copy' }}</button>
          <pre><code>{{ file.code }}</code></pre>
        </div>
      }
    </article>
  `,
  styles: `
    :host { display: block; }
    .card {
      background: #fff;
      border: 1px solid var(--line);
      border-radius: 16px;
      overflow: hidden;
      box-shadow: 0 1px 2px rgba(15, 23, 42, 0.04);
      scroll-margin-top: 88px;
    }
    .head {
      display: flex;
      align-items: flex-start;
      justify-content: space-between;
      gap: 16px;
      padding: 18px 20px;
      border-bottom: 1px solid var(--line);
      flex-wrap: wrap;
    }
    h3 { margin: 0; font-size: 16px; font-weight: 600; letter-spacing: -0.01em; }
    .titles p { margin: 4px 0 0; color: var(--muted); font-size: 14px; max-width: 56ch; }
    .tabs { display: inline-flex; background: var(--subtle); border-radius: 10px; padding: 3px; gap: 2px; }
    .tabs button {
      border: 0; background: transparent; font: inherit; font-size: 13px; font-weight: 500;
      padding: 6px 12px; border-radius: 8px; color: var(--muted); cursor: pointer;
    }
    .tabs button.on { background: #fff; color: var(--ink); box-shadow: 0 1px 2px rgba(15, 23, 42, 0.08); }
    .demo { padding: 24px 20px; }
    .code { position: relative; background: #0b1220; }
    pre { margin: 0; padding: 20px; overflow: auto; max-height: 460px; }
    code { font: 13px/1.6 ui-monospace, SFMono-Regular, Menlo, Consolas, monospace; color: #e2e8f0; white-space: pre; }
    .copy {
      position: absolute; top: 12px; right: 12px; font: inherit; font-size: 12px;
      color: #cbd5e1; background: rgba(255, 255, 255, 0.08); border: 1px solid rgba(255, 255, 255, 0.12);
      border-radius: 8px; padding: 4px 10px; cursor: pointer;
    }
    .copy:hover { background: rgba(255, 255, 255, 0.14); }
  `,
})
export class ExampleCard {
  readonly heading = input.required<string>();
  readonly description = input<string>();
  readonly anchor = input<string>();
  readonly files = input<CodeFile[]>([]);

  protected readonly tab = signal(-1);
  protected readonly copied = signal(false);

  protected copy(text: string) {
    navigator.clipboard?.writeText(text).then(() => {
      this.copied.set(true);
      setTimeout(() => this.copied.set(false), 1500);
    });
  }
}
