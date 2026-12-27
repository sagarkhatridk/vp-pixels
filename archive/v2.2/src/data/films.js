// Every film on the site. Each entry is a short cut made from one of the studio's own reels.
//
// id          names the files in public/films
// code        the Instagram post it comes from (also the "watch with sound" link)
// collection  slug from collections.js
// turn        the reel was posted sideways: turn it upright
// crop        cut away black bars, as ffmpeg's w:h:x:y
// shots       [start, length] in seconds. The first shot leads the moving preview, and gives the still
// still       a time for the still, when the first shot is already shown large elsewhere
export const films = [
  { id: 'vijay-minakshi', code: 'Dg66_ljSpaj', title: 'Vijay & Minakshi', collection: 'pre-wedding', kind: 'Pre-wedding',
    shots: [[32.76, 1], [14.28, 1.72], [16.28, 2.52], [3.16, 1.96], [10.12, 1.56], [27.1, 1.2], [31.2, 1.2], [41.56, 0.92], [45.5, 1.2], [35.16, 1], [49.5, 1.2], [6.04, 2.28]] },
  { id: 'jenish-maully', code: 'DdqZqcaojCJ', title: 'Jenish & Maully', collection: 'engagements', kind: 'Roka', place: 'Ahmedabad', turn: true,
    shots: [[19, 1.16], [0.5, 0.75], [37.32, 1.16], [7.4, 1.2], [8.8, 2.8], [15.6, 2.8], [28.52, 1.24], [34.68, 1.16], [38.76, 0.92], [30.1, 1.2], [40.6, 2.8]] },
  { id: 'rahul-bhavika', code: 'Dbuk-pbopQU', title: 'Rahul & Bhavika', collection: 'engagements', kind: 'Engagement', turn: true,
    shots: [[21.24, 1.72], [7.96, 2.6], [23.24, 2.8], [32.92, 2.68], [27.5, 2.8], [39.32, 1.08], [44.52, 1.56], [42.28, 1.96], [14.6, 1.72], [36.36, 2.68]] },
  { id: 'khushi-gaurav', code: 'DaXJF70o7Wq', title: 'Khushi & Gaurav', collection: 'haldi-sangeet', kind: 'Sangeet night', turn: true,
    shots: [[10.6, 2.8], [2.36, 1.88], [12, 2.8], [16.28, 1.64], [26.6, 2.52], [23.08, 1], [31.6, 2.8], [34.68, 1.72], [29.4, 1.64], [36.68, 2.04]] },
  { id: 'film-city', code: 'DgmOCpBS8sh', title: 'Vijay & Minakshi, part two', collection: 'pre-wedding', kind: 'Pre-wedding', place: 'Ahmedabad Film City', turn: true,
    shots: [[24.28, 1.56], [8.36, 2.8], [14.2, 1.48], [22.28, 1.08], [29.8, 2.8], [26.1, 1.2], [33.24, 2.8], [5.28, 2.8], [39.88, 2.8]] },
  { id: 'sumeet-riya', code: 'DZrWcJ8IviO', title: 'Sumeet & Riya', collection: 'weddings', kind: 'Wedding',
    shots: [[118.72, 2.8], [31.96, 0.92], [49.9, 1.2], [60.52, 1.72], [91.4, 1.2], [143.4, 1.8], [166.08, 2.8], [203.72, 2.8], [221.32, 1.8], [245.08, 2.8], [256.52, 2.8], [268.76, 2.28], [304, 2.8], [315.68, 2.8], [339.5, 2.8]] },
  { id: 'sumeet-sangeet', code: 'DZjzYNPIBvY', title: 'Sumeet’s sangeet', collection: 'haldi-sangeet', kind: 'Sangeet night',
    shots: [[118.64, 2.8], [11.88, 2.68], [31.6, 1.2], [39.68, 2.8], [51.4, 1.96], [60.3, 2.8], [71.08, 2.8], [109.7, 2.8], [139.96, 2.52], [164, 2.8], [99.8, 2.8]] },
  { id: 'haldi-carnival', code: 'DUzndfVCGqE', title: 'The haldi carnival', collection: 'haldi-sangeet', kind: 'Haldi', place: 'Sumeet & Riya', turn: true, still: 47,
    shots: [[31.24, 1.8], [8.36, 1], [22.52, 0.92], [27.16, 2.28], [41.2, 1.2], [46.52, 1.88], [1.72, 2.44], [60.64, 2.8], [55.32, 1.56], [50.7, 1.2], [14.84, 1.24]] },
  { id: 'bhuvan-nisha', code: 'DHdfInaRmIh', title: 'Bhuvan & Nisha', collection: 'weddings', kind: 'Wedding', still: 322.6,
    shots: [[264.28, 2.8], [9.64, 1.4], [16.68, 1.96], [227.1, 2.8], [234.04, 1.72], [53.9, 1.2], [133.8, 1.88], [169.48, 2.8], [307.72, 2.8], [321.8, 2.8], [314.52, 2.8], [364.9, 2.8], [379.88, 2.8], [386.24, 2.8]] },
  { id: 'ring-ceremony', code: 'DJqR7-mPWfP', title: 'The ring ceremony', collection: 'engagements', kind: 'Engagement',
    shots: [[26.36, 2.68], [16.1, 2.8], [22.6, 2.8], [32.52, 1.4], [46.3, 2.8], [60.64, 2.8], [70.64, 2.8], [76.2, 2.8], [106.2, 2.8], [109.84, 2.8], [126.44, 2.8]] },
  { id: 'rahul-daksha', code: 'DFPZ6okodXo', title: 'Rahul & Daksha', collection: 'pre-wedding', kind: 'Pre-wedding', place: 'Udaipur',
    shots: [[138.88, 2.8], [18.7, 2.8], [44.92, 2.36], [59.64, 2.8], [49, 2.44], [82.6, 2.8], [76.7, 2.8], [131.48, 1.32], [166.04, 2.2], [134.7, 2.8], [197.2, 2.8], [201.7, 2.8]] },
  { id: 'nitesh-anushka', code: 'CpN2ju-jqZw', title: 'Nitesh & Anushka', collection: 'pre-wedding', kind: 'Pre-wedding', place: 'Jaipur', crop: '1016:572:128:74',
    shots: [[4.68, 2.2], [0.92, 2.28], [10, 2.8], [16.6, 2.8], [20.44, 1.64], [22.9, 2.8], [35.28, 2.8], [41.88, 0.92], [46.8, 1.2], [54.92, 1.24]] },
  { id: 'pink-mandap', code: 'CpCLXCwpk1u', title: 'The pink mandap', collection: 'weddings', kind: 'Wedding', crop: '1152:648:60:36',
    shots: [[124.84, 2.68], [37.48, 1.24], [56.8, 1.2], [59.92, 2.8], [46.9, 1.2], [90.16, 2.8], [101.4, 1.32], [117.16, 2.04], [96.7, 1.2], [140.7, 2.8]] },
  { id: 'yellow-to-red', code: 'DIrkHaVz8ML', title: 'Yellow, then red', collection: 'weddings', kind: 'Wedding teaser',
    shots: [[107.8, 2.8], [37.32, 1.32], [58.5, 2.8], [86.7, 2.8], [93.7, 2.8], [123, 2.8], [135.36, 2.8], [221.48, 1.08], [290.56, 2.8], [318.6, 2.44], [362.68, 2.8], [375.5, 2.8]] },
  { id: 'country-day', code: 'CmmKlNHDB7s', title: 'A day in the country', collection: 'pre-wedding', kind: 'Pre-wedding', crop: '1074:604:99:58',
    shots: [[75, 2.8], [23.48, 1.96], [31.9, 1.2], [44.6, 2.76], [88.5, 2.8], [95.7, 2.8], [102.9, 2.8], [146.1, 2.8], [168.04, 2.12], [210.8, 2.8], [224.56, 2.8]] },
]

