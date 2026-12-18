export const EVENTS = Object.freeze({
  STATE_CHANGE: 'state-change',

  BLINDFOLD_DARK: 'blindfold-dark',
  BLINDFOLD_ON: 'blindfold-on',
  FIELD_ENTERED: 'field-entered',
  CONTINUE: 'continue',
  RESTART: 'restart',

  AREA_EXIT: 'area-exit',
  AREA_ENTER: 'area-enter',

  BALL_SPAWNED: 'ball-spawned',
  BALL_REACHED: 'ball-reached',
  BALL_LEFT: 'ball-left',
  BALL_STOPPED: 'ball-stopped',

  KICK_READY: 'kick-ready',
  KICK_CANCEL: 'kick-cancel',
  KICK: 'kick',
  GOAL: 'goal',
  POST_HIT: 'post-hit',
  MISS: 'miss',

  ATTEMPT_END: 'attempt-end',
  PHASE_END: 'phase-end',
  SLICE_END: 'slice-end',

  FALA_INICIO: 'fala-inicio',
  FALA_FIM: 'fala-fim',
  VISAO_ALTERADA: 'visao-alterada',

  TUNNEL_SECTION: 'tunnel-section',
  TUNNEL_EXIT: 'tunnel-exit',
});

export const TODOS_EVENTOS = Object.freeze(Object.values(EVENTS));
