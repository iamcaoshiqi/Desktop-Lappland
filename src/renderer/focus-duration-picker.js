/* Duration selection only; the shared FocusTimer remains the source of truth. */
class FocusDurationPicker {
  constructor(element, presets, { onChange, onPreview }) {
    this.element = element;
    this.presets = presets;
    this.track = element.querySelector('.focus-duration-track');
    this.view = element.closest('.view');
    this.onChange = onChange;
    this.onPreview = onPreview;
    this.choices = [15, 30, 45, 60];
    this.pixelsPerMinute = 16;
    this.value = 25;
    this.previewMinutes = 25;
    this.disabled = false;
    this.drag = null;
    this.settleTimeout = null;
    this.build();

    element.addEventListener('pointerdown', event => {
      if (this.disabled || this.drag || event.button !== 0 || !event.isPrimary) return;
      event.preventDefault();
      this.stopSettling();
      element.focus({ preventScroll: true });
      element.setPointerCapture(event.pointerId);
      this.drag = { id: event.pointerId, startX: event.clientX, startValue: this.value, position: this.value, moved: false };
    });
    element.addEventListener('pointermove', event => {
      if (!this.drag || event.pointerId !== this.drag.id) return;
      const delta = event.clientX - this.drag.startX;
      this.drag.moved ||= Math.abs(delta) > 4;
      this.drag.position = this.clamp(this.drag.startValue - delta / this.pixelsPerMinute);
      this.previewMinutes = this.nearest(this.drag.position);
      this.paint(this.drag.position);
      this.onPreview(this.previewMinutes);
    });
    element.addEventListener('pointerup', event => {
      if (!this.drag || event.pointerId !== this.drag.id) return;
      const bounds = element.getBoundingClientRect();
      const position = this.drag.moved ? this.drag.position
        : this.value + (event.clientX - bounds.left - bounds.width / 2) / this.pixelsPerMinute;
      this.releasePointer();
      this.commit(this.nearest(position), true);
    });
    for (const name of ['pointercancel', 'lostpointercapture']) {
      element.addEventListener(name, event => {
        if (this.drag?.id === event.pointerId) this.cancelDrag();
      });
    }
    element.addEventListener('keydown', event => {
      if (this.disabled || event.metaKey || event.ctrlKey || event.altKey) return;
      if (!['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Home', 'End'].includes(event.key)) return;
      event.preventDefault();
      this.cancelDrag();
      const direction = ['ArrowRight', 'ArrowUp'].includes(event.key) ? 1 : -1;
      const next = direction > 0 ? (Math.floor(this.value / 5) + 1) * 5 : (Math.ceil(this.value / 5) - 1) * 5;
      this.commit(event.key === 'Home' ? 15 : event.key === 'End' ? 60 : this.clamp(next));
    });
    presets.addEventListener('click', event => {
      const button = event.target.closest('[data-minutes]');
      if (!button || this.disabled) return;
      this.cancelDrag();
      this.commit(Number(button.dataset.minutes));
    });
    presets.addEventListener('keydown', event => {
      if (this.disabled || event.metaKey || event.ctrlKey || event.altKey) return;
      const button = event.target.closest('[data-minutes]');
      if (!button || !['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Home', 'End'].includes(event.key)) return;
      event.preventDefault();
      const direction = ['ArrowRight', 'ArrowDown'].includes(event.key) ? 1 : -1;
      const index = this.choices.indexOf(Number(button.dataset.minutes));
      const next = event.key === 'Home' ? 0 : event.key === 'End' ? this.choices.length - 1
        : (index + direction + this.choices.length) % this.choices.length;
      this.cancelDrag();
      this.commit(this.choices[next]);
      this.presets.querySelector(`[data-minutes="${this.value}"]`).focus();
    });
    window.addEventListener('blur', () => this.cancelDrag());
    document.addEventListener('visibilitychange', () => { if (document.hidden) this.cancelDrag(); });
    this.viewObserver = new MutationObserver(() => {
      if (!this.view.classList.contains('view-active')) this.cancelDrag();
    });
    this.viewObserver.observe(document.body, { attributes: true, attributeFilter: ['data-view'] });
  }

  clamp(value) {
    return Math.max(15, Math.min(60, value));
  }

  nearest(value) {
    return this.clamp(Math.round(value / 5) * 5);
  }

  build() {
    this.presets.replaceChildren(...this.choices.map(minutes => {
      const button = document.createElement('button');
      button.type = 'button';
      button.dataset.minutes = String(minutes);
      button.setAttribute('role', 'radio');
      button.textContent = `${Number(minutes.toFixed(2))} 分钟`;
      return button;
    }));
    const ticks = [];
    for (let minute = Math.ceil(this.choices[0]); minute <= this.choices.at(-1); minute++) {
      const tick = document.createElement('span');
      tick.className = 'focus-duration-tick';
      tick.dataset.minute = String(minute);
      tick.style.left = `${minute * this.pixelsPerMinute}px`;
      if (minute % 5 === 0) {
        tick.classList.add('is-major');
        const label = document.createElement('span');
        label.textContent = String(minute).padStart(2, '0');
        tick.append(label);
      }
      ticks.push(tick);
    }
    this.track.replaceChildren(...ticks);
    this.element.setAttribute('aria-valuemin', String(Math.min(15, this.value)));
    this.element.setAttribute('aria-valuemax', String(Math.max(60, this.value)));
  }

  update(minutes, disabled) {
    if (this.drag && (disabled || minutes !== this.value || this.element.hidden)) this.cancelDrag();
    this.value = minutes;
    this.disabled = disabled;
    this.element.setAttribute('aria-valuemin', String(Math.min(15, minutes)));
    this.element.setAttribute('aria-valuemax', String(Math.max(60, minutes)));
    if (!this.drag) this.previewMinutes = minutes;
    this.element.setAttribute('aria-disabled', String(disabled));
    this.element.tabIndex = disabled ? -1 : 0;
    this.paint(this.drag ? this.drag.position : minutes);
  }

  paint(position) {
    this.track.style.transform = `translateX(${-position * this.pixelsPerMinute}px)`;
    for (const tick of this.track.children) tick.classList.toggle('is-past', Number(tick.dataset.minute) <= position);
    this.element.setAttribute('aria-valuenow', String(this.previewMinutes));
    this.element.setAttribute('aria-valuetext', `${Number(this.previewMinutes.toFixed(2))} 分钟`);
    for (const button of this.presets.children) {
      const selected = Number(button.dataset.minutes) === this.previewMinutes;
      button.disabled = this.disabled;
      button.setAttribute('aria-checked', String(selected));
      button.tabIndex = selected || (!this.choices.includes(this.previewMinutes) && Number(button.dataset.minutes) === 30) ? 0 : -1;
    }
  }

  stopSettling() {
    clearTimeout(this.settleTimeout);
    this.element.classList.remove('is-settling');
  }

  releasePointer() {
    const pointerId = this.drag?.id;
    this.drag = null;
    if (pointerId !== undefined && this.element.hasPointerCapture(pointerId)) this.element.releasePointerCapture(pointerId);
  }

  cancelDrag() {
    if (!this.drag) return;
    this.releasePointer();
    this.stopSettling();
    this.previewMinutes = this.value;
    this.paint(this.value);
    this.onPreview(this.value);
  }

  commit(minutes, animate = false) {
    this.stopSettling();
    if (animate) {
      this.element.classList.add('is-settling');
      this.settleTimeout = setTimeout(() => this.element.classList.remove('is-settling'), 200);
    }
    this.value = minutes;
    this.previewMinutes = minutes;
    this.paint(minutes);
    this.onChange(minutes);
  }
}
