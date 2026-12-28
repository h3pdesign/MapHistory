// Hieroglyphs and relief figures of the Egyptian places in 3D. atlas() draws them on a canvas when such a place opens, 8 x 8 cells: the first row
// holds the 32 signs, half as large as the figures in the other rows. The paint `carved` in view.js takes them from there for the kind GLYPH.
// Outlines of the signs from Noto Sans Egyptian Hieroglyphs (SIL Open Font License 1.1), simplified. Figures drawn by hand after reliefs at Abu Simbel.
export const signs={
  G17:'M6 96l-2-1 4-5 15-1 0-24-2-15-1-3-10-12-3-7 0-11 2-11 1-2 22 0 1 5 2 11 8 4 8 5 2 3 43 59-5 4-12-12 5 11-18-2-9-17-4-3 1 9-1 1-8-4 0 11 12 1 4 5-2 1-1-2-33 0-1 2-1-2-16 0zM27 93l30 0-1-2-10 0-2-2 0-12 0-1 8 4-2-10 1-1 8 5 9 17 13 1-5-12-44-33-6-6-1-3 0-3 0-3 2-3 2-1 4-2 10 0-7-4-2-1-1-8-3-7-19 0-2 10-1 10 3 7 25 31 3 7 1 5 0 13-2 2-10 0zM27 16l-2-1-1-2 1-2 2-1 2 1 1 2-1 2zM15 16l-3-1 0-2 0-2 3-1 2 1 1 2-1 2zM27 15l2-2-1-1-2 0-1 1 1 1zM15 15l1-1 0-1 0-1-1 0-1 0-1 1zM20 24l-3-8 2 0 2 5 2-5 1 0-2 8zM92 93l2-2-43-59-3-3-6-1-6 0-5 1-3 2-2 3 1 4 2 3 7 6 41 31zM8 93l16 0 2-3 2-1 0-16 2-1 8 7 0-8-3-6-12-14 2 12 0 26-2 2-14 0zM30 89l8 0 0-7-8-7z',
  G1:'M62 96l-15-1-18 1-2-1-2 0-4 0-5 1-2-1 0-1-2 1-1 0 1-2 3-2 13-1 2-8 2-15-1-13-1-6-5-14-1-6 3-10-1-3-2-1-11-1-2 1-2 0 1-4 2-2 19-4 11 0 2 2 1 1 2 9 7 6 18 27 19 44-1 2-3 0-5-4 1 2-3 3-4 0-4-2-2-2-3-4-5-16-5 11-6-3-1 10 0 1 15 0 2 2 1 2-1 0-1-1-2 1zM62 94l2 0 0-1-15 0-1-2 2-14 6 3 4-10-13-14-7-8-5-9-2-7 1-3 2-1 17 0 0 2-16-1-2 1 0 4 2 5 5 8 7 9 39 38 1 0 0-1-17-40-11-18-9-12-7-6-2-9-2-2-10 0-5 1 3 4-1 1-2-1-10 0-4 0-1 1 14 0 2 2 1 4-2 10 2 9 4 10 13 24 2 5 0 12-2 4-3 1-13 1 19-1zM32 11l-2-1-1-1 1-1 2-1 1 1 1 1-1 1zM11 11l4-1 11 0-1-1-1-2-11 3zM29 92l2-1 5-17 6 4 2-7-11-19 1 15-1 13zM78 94l3-1-1-3 0-2-16-16 6 17 3 4zM33 91l9 0 3-1 1-5 0-7-1-4-2 7-6-4zM16 94l9 0 1-2-10 1-1 0z',
  G5:'M13 96l2-3 2-2 13-2 2-11-1-9-5-15-9-11-3-7-1-15-2-2-2 0-2 0-1 2-2 0 1-4 0-2 9-9 4-2 6 0 4 1 4 2 3 3 4 7 6 3 6 7 20 25 10 12 15 13-3 3-11-7 8 12-15 10-12-21-4-5-4-2 0 19-7-4 0 7 6 1 4 1 2 2 2 3-3-1-3 0-24 0-4 1 0-1-4 1 0-1-4 0-3 1 0-1zM35 93l19 0 0-2-8 0 0-12 7 3 0-17 5 2 6 5 12 20 12-8-9-12-52-28-7-5-4-6 0-4 4-4 6-4 6-1 0 2-5 1-4 2-3 2-2 3 1 4 4 5 5 4 34 17 31 18-15-15-32-40-2-1-6-4-4-6-2-3-3-2-4-1-6 0-4 1-8 8-1 3 2-2 2-1 2 0 3 1 0-1-1 0-1-2 1-2 1-1 7 1 2 1 1 2 1 2-1 3-2 2-3 2-3 0 0 1-1 0-1-5-2-2-2-1-2 1 4 1 1 3 1 3 0 10 3 6 7 10 13 16 4 8 2 5-1 12-8 0zM17 21l0-3 2-1 2 1 1 2 1 0 1-3 0-3-3-2-3 0 0 2-1 1 0 2-1 0zM19 22l1-1 1-1-1-1-1-1-1 1 0 1zM32 90l3 0 2-11 5 1-1-3-1-5-3-4-4-5-4-5 3 10 2 7 0 5zM37 89l4 0 1-7-3-1z',
  G43:'M25 96l-2 0 1-3 2-2 11-2 2-2 4-9-4-18-8-13-5-9-3-17-3-3-5-2 1-2 2-2 4-2 2-3 3-2 4-1 4 0 3 2 4 4 16 19 2 4 5 4 5 7 10 17 4 4 0 3-2 2-7 0-7 2-10-1 2 7-4 12 7 1 1 2 1 3-1 0-1-1-26 0-1 1-1 0 0-1-10 0zM37 93l25 0-8-1 0-2 4-12-3-10 11 2 9-2 7 0 1-1-4-5-11-18-8-9-1 5-3 3-4 1-4 0 3 5-1 4-3 1-2-1-7-5-2-4-2-4-1-4 1-3 1-2 3-1 11-1 0 2-11 1-2 1-1 1 0 4 1 4 3 4 3 4 5 2 1 0 1-2-1-2-5-7 9 1 3-1 2-2 1-3 0-3-2-5-15-17-7-5-2 0-3 0-4 3-1 2 2 5-6-1 3 2 2 3 3 18 4 8 10 16 14 16-5 14-10 0zM30 14l-2 0-2-2 2-1 2-1 2 1 1 1-1 2zM24 14l-1-2-3 1-2 1zM26 93l9 0 2-2 5-1 5-13-1-8-5-5 3 14 0 1-3 8-1 2zM44 90l6 0 4-12-6-6 1 5z',
  M17:'M54 96l0-13-1-6-3-2-11-3 8-68 11 5 2 2 1 4 0 81zM56 94l3 0 0-80-1-3-2-1-7-3-8 64 10 3 2 1 2 4z',
  N35:'M23 58l-6-7-6 7-7 0 13-16 6 7 5-7 6 7 5-7 6 7 5-7 5 7 6-7 5 7 6-7 5 7 6-7 13 16-7 0-6-7-6 7-6-7-5 7-5-7-6 7-5-7-5 7-6-7-5 7-5-7zM7 56l4 0 6-8 6 7 6-7 5 7 5-7 6 7 5-7 5 7 6-7 5 7 5-7 6 7 6-7 6 8 3 0-9-12-6 8-5-8-6 8-5-8-6 8-5-8-5 8-6-7-5 7-6-8-5 8-6-8z',
  D21:'M50 62l-17-1-15-3-10-4-3-2-1-2 1-2 3-2 10-4 15-3 17-1 17 1 15 3 10 4 3 2 1 2-1 2-3 2-10 4-15 3zM50 61l13-1 15-3 12-3 3-2 1-2-1-2-3-2-12-3-13-3-15 0-15 0-13 3-12 3-3 2-1 2 1 2 3 2 12 3 15 3z',
  X1:'M4 73l0-8 2-8 5-10 5-6 7-6 9-5 10-2 8-1 8 1 10 2 9 5 7 6 5 6 5 10 2 8 0 8zM7 69l86 0-1-7-4-8-3-7-6-6-7-5-5-3-10-2-7 0-7 0-10 2-6 3-6 5-6 6-4 7-3 8z',
  D36:'M16 69l-7-3-5-5 2-3 6 4 6 2 7 0 0-2-9 0-1-1 0-3 6 0 5 0 5 2 31-2 20 0 1 0 1-27 11 0 1 34-2 3-62 0-7 1zM16 68l9 0 7-2 61 0 2-2-2-32-8 0-1 27-2 1-20-1-31 2-5-2-5 0-5 0 0 1 5 1 5 0 1 4-9 0-6-1-6-4 0 1 4 4z',
  D46:'M14 66l-6-1-3-3-1-7 1-6 3-3 4-2 16 0-3-2-2-2-2-4 1-2 1 0 2 0 2 1 7 2 17-2 8 0 9 3 11 6 17-3 0 22-14-3-7 4-7 2zM14 65l53 0 8-2 7-4 13 2 0-19-16 3-11-6-9-2-8-1-17 2-4 0-6-3-1 0-1 1 2 4 4 2 3 1 10-2 9 3 6 0 0 1-42 0-4 1-2 2-2 3-1 7 1 3 2 2 2 2zM34 44l12 0-6-1z',
  I9:'M31 63l-4 0-3-1-8-8-5 0-3 0-3-2-1-2 1-3 4-3-5-5 1-2 2 0 6 7 6-6 2-1 1 1 0 1-5 5 4 3 5 6 4 1 13-4 5 0 4 1 13 4 7 2 11 1 12-1 1 1-1 2-4 1-9 2-30-2zM31 62l21-3 29 3 7-1 6-3-19 1-9-2-16-6-5 0-6 2-7 2-4 0-3-1-5-6-4-2-5-1-5 3-1 2 1 2 4 1 7-1 7 8 3 1z',
  I10:'M92 96l-6-4-3-4-2-4-2-4-1-9 1-16 0-7-2-7-3-5-2-2-4-2-9-1-9-1-27 2-3-2-1-4 0-5 1-6-6 1-5 0-3-3 0-4 3-2 4-2 5-1 5 1 3 1 1 2 1 4-2 7 1 2 2 2 24-4 12 0 11 3 4 2 4 3 4 6 1 6 1 7-3 15 0 9 2 12 2 6 3 6zM92 94l0-1-4-8-2-8-1-12 3-18 0-6-2-7-3-6-3-2-4-2-12-3-10 0-26 3-2-1-1-3 1-11-2-2-2-1-5 0-4 1-4 2-1 3 1 1 4 1 8-1 1 1-1 6-1 5 2 4 2 2 23-2 13 0 9 1 7 4 3 5 2 8 0 8-2 17 1 6 2 4 3 5 3 4zM17 10l-1-1 0-1 1-1 1 0 0 2z',
  S29:'M38 96l0-78 1-8 2-3 3-2 5-1 5 0 3 2 3 2 1 3 1 4 0 56-6 0 0-57-2-3-4-1-4 1-1 3-1 82zM40 95l3 0 0-81 2-4 4-2 5 1 3 4 0 5 0 52 3 0 0-53 0-4-1-3-2-3-3-1-4-1-5 1-3 2-2 4 0 6z',
  N5:'M50 96l-9-1-9-3-8-4-6-6-6-6-4-8-3-9-1-9 1-9 3-9 4-8 6-6 6-6 8-4 9-3 9-1 9 1 9 3 8 4 6 6 6 6 4 8 3 9 1 9-1 9-3 9-4 8-6 6-6 6-8 4-9 3zM50 94l9-1 8-3 7-4 7-5 5-7 4-7 3-8 0-9 0-9-3-8-4-7-5-7-7-5-7-4-8-3-9 0-9 0-8 3-7 4-7 5-5 7-4 7-3 8-1 9 1 9 3 8 4 7 5 7 7 5 7 4 8 3zM50 60l-4-1-3-2-2-3-1-4 1-4 2-3 3-2 4-1 4 1 3 2 2 3 1 4-1 4-2 3-3 2zM50 57l3 0 2-2 2-2 0-3 0-3-2-2-2-2-3 0-3 0-2 2-2 2 0 3 0 3 2 2 2 2z',
  F12:'M55 96l0-64-9-1-8-2-4-2 0-3 9-2 7-4 4-2 2-12 2 0 2 8 1-3 0-5 2 0 1 2 1 7-1 6 2 2 0 4-2 4-3 3 0 64zM57 94l2 0 0-64 4-1 1-2 1-3-2-4-1 2-1-2 2-3 0-3 0-4-1-4 0 5-1 4-3 4-1-1-3 0-10 6-9 1 1 1 9 0 0-1 1 0 0 3-1 0 0-1-6 0 9 3 9 0zM58 16l1-1-2-7-1 8zM53 23l-2-1 2-1 1 0 1 1-1 1z',
  C10:'M27 96l0-3 8-3-4-18 0-3 1-2 3-2 3 1 10 11 2-13-4-5 8-11-1-6-3 1-2-4-2 0 5-11 3-2 4 0 0-18 0-2 2-2 3 0 3 4-1 2-1 1 4 11-8 1 0 3 4 1 3 3 1-2 1 0 2 0 1 2 0 2-2 1 2 5 1 7-5 0 1 20-4 0 0 25 6 3 0 3zM59 22l7-1-4-11 2-2-1-2-2-1-2 3zM51 32l7 0 0-4-4 0-2 2zM60 32l6 0-3-3-3-1zM69 32l1-1 1-1-1-1-1 0-1 1zM29 95l40 0 0-1-5-3 0-26-8 0 2-28 1-3-9 0-2 4 1 0 1 3 4 0 1 7-7 11 4 4-3 17-1 1-9-12-3-2-2 1-1 1 0 3 4 18-8 4zM58 63l9 0-1-29-5 0 0 1-1 2zM68 44l3 0-2-8-1-2zM53 36l-3-1 2-1 2 2z',
  C2:'M26 96l0-4 9-4-5-23 0-3 1-2-3-7 1-1 2 0-3-7-4 4-2-4 5-1-5-6-1-2 1-2 1-2 2 0 2 0 1 1 2 4 0 6 4-3 2 3-6 2 5 8 3 0 1 4 12 15 2-14-4 0 0-6 2-6 2-4-13-11-2 0 9-8 4-2-3-2-2-4 0-4 3-4 2-2 5-1 3 1 4 4 1 3 0 3-2 3-2 3 5 2 4 3 4 5 1 6 1 21-3 0 0 31 7 3 0 4zM55 20l3 0 2-2 2-2 0-3 0-3-2-2-2-2-3 0-3 0-2 2-2 2 0 3 0 3 2 2 2 2zM54 41l4-6 2-5 0-4-2-3-3-1-3 1-9 6 3 0 0 2-3 0zM50 56l3 0 1-7 2-3 3-2 3-1 4 1 3 2 2 4 1 6 1 0 0-14-1-7-2-6-5-4-6-2 2 3 0 6-1 3-7 11-2 4zM51 29l-1-1-1-1 1-1 1-1 1 1 1 1-1 1zM28 43l0-8-2-1-2 0-1 1 0 2zM27 94l50 0 0-1-7-3 0-36-1-4-2-3-3-2-3 0-3 1-2 3-1 4-3 22-1 0-12-15-2-1-3 0-1 1-1 2 5 27-10 4zM32 58l4-1 1 0-1-2-6-1z',
  C12:'M24 96l0-4 10-4-5-22-1-4 1-3-1-5 1-1 1 0 0-23-1-3-2-1-2 4 0 5-3 0-1-5 1-4 4-10 1-4 3 0 1 2 0 4-2 5 3 4 1 3 0 23 2 0 5 8 10 11 2-14 1-5 3-4 0-4-3 1-5 8-3 1-3-1 1-2 2 1 2-1 4-7-1-5-3 0 4-10 0-3 0-1 8-18 2-3 3-1 3 0 2 2 3-2 2 0 5 2-9 29 4 0 2 5 0 47-2 0 0-48-1-2-3 0-3 8-1-1-1 5 3 3 2 5 0 32 7 3 0 4zM71 27l6-20-4-1-2 1-2 2-7 18zM60 27l8-20-1-1-3 0-2 1-2 2-7 17zM23 33l2-6 3-6 1-4 0-2-1 3-4 8zM66 43l4-14-17-1 0 2 8 2 2-1 2 1 0 3-1 3-1 4zM58 48l2 0 3 0 1-4-3-1 1-6 2-2 0-1-1-1-2 1-9-2-3 7 2 0 2 5 4-1zM55 36l-3-1 2-1 2 0 1 2zM26 94l50 0 0-1-8-3 0-32-1-4-1-3-3-1-3 0-3 0-2 2-2 5-2 18-1 0-13-15-2-1-2 0-2 1-1 2 6 27-10 4zM31 58l3-1 2 0-2-2-4 0z',
  U21:'M93 65l-3-1-10-7-5-1-28-2-9-2-7-4-3-5-4 0 0 5-3 0 0 6-1 3-2 1-2 0-2-1-1-3 0-13 3 0 0-7 19 0 2 7 2 2 3 1 32 3 5 1 6 3 7 4 4 4 0 2-1 2-1 2zM92 63l1-1 1-1-1-2-4-4-6-3-10-3-31-2-4-2-2-2-3-6-15 0 0 6-3 0 0 11 1 2 2 0 1-2 0-8 3 0 0-6 8 0 2 6 3 2 4 2 8 1 24 2 6 1 5 2zM4 66l0-12 1-2 3 0 4 7 5 1 4-1 4-7 3 0 1 0 0 2 0 12zM6 63l21 0 0-9-3 5-3 2-4 1-5-1-3-2-3-5z',
  F31:'M29 96l-1 0-2-2-2-9 0-7 1-10-2-1-1-3 4-9-3 0-1-3 4-9-2 0-1-1-1-1 0-4 3-6 5-5 7-3 7-1-11-10 5-5 9 11 0-14 7 0-1 14 9-11 5 5-11 10 7 1 7 3 5 4 3 6 0 6-2 1-2 0 4 9-1 3-3 0 4 10-1 2-2 1 1 13-1 8-1 5-2 2-3 0-2-3-1-5-1-9 1-11-2-1-1-3 5-9-3 0-2-3 5-9-3 0-1-1-1-2 1-5-2-5-3-1-4-1-2 2 1 3 3 7-1 3-3 0 4 8 0 2-1 2-3 0 4 10-1 2-2 1 1 12-1 10-2 5-2 1-2-1-2-5-1-10 1-12-2-1-1-2 4-10-3 0-1-3 4-9-3 0-1-3 3-7 1-3-2-2-3 0-3 2-3 3-1 3 1 5-1 2-3 0 5 9-2 3-3 0 5 9-1 3-2 1 1 9 0 7-2 9-2 2zM51 18l1-12-4 0 1 12 1 0zM55 21l9-9-2-2-8 9 1 0zM44 21l1-2 1 0-8-9-2 2zM50 29l3-2 2-3-2-3-3-2-3 2-2 3 2 3zM67 42l3-3 1 0 3 3 2-1 0-4-2-4-2-4-5-3-5-2-6 0 0 2 5 2 4 4 1 4-1 5zM25 42l4-3 1 0 3 3 1-1 1-1-1-3 0-4 2-2 2-3 6-1-1-3-4 0-4 1-7 4-3 4-1 3 0 4 0 1zM46 42l3-3 2 0 2 3 2-1 0-1-1-2-3-7-2 0-4 9 0 1zM67 54l3-3 1 0 3 3 2-1 0-1-3-6-2-5-1 0-1 4-4 7 1 1zM25 54l4-3 1 0 3 3 1 0 1-2-2-4-4-7-5 11 0 1zM46 54l3-3 2 0 2 3 2 0 0-2-2-4-3-7-5 11 0 1zM25 66l4-3 1 0 3 3 1 0 1-2-2-4-4-7-5 11 0 2zM67 66l3-3 1 0 3 3 2 0 0-2-3-6-2-4 0-1-1 1-1 3-4 8 1 1zM46 66l3-3 2 0 2 3 2 0 0-2-2-4-3-7-5 11 0 2zM29 94l2-1 1-3 1-10-1-13-3-2-2 2-1 13 1 10 1 3zM71 94l1-1 1-3 1-10-1-13-2-2-3 2-1 13 1 10 1 3zM50 94l2-1 1-3 1-10-2-13-2-2-2 2-2 13 1 10 1 3z',
  M23:'M50 96l-2 0-1-2-1-13-1-4-3-3-3-1-4 0-3 2-6 5-1 0-1-1 1-3 2-4 7-3 4-1 4 1 3 2 2 2-1-7-3-3-3-2-3 0-4 1-7 6-1 0-1-1 1-3 2-4 7-3 4-1 4 1 3 2 3 2-1-49-1-2-1-1-3-1-2 1-2 3-2 7-3-1 0-2 1-6 3-4 3-2 3 0 3 0 4 3 1 2 1 7 0 45 2-2 4-2 7-1 3 1 4 3 3 3 1 3-1 2-2 0-5-6-4-1-5 1-3 2-2 4-1 5 5-4 4-1 4 1 7 3 2 4 1 2-1 2-2 0-5-6-3-1-4 0-3 1-3 3-1 4-1 13-1 2zM50 94l1 0 0-1 1-8 1-6 1-4 3-2 4-2 5 0 4 3 4 4 1 0-2-2-2-3-3-2-4-1-6 1-3 2-3 4-1-1 1-8 2-5 5-3 6-1 4 2 5 6 1-1-2-2-3-3-2-2-4-1-6 1-4 2-2 4-1 0 0-49-1-6-3-3-2-1-5 0-3 2-1 3-1 4 0 2 2-7 3-3 3 0 3 0 2 2 1 2 0 5 0 49-1 0-2-4-4-2-6-1-4 1-3 2-3 3-1 3 5-6 3-1 4-1 5 1 3 2 2 4 2 5 0 5-1 1-3-4-3-2-6-1-4 1-3 2-3 3-1 2 5-4 4-3 5 0 4 2 2 2 2 4 1 6 1 8z',
  N36:'M4 63l0-6 9 0 0-14-9 0 0-6 92 0 0 6-9 0 0 14 9 0 0 6zM5 62l89 0 0-4-9 0 0-16 9 0 0-3-89 0 0 3 10 0 0 16-10 0zM18 58l0-16 64 0 0 16zM20 57l60 0 0-14-60 0z',
  S34:'M44 96l4-39-18 3 0-10 17 2-7-12-4-9-3-7 0-7 1-6 4-4 5-2 7-1 7 1 5 2 4 4 1 6 0 7-2 7-5 9-7 12 17-2 0 10-18-3 4 39zM49 52l2 0-10-18-4-12 1-6 1-3 2-2 6-2 7 0 5 2 3 5 1 4-2 7-4 9-6 12 1 3 1-1 7-12 4-10 2-7-1-6-1-3-2-2-3-2-4-2-9 0-7 3-2 2-2 4 0 8 4 12zM50 47l8-18 3-5 0-5-1-4-2-2-3-2-5-1-5 1-3 2-2 2-1 4 0 5 3 5zM31 58l19-2 19 2 0-6-19 2-19-2zM46 94l8 0-2-18-2-19z',
  R8:'M64 96l0-67-9-2-7-1-10 0-8 1 0-20 8 1 10 0 7-1 9-3 6 0 0 92zM65 94l3 0 0-88-3 0zM64 28l0-22-9 2-7 1-16 0 0 16 7-1 9 0 7 1z',
  V30:'M50 65l-8 0-8-2-6-2-6-3-6-5-6-6-4-6-2-6 92 0-2 6-5 6-5 6-6 5-6 3-6 2-8 2zM50 63l6 0 9-2 11-4 5-4 5-5 5-6 3-5-88 0 3 5 5 6 5 5 5 4 11 4 9 2z',
  Y5:'M4 65l0-23 5 0 0-7 7 0 0 7 5 0 0-7 7 0 0 7 6 0 0-7 7 0 0 7 5 0 0-7 8 0 0 7 5 0 0-7 7 0 0 7 6 0 0-7 7 0 0 7 5 0 0-7 7 0 0 7 5 0 0 23zM10 42l4 0 0-6-4 0zM23 42l4 0 0-6-4 0zM35 42l4 0 0-6-4 0zM48 42l4 0 0-6-4 0zM61 42l4 0 0-6-4 0zM73 42l4 0 0-6-4 0zM86 42l4 0 0-6-4 0zM6 64l88 0 0-20-88 0z',
  F35:'M50 96l-4-1-4-3-2-4-2-6 0-7 1-6 3-5 5-4 0-44-9 0 0-5 9 0 0-7 6 0 0 7 9 0 0 5-9 0 0 44 4 3 3 4 2 5 0 6-1 7-3 6-4 4zM42 88l2-4 1-3 3-2 2 0 2 0 3 2 2 3 1 4 2-6 0-6 0-4-2-5-3-3-4-3 0-55-2 0 0 55-6 4-3 7 0 8zM40 15l7 0 0-2-7 0zM53 15l7 0 0-2-7 0zM44 76l-2 0 1-2 2-2 3-2 5 1 4 2 1 3-2 0-3-3-5-1-2 1zM50 94l3-1 3-3-2-7-2-2-3 0-2 1-1 2-3 6 3 3z',
  G14:'M17 96l4-6 3-1 15 0 2-9 2-9 1-8-1-7-1-8-4-8-3-3-7-5-3-4-1-5 0-5-6 0-10-3-1 1-2 0 1-5 1-2 3-1 9-2 5-2 3 0 4 1 1 1 1 2 1 3 3-2 4-1 4 2 6 4 26 18 4 4 4 5 5 12 4 11 0 2-2 3 2 11 1 15-5 0-2-3 0 4-12 0-2-17-5-5-4 10-4-2-1 7 10 0 3 7-4 0-1-1-2 1-16 0-1-1-2 1-9 0 0-1-2 1-7 0-1-1-2 1-4 0-1-2-2 2zM23 94l3 0 4-3 4 0 0 2-4 0-1 1 1 0 6 0 4-3 4 0 0 2-3 0-2 1 7 0 5-3 4 0 0 2-4 0 0 1 15 0 2-1 2 1-1-4-11 0 1-11 5 3 4-11 23 22 2 0-3-24-4-3-6-16-7-10-7-7-24-18-3 0-2 3-2 4 2 6-3-1-3-2-1-3 0-3 2-6 0-3-1-2-2-2-3 0-7 2-3 0 0 3 1 1 2 1 0 2-5-1-4 0 11 2 4 0 3-2 1 1-2 2-1 3 0 7 4 4 8 6 3 5 3 6 4 4 6 15 3 14 0 6-3 3-12 0 4-14 4 5 4-5-6-20-1-3-3-2 2 10-1 9-2 10-3 10-15 0-3 3zM23 12l-4-2 3-2 3 0 1 1 0 2zM7 14l3-2 4 0 1-3-5 0-2 2zM90 67l2-1 0-2-5-14-6-12-6-6-17-11-11-8-6-3-4 1-3 3-2 5 1 5 1 1 0-5 1-4 2-2 4-1 5 2 23 18 6 5 6 12 7 16zM44 89l9 0 2-3 0-5 0-3-5 6-3-4zM78 94l8 0 0-4-10-10 1 2z',
  O1:'M4 75l0-50 92 0 0 50-30 0 0-8 23 0 0-34-78 0 0 34 23 0 0 8zM5 73l27 0 0-4-22 0 0-38 80 0 0 38-22 0 0 4 27 0 0-46-90 0z',
  R11:'M35 96l5-24 2-22-1-4-1-3-2-2-2-1 0-3 5 0-2-5-3-1 0-4 5 0-2-4-3-2 0-3 5 0-2-5-3-1 0-4 9 0 0-4 10 0 0 4 9 0 0 4-3 1-2 5 5 0 0 3-3 2-2 4 5 0 0 4-3 1-2 5 5 0 0 3-2 1-2 2-1 3-1 4 2 20 5 26zM46 8l8 0 0-2-8 0zM43 18l14 0 2-5 1-2 3-1 0-1-26 0 0 1 3 1 1 2zM43 27l14 0 2-4 1-2 3-1 0-1-26 0 0 1 3 1 1 2zM43 37l14 0 2-5 1-2 3-1-26 0 3 1 1 2zM37 94l26 0-4-21-2-23 1-7 2-3 3-1 0-1-26 0 0 1 3 1 2 3 1 7-2 23z',
  L2:'M25 95l-2-1 0-2 1-1 3-1 4-6 0-3-3-6-2 5-1 2-2 0-4-6-2-6 0-9-9-12-3-5-1-4 0-6 3 0 2 9 9 12-5-19 1-3 1-3 1-1 2 1-1 5 3 12 2 11 2 4 3 3 3-2 4-2-1-10 1-9 2-12 4-11 6-8 7-4 4-2-1 34 12-13 10-7 6-2 12 1-20 31-13 13-9-3-4 1-4 1 5 2 3 3 3-2 5 0 6 1 7 4 7 6 5 5 2 5 1 5-1 4-3 0-1-4-1-3-11-1 7 6 1 1-1 1-1-1-1 1-7-5-4-4-7-4-7-5-2 2 2 4-2 13-12 0-2-1 0 1-7-1 0 1zM36 61l4-1 14-19 1-34-3 2-4 3-6 7-5 12-2 14zM32 93l4 0 3-9 0-3-3-7 1 0 3 4 1 0 6 0-1-2 1-1 3 6 0 4-1 7-5 0 6 1 1-7 0-5-3-7 1 0 2 2 1-1 0-2 9 0 2 0 1 1 5 10 3 4 5 4 2 0-7-6-8-14-3 0-8 0 0-1 1 0 0-1-2-3-2-2-4-2-1-1-4 4-1-1 5-5 5-2 6 0 7 2 10-10 20-30-10-1-8 4-8 6-8 9-10 12-10 15-1-1 1-2-3 0-5 2-3 3-1 3 1 3 3 3 3 1-1-1 2-1 3 7-1 3-2 7-3 0-1 1zM23 80l0-3 2 0 0 2 1-3 0-3 0-3 0-3-3-3-2-5-2-12-3-11 0-4-1 2 0 3 3 13 2 9-1 1-10-14-2-5-1-6-1 6 3 6 10 14 1 11 1 3zM88 92l0-5-1-4-5-7-7-5-8-4-7-2-3 0-2 3 0 3 2-1 5 0 3 1 7 13 9 1 3 1 2 2zM21 74l-1 0-1-2 1-2 1 0 2 0 0 2 0 2zM66 83l-4-9-8 1 5 4zM25 93l4 0 4-7 1-5-1-3-2 0 1 1 1 3-1 3-4 7-4 0 0 1zM32 90l2 0 3-6 0-3-2-2 0 5zM46 90l1 0 2-5 0-3-2-3-1 0 1 4zM40 93l3 0 0-2 1 0 1-9 0-2-1 0 0 1-1 11-4 0 0 1zM39 91l2-1 1 0 1-8-2-2-1 0 1 4z',
  D58:'M22 96l0-7 7-1 9-3 13-3 4-4 3-3 0-5 0-9-3-57 23 0-1 44-3 32 2 10-1 4-2 2-7 0-10-2-13 2zM23 95l20 0 13-2 10 2 6-1 2-4-1-8 0-5 2-33 2-39-20 0 3 63-1 8-2 3-5 4-14 3-9 4-6 1z'
}
const order=Object.keys(signs)
/** Colours of Egyptian paint: ground blue and green glass, ochres, gypsum and soot. */
export const PAINT={red:'#a8452c',man:'#8e5637',woman:'#d3a058',yellow:'#dba63f',blue:'#2f63a0',sky:'#5f9cc0',green:'#3f8462',white:'#ece3cd',black:'#3b3835',gold:'#d8a838',night:'#24406e',line:'#0c0907'}
const P=PAINT,tint={G17:P.green,G1:P.blue,G5:P.blue,G43:P.yellow,M17:P.green,N35:P.blue,D21:P.red,X1:P.blue,D36:P.red,D46:P.red,I9:P.yellow,I10:P.green,S29:P.red,N5:P.red,F12:P.red,C10:P.yellow,C2:P.red,C12:P.blue,U21:P.blue,F31:P.red,M23:P.green,N36:P.blue,S34:P.blue,R8:P.yellow,V30:P.green,Y5:P.blue,F35:P.red,G14:P.green,O1:P.blue,R11:P.green,L2:P.yellow,D58:P.red}

