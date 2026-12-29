export const motionTransitions = {
  page: {
    duration: 0.32,
    ease: [0.22, 1, 0.36, 1],
  },
  entrance: {
    duration: 0.45,
    ease: [0.22, 1, 0.36, 1],
  },
  hover: {
    duration: 0.2,
    ease: [0.22, 1, 0.36, 1],
  },
  navigation: {
    duration: 0.24,
    ease: [0.22, 1, 0.36, 1],
  },
}

export const pageVariants = {
  initial: { opacity: 0, y: 8 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: -4 },
}
