export function closeModal(dialog: HTMLDialogElement) {
  if (!dialog.open || dialog.hasAttribute('data-closing')) return;
  dialog.setAttribute('data-closing', '');
  const finish = () => {
    dialog.close();
    dialog.removeAttribute('data-closing');
  };
  const animation = dialog.getAnimations?.().find(animation =>
    'animationName' in animation && animation.animationName === 'modal-fade-out');
  if (animation) void animation.finished.then(finish, finish);
  else finish();
}

export function cancelModal(event: Event) {
  event.preventDefault();
  if (event.currentTarget instanceof HTMLDialogElement) closeModal(event.currentTarget);
}