/** What stands in which cell, and how many cells beside it belong to it. */
const list=[]
const add=(name,draw,wide=1)=>{list.push([name,draw,wide]);for(let i=1;i<wide;i++)list.push(null)}
export const cells=new Map()

/** A pen on one cell of 100 x 100, y downwards, figures look to the right. */
function pen(c){
  const path=(d,ink,edge=.8)=>{const p=new Path2D(d);if(ink){c.fillStyle=ink;c.fill(p)}if(edge){c.strokeStyle=P.line;c.lineWidth=edge;c.stroke(p)}}
  const line=(d,w=.7,ink=P.line)=>{c.strokeStyle=ink;c.lineWidth=w;c.stroke(new Path2D(d))}
  /** A limb through points, w wide, with dark edges. */
  const limb=(d,w,ink)=>{line(d,w+1.4);line(d,w,ink)}
  const disc=(x,y,r,ink,edge=.8)=>path(`M${x-r} ${y}a${r} ${r} 0 1 0 ${2*r} 0a${r} ${r} 0 1 0 ${-2*r} 0z`,ink,edge)
  const box=(x,y,w,h,ink,edge=.8)=>path(`M${x} ${y}h${w}v${h}h${-w}z`,ink,edge)
  const sign=(name,x,y,size,ink=tint[name])=>{c.save();c.translate(x,y);c.scale(size/100,size/100)
    // The font draws outlines, so each contour is filled first.
    for(const part of signs[name].match(/M[^M]*/g))path(part,ink,0)
    path(signs[name],P.line,0);c.restore()}
  return {c,path,line,limb,disc,box,sign}
}
const uraeus=({path},x,y)=>path(`M${x} ${y}q2-.5 2-3q0-2 1.6-2q1.8 .4 1 2.4q-1 2.6-2.6 4z`,P.gold,.5)
/** Crowns and heads. The brow is at 54, 22, the neck at 50, 34. */
const crowns={
  blue:p=>{p.path('M44 27Q40 18 45 8Q50 4 54 10L57.5 22Q52 21 49 23L47.5 30Z',P.blue);for(let i=0;i<9;i++)p.disc(46+i%3*3.2,12+Math.floor(i/3)*4,.7,P.gold,0);uraeus(p,56,20)},
  white:p=>{p.path('M44.5 27Q42 17 47 9Q47.5 3 50 2Q52.5 3 52.5 8Q57 14 56 22Q52 20.5 49 23L47.5 30Z',P.white);uraeus(p,55.5,20)},
  red:p=>{p.path('M44.5 28L43 14L41 2H45.5L47 12L56 14L56.5 22Q52 20.5 49 23L47.5 30Z',P.red);p.line('M48 12Q53 3 57 6Q59 9 56 9',.9,P.red);uraeus(p,56,20)},
  double:p=>{p.path('M46 14Q46 5 49 1Q51.5 0 52 4Q55 9 54.5 14Z',P.white);crowns.red(p)},
  nemes:p=>{p.path('M44 34Q40 26 45 20Q50 16.5 56 20.5L56 22.5Q51 22 49.5 25L51 36L46 41Z',P.yellow);for(const d of ['M44 29L50 27','M44 32L50.3 30.5','M44.8 35L50.6 33.5','M45.5 38L49 36.5'])p.line(d,1,P.blue);uraeus(p,55.5,19.5)},
  plumes:p=>{for(const x of [47,51.5]){p.path(`M${x-1.8} 17Q${x-3} 4 ${x} 1Q${x+3} 4 ${x+1.8} 17Z`,x<50?P.blue:P.sky);p.line(`M${x} 2V17`,.4)}p.path('M45 22L45 15.5H55.5L56 22Q50 19 45 22Z',P.yellow)},
  horns:p=>{p.path('M46 18Q40 8 45 3Q43 11 50 12.5Q57 11 55 3Q60 8 54 18Z',P.white);p.disc(50,8,4.6,P.red)},
  queen:p=>{for(const x of [48,52])p.path(`M${x-2} 13Q${x-3} 2 ${x} .5Q${x+3} 2 ${x+2} 13Z`,P.sky,.6);p.disc(50,11.5,3.6,P.red,.6);p.box(46.5,15,7.5,4,P.gold,.6);uraeus(p,55.5,20)},
  disc:p=>{p.disc(50,10,7,P.red);uraeus(p,56,13)},
  cap:p=>p.path('M44.5 30Q43 20 49 18.5Q55 18.5 56 23Q52 22 49.5 25L48.5 32Z',P.blue)
}
const wig=p=>p.path('M44 40Q41 25 46 20Q51 17 56 22Q52 22 50.5 25L51 31L52.5 40Q48 42 44 40Z',P.black)
function head(p,{face='man',skin,crown,beard}){
  if(face==='falcon'){p.path('M44 38Q43 24 47 20.5Q52 18 56 21L60.5 25.5L58.5 28.5L56 27Q54.5 30 52 31L53 39Q48 41 44 38Z',P.sky);p.disc(54,23.2,1.1,P.white,.6);p.line('M54.5 25L53 29',.8)}
  else if(face==='seth'){p.path('M44 38Q43 24 47 20.5Q52 18.5 56 22L64 29L61 31.5L55 29.5L53 39Q48 41 44 38Z',P.black);p.path('M46.5 21L45.5 11H48L49.5 20Z',P.black);p.path('M50.5 20L51 11H53.5L53 20Z',P.black);p.disc(53.5,24,1,P.white,.5)}
  else{
    if(face==='woman')wig(p)
    p.path('M47 38L47.5 30Q45 20 50 19.5Q55 19.5 56 23L56 25L58 27.6L56.6 28.6L57 30L56.3 31Q56.5 33.5 53 33.5L53 38Z',skin)
    p.line('M52.5 25.2Q54 24 55.8 25.2Q54 26.2 52.5 25.2L50.5 25',.5);if(face==='woman')p.path('M45 39Q43 26 47 22Q50 21.5 51 23L50 28L51 39Z',P.black,.6)
    if(beard)p.path('M54.5 33L57 33L57.5 40Q56 41.5 55 40Z',P.black,.5)
  }
  crowns[crown]?.(p)
}
const collar=p=>{p.path('M43 36.5Q50 34 57 36.5Q55 42 50 42.5Q45 42 43 36.5Z',P.blue,.6);p.line('M45 38.5Q50 41 55 38.5',.7,P.gold)}
/** Standing or striding figure. arms: two lines from the shoulders. */
function standing(p,{woman,skin=woman?P.woman:P.man,crown,face=woman?'woman':'man',arms=[],kilt=P.white,dress=P.white,beard,long}={}){
  const [behind,before]=arms
  if(behind)p.limb(behind,3.6,skin)
  if(woman){
    p.path('M43 40Q45 48 45.5 53Q42 62 44 72L45 94H58L56.5 72Q58.5 60 55 53L57 40Z',dress);p.path('M45 94V96.5H63Q62 94.5 57 94Z',skin)
    p.path('M39.5 38Q42 35 50 35.5Q58 35 60.5 38L57.5 45L56 48H45L42.5 45Z',skin);p.path('M45 45L55 45L56 51H45Z',dress,.4);p.line('M46 58L54 58M47 62L46.5 92M52.5 62L54 92',.4)
  }else{
    p.path('M45 60L39.5 78L37.5 93L36 95.5V97.5H50Q49 95.5 43 93.5L46.5 78L54 62Z',skin);p.path('M48 60L57 61L63 78L64 93.5Q73 95 75 97.5H59L59 93L56.5 79L49 66Z',skin)
    if(long)p.path('M44 52H56L60 68L66 88H44Q42 66 44 52Z',kilt);else p.path('M43.8 51.5H56L58.5 61L66.5 69L44.5 70.5Q41.5 60 43.8 51.5Z',kilt)
    p.line('M55 53L63 68M52 53L58 69M49 53L52 70M46.5 53L47 70',.4);p.path('M43.5 50.5H56.3V53.5H43.5Z',P.gold,.5)
    p.path('M37.5 37.5Q42 35 50 35.5Q58 35 62.5 37.5Q60 44 56.5 50.5H43.7Q41 44 37.5 37.5Z',skin)
  }
  collar(p);head(p,{face,skin,crown,beard})
  if(before)p.limb(before,3.6,skin)
}
/** Seated on a throne. */
function seated(p,{woman,skin=woman?P.woman:P.man,crown,face=woman?'woman':'man',arms=[],dress=P.white,beard=!woman&&face==='man'}={}){
  p.box(24,95,62,4,P.gold);p.box(30,68,26,27,P.blue);p.box(32.5,70.5,21,22,P.green,.5);p.box(33,82,10,10,P.red,.4);p.path('M27 56Q31 54 32 57V68H29Z',P.yellow)
  if(arms[0])p.limb(arms[0],3.6,skin)
  p.path('M36 60Q46 56 66 60Q70 61.5 69.5 67L68.5 90Q78 92 79 95H62L61.5 71H38Q34 66 36 60Z',woman?dress:skin);if(!woman)p.path('M36 60Q46 56 62 59.5L62 71H38Q34 66 36 60Z',dress);else p.path('M62 91Q78 91.5 79 95H62Z',skin)
  p.path('M37.5 37.5Q42 35 50 35.5Q58 35 62.5 37.5Q60 46 57 58H39Q41 46 37.5 37.5Z',woman?skin:skin);if(woman)p.path('M41.5 45H58L57 59H39Z',dress,.4);p.line('M40 62H60M40 66H60',.4)
  collar(p);head(p,{face,skin,crown,beard});if(arms[1])p.limb(arms[1],3.6,skin)
}
const was=(p,x)=>{p.line(`M${x} 96V34`,2.2);p.line(`M${x} 96V34`,1.1,P.green);p.path(`M${x-1} 35L${x+5} 32L${x+1} 30L${x-2} 27L${x-2} 34Z`,P.green,.5)},ankh=(p,x,y)=>p.sign('S34',x-5,y-2,10,P.blue)
const captive=(p,x,{skin,hair,robe})=>{
  p.limb(`M${x+13} 47L${x+6} 60L${x+16} 66`,3.6,skin);p.path(`M${x+8} 66L${x+24} 66L${x+34} 84L${x+22} 90L${x+4} 90L${x+4} 84L${x+18} 82Z`,skin);p.path(`M${x+8} 62H${x+24}L${x+30} 76L${x+10} 80Z`,robe)
  p.path(`M${x+10} 44Q${x+18} 41 ${x+26} 45L${x+23} 64H${x+9}Z`,skin);p.path(`M${x+15} 43L${x+16} 32Q${x+20} 26 ${x+25} 31L${x+27} 36L${x+25} 41L${x+21} 43Z`,skin);p.path(hair(x),P.black);p.line(`M${x+22} 34H${x+25}`,.8)
  p.line(`M${x+16} 48Q${x-2} 40 ${x-4} 58`,1.2);p.line(`M${x+7} 60L${x+13} 58`,1.6,P.gold)
}
const cartouche=names=>p=>{
  p.path('M50 3Q72 3 72 20V74Q72 90 50 90Q28 90 28 74V20Q28 3 50 3Z',P.white,0);p.path('M50 3Q72 3 72 20V74Q72 90 50 90Q28 90 28 74V20Q28 3 50 3Z',null,2.6);p.line('M50 4.4Q70.6 4 70.6 20V74Q70.6 88.6 50 88.6Q29.4 88.6 29.4 74V20Q29.4 4 50 4.4Z',1.3,P.gold);p.line('M26 95H74',4);p.line('M27 95H73',2.4,P.gold)
  for(const [n,x,y,s] of names)p.sign(n,x,y,s)
}
const wing=(p,x,y,s,feathers=11,long=76)=>{for(let row=0;row<3;row++)for(let i=0;i<feathers;i++){const t=i/feathers,l=[24,16,8][row]*(1-t*.25),a=x+s*(6+t*long),b=y-10*Math.sin(t*2.4);p.path(`M${a} ${b}h${s*long/feathers}l${s*t*5} ${l}h${-s*long/feathers}z`,[P.blue,P.green,P.red][row],.5)}}
const horse=(p,x,y,ink)=>{
  for(const d of ['M52 66L64 78L70 92','M22 66L14 80L8 94'])p.limb(d.replace(/(\d+) (\d+)/g,(_,a,b)=>`${+a+x} ${+b+y}`),3.6,ink)
  p.path(`M${14+x} ${50+y}Q${30+x} ${44+y} ${46+x} ${50+y}Q${54+x} ${40+y} ${58+x} ${26+y}Q${62+x} ${20+y} ${68+x} ${24+y}L${76+x} ${34+y}L${73+x} ${38+y}L${66+x} ${36+y}Q${64+x} ${52+y} ${56+x} ${64+y}Q${40+x} ${66+y} ${30+x} ${62+y}Q${20+x} ${70+y} ${12+x} ${62+y}Q${8+x} ${54+y} ${14+x} ${50+y}Z`,ink)
  p.path(`M${60+x} ${24+y}Q${54+x} ${10+y} ${58+x} ${4+y}Q${64+x} ${2+y} ${63+x} ${10+y}L${66+x} ${22+y}Z`,P.blue);p.path(`M${26+x} ${47+y}H${46+x}V${60+y}H${26+x}Z`,P.red);p.line(`M${12+x} ${54+y}Q${2+x} ${60+y} ${4+x} ${78+y}`,2.4);p.line(`M${60+x} ${28+y}Q${54+x} ${42+y} ${46+x} ${50+y}`,1.4,P.black);p.disc(66+x,28+y,.9,P.white,.4)
}
const wheel=(p,x,y,r)=>{p.disc(x,y,r,null,2.6);p.disc(x,y,r,null,1.2);for(let i=0;i<3;i++){const a=i*Math.PI/3+.3;p.line(`M${x-r*Math.cos(a)} ${y-r*Math.sin(a)}L${x+r*Math.cos(a)} ${y+r*Math.sin(a)}`,1.4,P.gold)}p.disc(x,y,1.6,P.red)}

