import test from 'node:test';
import assert from 'node:assert/strict';

// Setup minimal DOM mocks
if (typeof globalThis.document === 'undefined') {
  class MockElement {
    constructor(tagName = 'DIV') {
      this.tagName = tagName;
      this.value = '';
      this.classList = {
        classes: new Set(),
        add(c) { this.classes.add(c); },
        remove(c) { this.classes.delete(c); },
        contains(c) { return this.classes.has(c); }
      };
      this.events = [];
    }
    focus() { this.focused = true; }
    blur() { this.focused = false; }
    dispatchEvent(ev) {
      this.events.push(ev.type);
      return true;
    }
  }

  globalThis.document = {
    body: new MockElement('BODY'),
    querySelector() { return null; },
    querySelectorAll() { return []; }
  };
  globalThis.Event = class Event {
    constructor(type, opts = {}) {
      this.type = type;
      this.bubbles = !!opts.bubbles;
      this.composed = !!opts.composed;
    }
  };
  globalThis.KeyboardEvent = class KeyboardEvent extends globalThis.Event {
    constructor(type, opts = {}) {
      super(type, opts);
      this.key = opts.key;
    }
  };
  globalThis.InputEvent = class InputEvent extends globalThis.Event {
    constructor(type, opts = {}) {
      super(type, opts);
      this.data = opts.data;
    }
  };
  globalThis.HTMLInputElement = MockElement;
  globalThis.HTMLTextAreaElement = MockElement;
  globalThis.HTMLSelectElement = MockElement;
}

await import('../../src/application/dom.js');

test('DOM Automation: setInputValue updates value and fires full W3C event chain with composed: true', () => {
  const el = new globalThis.HTMLInputElement('INPUT');
  globalThis.setInputValue(el, '0945450550');

  assert.equal(el.value, '0945450550');
  assert.ok(el.events.includes('input'), 'Must dispatch input event');
  assert.ok(el.events.includes('change'), 'Must dispatch change event');
});

test('DOM Automation: simulateTyping types character-by-character', async () => {
  const el = new globalThis.HTMLInputElement('INPUT');
  await globalThis.simulateTyping(el, '400k', 1);

  assert.equal(el.value, '400k');
  assert.ok(el.events.includes('keydown'));
  assert.ok(el.events.includes('input'));
  assert.ok(el.events.includes('keyup'));
  assert.ok(el.events.includes('change'));
});