// What plays on the camera display at the top of the homepage. The headline reads "Every <word> has a frame",
// and the word changes with the clip. film: the film the clip is cut from, named on the display and opened by it.
// A clip never mixes films, so a couple's name is never shown over somebody else. shots: [start, length].
export const hero = [
  { word: 'moment', film: 'sumeet-riya', shots: [[120, 1.4], [60.55, 1.3], [268.8, 1.4], [304.82, 1.4], [315.8, 1.3]] },
  { word: 'wedding', film: 'bhuvan-nisha', shots: [[264.32, 1.6], [227.93, 1.5], [321.9, 1.4], [366, 1.5]] },
  { word: 'haldi', film: 'haldi-carnival', shots: [[31.3, 1.6], [27.2, 1.5], [46.6, 0.95], [62, 1.3]] },
  { word: 'sunset', film: 'film-city', shots: [[26.14, 1.15], [33.3, 1.7], [39.92, 0.95]] },
  { word: 'sangeet', film: 'sumeet-sangeet', shots: [[118.7, 1.5], [71.2, 1.4], [140.2, 1.4], [164.2, 1.5]] },
  { word: 'promise', film: 'jenish-maully', shots: [[37.34, 1.1], [19.02, 1.1], [0.3, 0.95], [34.7, 1.1], [28.55, 1.15]] },
]
export const filmLink = (f) => `https://www.instagram.com/p/${f.code}/`