// ------------------------------------------------------------------ The cells
add('king',p=>{standing(p,{crown:'blue',arms:['M41 39L48 48L68 42','M59 39L62 49L76 45']});for(const x of [70,78]){p.disc(x,39,3.4,P.white,.7);p.line(`M${x-2} 36.4H${x+2}`,1.2,P.blue)}})
add('incense',p=>{standing(p,{crown:'double',long:true,arms:['M41 39L50 49L72 49','M59 39L64 46L80 38']});p.line('M68 49H92',1.8,P.gold);p.path('M88 45H95L93 50H90Z',P.gold,.6);p.line('M91 44Q88 38 92 34Q95 30 91 26',1,P.sky)})
add('smiting',p=>{
  p.path('M45 58L30 76L20 92L18 96H32L31 93.5L27 93L39 79L54 62Z',P.man);p.path('M48 58L57 60L69 76L74 92.5Q84 94 85 97H69L63.5 80L50 67Z',P.man);p.path('M43.5 51H56L62 63L64 72L42 70Q41 60 43.5 51Z',P.white);p.line('M55 53L61 70M50 53L52 70M46 53L46 69',.4);p.path('M43.5 50H56.5V53.5H43.5Z',P.gold,.5)
  p.limb('M40 39L29 30L20 14',4,P.man);p.path('M36.5 38Q42 35 50 35.5Q58 35 63 38Q60 44 56.5 50.5H43.7Q40 44 36.5 38Z',P.man);p.line('M27 5L15 21',2.4);p.line('M27 5L15 21',1.2,P.gold);p.disc(28,4,3.4,P.white)
  p.limb('M60 39L72 47L80 57',4,P.man);collar(p);head(p,{skin:P.man,crown:'white',beard:true})
  p.path('M78 58Q88 56 91 64L90 72L94 86L88 95H76L78 88L80 74Z',P.red);p.path('M76 60Q82 52 90 58L88 64L80 66Z',P.black);p.limb('M88 74L95 66L93 58',2.6,P.red)
})
add('horakhty',p=>{standing(p,{face:'falcon',crown:'disc',arms:['M41 39L37 51L40 62','M59 39L64 48L71 52']});was(p,72);ankh(p,39,62)})
add('amun',p=>{standing(p,{crown:'plumes',beard:true,skin:P.blue,kilt:P.yellow,arms:['M41 39L37 51L40 62','M59 39L64 48L71 52']});was(p,72);ankh(p,39,62)})
add('hathor',p=>{standing(p,{woman:true,crown:'horns',dress:P.red,arms:['M42 39L38 51L41 62','M58 39L63 48L71 51']});was(p,72);ankh(p,41,62)})
add('queen',p=>{standing(p,{woman:true,crown:'queen',arms:['M42 39L50 48L68 44','M58 39L64 47L78 36']});p.line('M80 40V26',1.4,P.gold);p.path('M76 26Q76 15 80 15Q84 15 84 26Z',P.gold,.7);p.line('M75 20H85M75 23H85',.6);for(const d of ['M70 45L74 30','M70 45L79 47','M70 45L78 38'])p.line(d,.9,P.green);p.path('M71 31L77 31L74 25Z',P.sky,.5)})
add('seth',p=>{standing(p,{face:'seth',crown:'double',arms:['M41 39L52 32L76 24','M59 39L63 49L66 60']});ankh(p,66,60);p.limb('M75 24L82 18',2.4,P.man)})
add('amunSeated',p=>{seated(p,{crown:'plumes',skin:P.blue,dress:P.yellow,arms:['M41 40L42 54L62 60','M59 40L63 52L76 54']});was(p,77);ankh(p,65,61)})
add('horakhtySeated',p=>{seated(p,{face:'falcon',crown:'disc',arms:['M41 40L42 54L62 60','M59 40L63 52L76 54']});was(p,77);ankh(p,65,61)})
add('hathorSeated',p=>{seated(p,{woman:true,crown:'horns',dress:P.red,arms:['M41 40L42 54L62 60','M59 40L63 52L76 54']});was(p,77);ankh(p,65,61)})
add('kingSeated',p=>{seated(p,{crown:'blue',arms:['M41 40L44 53L62 57','M59 40L56 49L66 47']});p.line('M66 53L72 36Q75 31 71 30',1.8,P.gold);p.line('M67 47L74 60',1.6,P.blue)})
add('ptah',p=>{p.box(30,95,34,4,P.gold);p.path('M42 37Q50 34 58 37L57 60L56.5 95H46L44 60Z',P.white);collar(p);head(p,{skin:P.green,crown:'cap',beard:true});p.limb('M52 50L63 49',3.4,P.green);p.limb('M52 55L63 54',3.4,P.green);was(p,64)})
add('nubians',p=>{for(const x of [6,38])captive(p,x,{skin:'#5a3a2b',robe:P.red,hair:x=>`M${x+14} 36Q${x+13} 26 ${x+20} 25Q${x+27} 25 ${x+26} 32L${x+20} 33L${x+18} 39Z`});p.line('M0 92H100',1.4)})
add('asiatics',p=>{for(const x of [6,38])captive(p,x,{skin:P.woman,robe:P.blue,hair:x=>`M${x+13} 42Q${x+13} 26 ${x+20} 26Q${x+26} 27 ${x+25.5} 32L${x+20} 33L${x+19} 43ZM${x+23} 40L${x+28} 38L${x+26} 48Z`});p.line('M0 92H100',1.4)})
add('hapi',p=>{ // Two Nile gods bind the plants of the two lands around the sign for unity.
  const one=s=>{p.c.save();p.c.translate(50,0);p.c.scale(s*.92,1);p.c.translate(-9,3);p.path('M-28 60L-37 78L-40 94H-28L-31 91L-25 78L-16 62Z',P.sky);p.path('M-24 60L-14 62L-7 76L-2 88Q3 90 4 94H-9L-15 79Z',P.sky);p.path('M-30 53H-14L-12 66L-30 68Z',P.green);p.path('M-34 40Q-24 36 -13 40L-14 54Q-10 58 -15 60H-30Z',P.sky);p.limb('M-14 42L-8 52L4 56',3.4,P.sky);p.limb('M-32 42L-26 52L0 64',3.4,P.sky);p.path('M-28 40L-28 28Q-23 22 -17 26L-14 31L-17 37L-20 40Z',P.sky);p.path('M-30 40Q-31 24 -22 23Q-17 23 -16 27L-22 29L-23 41Z',P.black);for(const a of [-26,-22,-18])p.path(`M${a} 23L${a-3} 11H${a+3}Z`,s>0?P.green:P.red,.5);p.c.restore()}
  p.path('M47 34H53V80Q58 88 53 94H47Q42 88 47 80Z',P.red);for(const x of [36,40,60,64])p.line(`M${x} 94Q${x} 60 50 58Q${100-x} 56 ${100-x} 44`,1.2,x<50?P.green:P.blue);one(1);one(-1)})
