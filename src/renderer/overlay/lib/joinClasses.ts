export const joinClasses = (...classes: (string | undefined | false)[]) =>
  classes.filter(Boolean).join(' ');
