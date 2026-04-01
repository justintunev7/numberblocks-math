/**
 * Reusable tween / animation sequences for Phaser 3.
 * Every function takes a Phaser scene as its first argument.
 */

// ---------------------------------------------------------------------------
// animateStackBlock
// ---------------------------------------------------------------------------

/**
 * Tween a block dropping into place from above with a slight bounce.
 *
 * @param {Phaser.Scene} scene
 * @param {Phaser.GameObjects.GameObject} block
 * @param {number} targetY  - Final Y position
 * @param {number} delay    - Extra delay before the tween starts (ms)
 * @returns {Phaser.Tweens.Tween}
 */
export function animateStackBlock(scene, block, targetY, delay = 0) {
  // Start the block well above the visible area
  block.y = -80;

  return scene.tweens.add({
    targets: block,
    y: targetY,
    duration: 300,
    delay,
    ease: 'Bounce.easeOut',
  });
}

// ---------------------------------------------------------------------------
// animatePop
// ---------------------------------------------------------------------------

/**
 * "Pop off" animation – block scales up slightly, then flies away with fade.
 *
 * @param {Phaser.Scene} scene
 * @param {Phaser.GameObjects.GameObject} gameObject
 * @param {Function} [onComplete] - Called when the full animation finishes
 */
export function animatePop(scene, gameObject, onComplete) {
  scene.tweens.add({
    targets: gameObject,
    scaleX: 1.2,
    scaleY: 1.2,
    duration: 100,
    ease: 'Quad.easeOut',
    onComplete: () => {
      // Pick a random horizontal direction
      const dir = Phaser.Math.Between(0, 1) === 0 ? -1 : 1;

      scene.tweens.add({
        targets: gameObject,
        x: gameObject.x + dir * 400,
        alpha: 0,
        duration: 300,
        ease: 'Quad.easeIn',
        onComplete: () => {
          if (onComplete) onComplete();
        },
      });
    },
  });
}

// ---------------------------------------------------------------------------
// animateMerge
// ---------------------------------------------------------------------------

/**
 * Tween source object to target position, then destroy source.
 *
 * @param {Phaser.Scene} scene
 * @param {Phaser.GameObjects.GameObject} source
 * @param {Phaser.GameObjects.GameObject} target
 * @param {Function} [onComplete]
 * @returns {Phaser.Tweens.Tween}
 */
export function animateMerge(scene, source, target, onComplete) {
  return scene.tweens.add({
    targets: source,
    x: target.x,
    y: target.y,
    duration: 400,
    ease: 'Quad.easeIn',
    onComplete: () => {
      source.destroy();
      if (onComplete) onComplete();
    },
  });
}

// ---------------------------------------------------------------------------
// animateCelebration
// ---------------------------------------------------------------------------

/**
 * Celebration effect at the given position.
 * - Scale-bounces any children sitting at that position.
 * - Emits a particle burst if the scene exposes a particle emitter.
 *
 * @param {Phaser.Scene} scene
 * @param {number} x
 * @param {number} y
 */
export function animateCelebration(scene, x, y) {
  // Bounce any game objects near the target position
  const tolerance = 40;
  scene.children.list.forEach((child) => {
    if (
      child.x !== undefined &&
      child.y !== undefined &&
      Math.abs(child.x - x) < tolerance &&
      Math.abs(child.y - y) < tolerance
    ) {
      scene.tweens.add({
        targets: child,
        scaleX: 1.3,
        scaleY: 1.3,
        duration: 150,
        yoyo: true,
        ease: 'Quad.easeOut',
      });
    }
  });

  // Particle burst if emitter exists on the scene
  if (scene.celebrationEmitter) {
    scene.celebrationEmitter.setPosition(x, y);
    scene.celebrationEmitter.explode(16);
  }
}

// ---------------------------------------------------------------------------
// animateShake
// ---------------------------------------------------------------------------

/**
 * Gentle horizontal shake for wrong answers.
 *
 * @param {Phaser.Scene} scene
 * @param {Phaser.GameObjects.GameObject} gameObject
 * @returns {Phaser.Tweens.Tween}
 */
export function animateShake(scene, gameObject) {
  const origX = gameObject.x;

  return scene.tweens.add({
    targets: gameObject,
    x: origX + 6,
    duration: 50,
    yoyo: true,
    repeat: 5, // 3 full oscillations (left-right counted as two repeats each)
    ease: 'Sine.easeInOut',
    onComplete: () => {
      gameObject.x = origX; // ensure we land back exactly
    },
  });
}

// ---------------------------------------------------------------------------
// animateButtonHover
// ---------------------------------------------------------------------------

/**
 * Attach hover-scale listeners to a game object.
 *
 * @param {Phaser.Scene} scene
 * @param {Phaser.GameObjects.GameObject} gameObject
 */
export function animateButtonHover(scene, gameObject) {
  gameObject.setInteractive();

  gameObject.on('pointerover', () => {
    scene.tweens.add({
      targets: gameObject,
      scaleX: 1.08,
      scaleY: 1.08,
      duration: 100,
      ease: 'Quad.easeOut',
    });
  });

  gameObject.on('pointerout', () => {
    scene.tweens.add({
      targets: gameObject,
      scaleX: 1,
      scaleY: 1,
      duration: 100,
      ease: 'Quad.easeOut',
    });
  });
}

// ---------------------------------------------------------------------------
// animateFadeTransition
// ---------------------------------------------------------------------------

/**
 * Full-screen fade for scene transitions.
 *
 * @param {Phaser.Scene} scene
 * @param {'in'|'out'} direction - 'in' = transparent->black, 'out' = black->transparent
 * @param {Function} [callback]  - Called when fade completes
 */
export function animateFadeTransition(scene, direction, callback) {
  const { width, height } = scene.cameras.main;

  const overlay = scene.add.rectangle(
    width / 2,
    height / 2,
    width,
    height,
    0x000000,
  );

  overlay.setDepth(9999); // always on top
  overlay.setAlpha(direction === 'in' ? 0 : 1);

  scene.tweens.add({
    targets: overlay,
    alpha: direction === 'in' ? 1 : 0,
    duration: 400,
    ease: 'Linear',
    onComplete: () => {
      if (direction === 'out') {
        overlay.destroy();
      }
      if (callback) callback();
    },
  });
}