add('chariot',p=>{ // The king shoots from his chariot over two cells.
  horse(p,104,4,'#d9c8a4');horse(p,98,0,'#8c4a2c');wheel(p,46,80,15);p.path('M28 62H62Q66 48 58 46L55 58H30Z',P.gold);p.line('M58 66L128 58',2.6);p.line('M58 66L128 58',1.4,P.gold);p.path('M50 50L64 40L68 44L56 56Z',P.blue)
  p.c.save();p.c.translate(2,-2);p.c.scale(.8,.8);p.path('M43.5 50.5H56.3L60 72H42Z',P.white);p.path('M36.5 38Q42 35 50 35.5Q58 35 63 38Q60 44 56.5 50.5H43.7Q40 44 36.5 38Z',P.man);p.limb('M41 39L30 36L46 33',3.6,P.man);collar(p);head(p,{skin:P.man,crown:'blue',beard:true});p.limb('M60 39L74 36L88 34',3.6,P.man);p.c.restore()
  p.line('M73 3Q88 25 73 47',2.4);p.line('M73 3Q88 25 73 47',1.2,P.gold);p.line('M73 3L38 25L73 47',.6);p.line('M38 25H94',.8)
  p.line('M150 38Q100 42 56 38',.8);for(const [x,y,a] of [[146,90,.4],[182,60,-.6],[176,92,.2]]){p.c.save();p.c.translate(x,y);p.c.rotate(a);p.path('M-14-3Q0-7 12-2L18 3L-10 5Z',P.woman);p.disc(-17,-1,3.6,P.woman);p.limb('M6 0L16-8',2.2,P.woman);p.c.restore()}},2)
