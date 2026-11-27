import type { PlaybackScheduler } from '../simulation/PlaybackController.ts'

const PLAYBACK_TICK_MILLISECONDS = 50

export function createBrowserPlaybackScheduler(): PlaybackScheduler {
  let intervalId: number | undefined

  return {
    start(callback) {
      intervalId = window.setInterval(
        () => callback(PLAYBACK_TICK_MILLISECONDS),
        PLAYBACK_TICK_MILLISECONDS,
      )
    },
    stop() {
      if (intervalId !== undefined) {
        window.clearInterval(intervalId)
        intervalId = undefined
      }
    },
  }
}
