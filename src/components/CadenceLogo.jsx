export function PhonixeLogo({ height = 34, birdOnly = false, className = '' }) {
  if (birdOnly) {
    return (
      <img
        src="/phonixe-bird.png"
        alt="Phonixe Media phoenix emblem"
        style={{ height: `${height}px`, width: 'auto' }}
        className={`block select-none object-contain ${className}`}
        draggable="false"
      />
    );
  }
  return (
    <img
      src="/phonixe-logo.png"
      alt="Phonixe Media"
      style={{ height: `${height}px`, width: 'auto' }}
      className={`block select-none object-contain ${className}`}
      draggable="false"
    />
  );
}

// Keep alias so any residual imports stay clean
export const CadenceLogo = PhonixeLogo;