add('fortress',p=>{for(const [x,y,w,h] of [[14,34,72,60],[30,10,40,30]]){p.box(x,y,w,h,P.yellow);for(let i=0;i<w/8-.5;i++)p.path(`M${x+i*8} ${y}v-5q4-4 7 0v5z`,P.yellow,.6);p.line(`M${x} ${y+6}H${x+w}`,.7)}for(const [x,y] of [[24,30],[44,30],[64,30],[38,6],[56,6]]){p.disc(x,y-6,3,P.woman);p.path(`M${x-4} ${y}Q${x} ${y-7} ${x+4} ${y}Z`,P.blue)}p.limb('M44 26L38 14',2,P.woman);p.limb('M64 26L72 14',2,P.woman);p.box(42,70,16,24,P.red);for(const [x,y] of [[24,60],[76,56],[34,84]]){p.line(`M${x} ${y}l10 6`,1.2);p.path(`M${x} ${y}l-4-4l5 1z`,P.red,.4)}})
add('soldiers',p=>{for(let i=-1;i<5;i++){const x=i*25;p.c.save();p.c.translate(x-26,14);p.c.scale(.84,.84);p.path('M46 60L41 78L38 96H49L45 93L48 78L54 62Z',P.man);p.path('M49 60L57 61L62 78L63 93L70 96H59L56 79Z',P.man);p.path('M44 51H56L60 69H43Z',P.white);p.path('M39 38Q50 34 61 38L56 51H44Z',P.man);p.path('M47 38L47.5 29Q46 21 51 21Q56 22 56 27L58 29L56 33L53 38Z',P.man);p.path('M45 34Q43 20 51 19.5Q57 20 56 25L50 26L49.5 35Z',P.black);p.path('M56 42Q56 34 63 34Q70 34 70 42V62H56Z',i%2?P.red:P.white);p.disc(63,44,2,P.gold,.5);p.line('M36 14L44 70',1.6,P.gold);p.path('M34 16L35 6L39 15Z',P.sky,.5);p.c.restore()}})
add('hittites',p=>{ // Chariots of the enemy in two rows.
  for(const [x,y,s] of [[4,4,.5],[42,50,.46]]){p.c.save();p.c.translate(x,y);p.c.scale(s,s);horse(p,44,0,'#8c4a2c');wheel(p,24,82,13);p.path('M8 66H40V50H12Z',P.gold);for(const a of [14,24,34]){p.path(`M${a-6} 54Q${a} 26 ${a+7} 54Z`,a===24?P.red:P.sky);p.disc(a+1,30,5.4,P.woman);p.path(`M${a-5} 32Q${a-5} 22 ${a+3} 24L${a+2} 28L${a-2} 38Z`,P.black)}p.line('M38 40L70 22',1.4);p.line('M34 60H80',1.6,P.gold);p.c.restore()}})
