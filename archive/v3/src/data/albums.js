// Pages designed by the studio: albums, and countdown pictures sent out one a day before a wedding.
// files  full-size originals in assets-src/originals/photos, in order. Without them, the pages are assets-src/photos/album-<id>-<n>.jpg
// kind   what it is    heading  the section title on the project page    unit  what one picture is called    made  how "Shown here" lists it
const album = { heading: 'The album', unit: 'album page', made: 'an album design' }
const countdown = { heading: 'The countdown', unit: 'countdown picture', made: 'a wedding countdown' }
export const albums = [
  { ...album, id: 'kg', title: 'Khushi & Gaurav', kind: 'Pre-wedding album', pages: 6 },
  { ...album, id: 'sr', title: 'Sumeet & Riya', kind: 'Haldi album', files: ['02sumit.jpg', '03sumit.jpg', '07_sumit.jpg', '06sumit.jpg', '01sumit.jpg', '04sumit.jpg', '05sumit.jpg'] },
  { ...album, id: 'hd', title: 'Harshita & Dhiraj', kind: 'Wedding album', files: ['Harshita_the_Bride.jpg', 'Harshita_the_Bride_02.jpg', 'Harshita_the_Bride_04.jpg', 'Harshita_the_Bride_01.jpg', 'Harshita_g_.jpg'] },
  { ...album, id: 'jm', title: 'Jenish & Maully', kind: 'Roka album', pages: 6 },
  { ...countdown, id: 'rd', title: 'Rahul & Daksha', kind: 'One picture a day for the last ten days', files: ['save_the_date_jpg.jpg', '10_RD.jpg', '09_RD.jpg', '08_RD.jpg', '07_RD.jpg', '06_RD.jpg', '05_RD.jpg', '04_RD.jpg', '03_RD.jpg', '02_RD.jpg', '01_RD.jpg'] },
  { ...countdown, id: 'bn', title: 'Bhuvan & Nisha', kind: 'Pictures for the days before the wedding', files: ['10.jpg', '9_copy.jpg', '7_copy.jpg', '5_copy.jpg', '4_copy.jpg', '3_copy.jpg', '2.jpg', 'DOC-20250127-WA0028.jpg'] },
].map((a) => ({ ...a, pages: a.pages ?? a.files.length }))
