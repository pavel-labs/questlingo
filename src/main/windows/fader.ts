// A new line keeps the window bright for a while, longer when there is more to read
const CALM_TIME = 8000;
const READING_TIME_PER_LETTER = 70;

// Decides when the window may fade: nothing new to read, nothing being changed in it and the
// mouse is somewhere else
export class Fader {
  private awakeUntil = 0;
  private isEditing = false;

  constructor(private now: () => number = Date.now) {}

  wake(text = '') {
    const until = this.now() + CALM_TIME + text.length * READING_TIME_PER_LETTER;
    this.awakeUntil = Math.max(this.awakeUntil, until);
  }

  setEditing(isEditing: boolean) {
    this.isEditing = isEditing;
    this.wake();
  }

  canFade(isHovered: boolean) {
    return !this.isEditing && !isHovered && this.now() >= this.awakeUntil;
  }
}