add('bark',p=>{ // Priests carry the bark of a god.
  p.path('M6 34Q24 56 60 56H140Q176 56 194 34Q180 66 140 68H60Q20 66 6 34Z',P.gold);p.line('M22 52Q50 62 100 62Q150 62 178 52',1,P.blue);for(const [x,s] of [[8,1],[192,-1]]){p.disc(x,28,6.5,s>0?P.sky:P.blue);p.path(`M${x-4} 33L${x+4} 33L${x+3+s*3} 42L${x-3+s*3} 42Z`,P.blue);p.disc(x,17,4.6,P.red)}
  p.box(76,14,48,42,P.white);p.path('M72 14Q100 2 128 14Z',P.gold);p.path('M78 24H122V54Q100 44 78 54Z',P.sky);p.disc(100,34,6,P.red);for(let i=0;i<9;i++)p.line(`M${80+i*5} 16V23`,.6);for(const x of [56,144]){p.line(`M${x} 60V20`,1.4,P.gold);p.path(`M${x-9} 20Q${x} 2 ${x+9} 20Z`,P.sky)}
  p.box(4,68,192,3,P.red);for(let i=0;i<8;i++){const x=6+i*24;p.path(`M${x+7} 78H${x+15}L${x+19} 94H${x+5}Z`,P.white);p.path(`M${x+6} 70H${x+16}L${x+15} 80H${x+7}Z`,P.man);p.disc(x+12,67,3.4,P.man);p.path(`M${x+7} 94L${x+5} 98H${x+11}L${x+10} 94Z M${x+15} 94L${x+16} 98H${x+22}L${x+18} 94Z`,P.man)}},2)
