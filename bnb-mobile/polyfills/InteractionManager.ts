/**
 * InteractionManager polyfill
 * React Native removed InteractionManager from core in recent versions
 * This provides a simple polyfill for backward compatibility
 */

type Handle = number;
type Task = () => void;

let taskQueue: Task[] = [];
let handle = 0;

const InteractionManager = {
  /**
   * Schedule a function to run after all interactions have completed
   */
  runAfterInteractions(task?: Task): { then: (cb: Task) => void; done: () => void; cancel: () => void } {
    let cancelled = false;
    
    const promise = new Promise<void>((resolve) => {
      if (typeof requestIdleCallback !== 'undefined') {
        requestIdleCallback(() => {
          if (!cancelled && task) {
            task();
          }
          resolve();
        });
      } else {
        // Fallback to setTimeout if requestIdleCallback is not available
        setTimeout(() => {
          if (!cancelled && task) {
            task();
          }
          resolve();
        }, 0);
      }
    });

    return {
      then: (callback: Task) => {
        promise.then(callback);
      },
      done: () => {
        // No-op for compatibility
      },
      cancel: () => {
        cancelled = true;
      },
    };
  },

  /**
   * Create an interaction handle
   */
  createInteractionHandle(): Handle {
    return ++handle;
  },

  /**
   * Clear an interaction handle
   */
  clearInteractionHandle(h: Handle): void {
    // No-op for compatibility
  },

  /**
   * Set deadline for interactions
   */
  setDeadline(deadline: number): void {
    // No-op for compatibility
  },
};

export default InteractionManager;