add('baboon',p=>{p.path('M30 96V52Q28 30 50 28Q72 30 70 52V96Z',P.green);p.disc(50,28,15,P.green);p.path('M42 24H58L56 40H44Z',P.red);p.limb('M32 50L22 34L24 22',6,P.green);p.limb('M68 50L78 34L76 22',6,P.green)})
add('winged',p=>{wing(p,100,38,1);wing(p,100,38,-1);p.disc(100,48,13,P.red,1);for(const s of [-1,1]){p.line(`M${100+s*10} 58Q${100+s*18} 72 ${100+s*22} 62`,2.6);p.line(`M${100+s*10} 58Q${100+s*18} 72 ${100+s*22} 62`,1.6,P.gold);p.path(`M${100+s*20} 64Q${100+s*20} 52 ${100+s*25} 52Q${100+s*28} 56 ${100+s*24} 66Z`,P.gold,.6)}},2)
add('vulture',p=>{wing(p,100,40,1);wing(p,100,40,-1);p.path('M94 34Q100 28 106 34L108 62Q100 72 92 62Z',P.yellow);for(let i=0;i<4;i++)p.line(`M93 ${42+i*6}Q100 ${46+i*6} 107 ${42+i*6}`,.7);for(let i=-3;i<4;i++)p.path(`M${97+i*4} 66h6l${i} 24h-6z`,i%2?P.blue:P.red,.6);p.path('M97 34Q95 20 100 16Q105 16 108 22L102 24L104 34Z',P.white);p.path('M96 26Q95 12 101 10L103 16L99 24Z',P.yellow);for(const s of [-1,1]){p.limb(`M${100+s*8} 62L${100+s*16} 74`,2.4,P.yellow);p.disc(100+s*20,80,6,null,2);p.line(`M${100+s*13} 87H${100+s*27}`,2)}},2)
add('kheker',p=>{for(let i=0;i<4;i++){const x=12.5+i*25;p.path(`M${x-7} 98V62Q${x-3} 52 ${x-3} 40H${x+3}Q${x+3} 52 ${x+7} 62V98Z`,i%2?P.blue:P.green);p.path(`M${x-3} 40Q${x-10} 20 ${x-8} 6L${x-3} 16L${x} 3L${x+3} 16L${x+8} 6Q${x+10} 20 ${x+3} 40Z`,P.red);p.box(x-5,38,10,5,P.gold,.6);p.disc(x,74,4,P.gold,.6)}p.line('M0 98H100',3,P.gold)})
add('stars',p=>{p.c.fillStyle=P.night;p.c.fillRect(-1,-1,102,102);for(const [x,y] of [[25,25],[75,25],[25,75],[75,75]]){for(let i=0;i<5;i++){const a=i*1.2566-Math.PI/2;p.line(`M${x} ${y}L${x+Math.cos(a)*19} ${y+Math.sin(a)*19}`,4.4,P.yellow)}p.disc(x,y,3,P.red,.4)}})
add('uraei',p=>{for(let i=0;i<4;i++){const x=12.5+i*25;p.path(`M${x-3} 98Q${x+8} 84 ${x-5} 66Q${x-12} 44 ${x-2} 34L${x-1} 28Q${x+7} 24 ${x+9} 32L${x+4} 38Q${x+13} 50 ${x+6} 68Q${x+12} 86 ${x+8} 98Z`,P.gold);for(const y of [48,56,64,72,82])p.line(`M${x-4} ${y}H${x+5}`,1,P.blue);p.disc(x+1,16,9,P.red)}})
add('leaves',p=>{p.c.fillStyle=P.white;p.c.fillRect(-1,-1,102,102);for(let i=0;i<8;i++){p.box(i*12.5+1,-1,10.5,94,[P.blue,P.red,P.green,P.red][i%4],0);p.disc(i*12.5+6.2,2,4.6,P.white,0)}p.box(-1,92,102,9,P.gold,0)})
add('usermaatre',cartouche([['N5',40,7,20],['F12',33,27,26],['C10',49,27,24],['N5',34,54,14],['U21',50,51,20],['N35',34,68,32]]))
add('ramessu',cartouche([['C12',31,8,24],['C2',49,8,24],['N36',36,30,28],['F31',32,49,22],['S29',54,46,16],['S29',60,46,16],['M23',50,62,24],['M17',33,66,18]]))
add('nefertari',cartouche([['F35',32,8,24],['X1',52,12,14],['M17',34,34,20],['D21',50,38,18],['N36',33,54,18],['X1',52,58,10],['G14',42,62,24]]))
add('hathorHead',p=>{p.path('M20 98Q28 66 22 40Q18 14 50 12Q82 14 78 40Q72 66 80 98Q64 104 64 84Q62 70 66 60H34Q38 70 36 84Q36 104 20 98Z',P.blue);p.path('M32 32Q50 22 68 32Q70 60 50 74Q30 60 32 32Z',P.yellow);for(const s of [-1,1]){p.path(`M${50+s*19} 38Q${50+s*32} 34 ${50+s*30} 44Q${50+s*25} 50 ${50+s*18} 46Z`,P.yellow);p.path(`M${50+s*4} 42Q${50+s*9} 37 ${50+s*15} 42Q${50+s*9} 46 ${50+s*4} 42Z`,P.white);p.disc(50+s*9,42,2,P.black,0);p.line(`M${50+s*4} 37Q${50+s*9} 33 ${50+s*16} 37`,1.4)}p.path('M48 42L46.5 55Q50 58 53.5 55L52 42',P.yellow,.8);p.path('M43 62Q50 58 57 62Q50 68 43 62Z',P.red);p.box(30,2,40,11,P.gold);for(let i=0;i<8;i++)p.line(`M${32+i*5} 3V12`,.6)})
add('offering',p=>{p.path('M46 96L48 58H52L54 96Z',P.gold);p.box(26,54,48,4,P.gold);for(let i=0;i<9;i++)p.path(`M${28+i*5} 54Q${27+i*5} 40 ${30+i*5} 36Q${33+i*5} 40 ${32+i*5} 54Z`,i%2?P.white:P.yellow,.5);for(const x of [34,50,66]){p.line(`M${x} 38V20`,1,P.green);p.path(`M${x-7} 12L${x} 24L${x+7} 12L${x} 16Z`,P.sky)}p.disc(20,88,7,P.red);p.disc(80,88,7,P.white)})
add('cow',p=>{ // Hathor as a cow in a papyrus boat.
  for(let i=0;i<9;i++){const x=6+i*11;p.line(`M${x} 78V${20+i%3*8}`,1.4,P.green);p.path(`M${x-6} ${20+i%3*8}Q${x} ${8+i%3*8} ${x+6} ${20+i%3*8}Z`,P.green,.6)}
  p.path('M4 74Q12 88 30 88H72Q90 88 97 72Q92 96 72 96H30Q8 96 4 74Z',P.yellow);for(const x of [32,40,62,70])p.limb(`M${x} 66V86`,3,P.woman);p.path('M28 52Q44 46 66 50L72 38Q78 32 86 38L92 46L84 50L78 50Q78 62 72 70H34Q26 64 28 52Z',P.woman);p.path('M74 36Q66 22 72 16Q72 26 80 28Q88 26 88 16Q94 22 86 36Z',P.white);p.disc(80,21,6,P.red);p.disc(82,40,1.4,P.white,.6);p.line('M29 54Q22 66 26 78',1.6)})
list.forEach((c,i)=>{if(c)cells.set(c[0],[i+8,c[2]])})
if(list.length>55)throw Error('More figures than cells')

/** Draws all of it on a canvas of size x size pixels. */
export function atlas(size=2048){
  const canvas=Object.assign(document.createElement('canvas'),{width:size,height:size}),c=canvas.getContext('2d'),s=size/8
  const at=(x,y,w,h,scale,draw)=>{c.save();c.beginPath();c.rect(x,y,w,h);c.clip();c.translate(x,y);c.scale(scale,scale);c.lineJoin=c.lineCap='round';draw(pen(c));c.restore()}
  order.forEach((n,i)=>at(i%16*s/2,Math.floor(i/16)*s/2,s/2,s/2,s/200,p=>p.sign(n,0,0,100)))
  // A figure leaves a narrow rim free, so that its neighbours do not show.
  list.forEach((cell,i)=>{if(cell){const [name,draw,wide]=cell,full=['stars','leaves','kheker','uraei','nubians','asiatics','soldiers'].includes(name);at((i+8)%8*s,Math.floor((i+8)/8)*s,s*wide,s,s/100,p=>{if(!full){c.translate(1,1);c.scale(1-.02/wide,.98)}draw(p)})}})
  return canvas
}
atlas.names=cells.get('usermaatre')[0]
