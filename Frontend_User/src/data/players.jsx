const players = [
  {
    id: 1,
    name: 'MS Dhoni',
    country: 'India',
    role: 'Wicketkeeper Batter',
    jersey: 7,
    team: 'Chennai Super Kings',
    image: '/images/dhoni.jpg',
    seasonStats: [
  { year: 2008, matches: 16, runs: 414, average: 41.4, strikeRate: 133.54, wickets: 0 },
  { year: 2009, matches: 14, runs: 332, average: 41.5, strikeRate: 127.20, wickets: 0 },
  { year: 2010, matches: 13, runs: 287, average: 31.88, strikeRate: 136.66, wickets: 0 },
  { year: 2011, matches: 16, runs: 392, average: 43.55, strikeRate: 158.70, wickets: 0 },
  { year: 2012, matches: 18, runs: 358, average: 29.83, strikeRate: 128.78, wickets: 0 },
  { year: 2013, matches: 18, runs: 461, average: 41.90, strikeRate: 162.89, wickets: 0 },
  { year: 2014, matches: 16, runs: 371, average: 74.20, strikeRate: 148.40, wickets: 0 },
  { year: 2015, matches: 17, runs: 372, average: 31.00, strikeRate: 121.97, wickets: 0 },
  { year: 2016, matches: 14, runs: 284, average: 40.57, strikeRate: 135.24, wickets: 0 },
  { year: 2017, matches: 16, runs: 290, average: 26.36, strikeRate: 116.00, wickets: 0 },
  { year: 2018, matches: 16, runs: 455, average: 75.83, strikeRate: 150.66, wickets: 0 },
  { year: 2019, matches: 15, runs: 416, average: 83.20, strikeRate: 134.63, wickets: 0 },
  { year: 2020, matches: 14, runs: 200, average: 25.00, strikeRate: 116.28, wickets: 0 },
  { year: 2021, matches: 16, runs: 114, average: 16.28, strikeRate: 106.54, wickets: 0 },
  { year: 2022, matches: 14, runs: 232, average: 33.14, strikeRate: 123.40, wickets: 0 },
  { year: 2023, matches: 16, runs: 104, average: 26.00, strikeRate: 182.46, wickets: 0 },
  { year: 2024, matches: 14, runs: 161, average: 53.67, strikeRate: 220.55, wickets: 0 },
  { year: 2025, matches: 14, runs: 196, average: 24.50, strikeRate: 135.17, wickets: 0 }
],
    stats: {
      international: {
        test: {
          batting: {
            matches: 90,
            innings: 144,
            notOuts: 16,
            runs: 4876,
            highestScore: '224',
            average: 38.09,
            strikeRate: 59.11,
            hundreds: 6,
            fifties: 33,
            fours: 544,
            sixes: 78,
          },
          bowling: {
            innings: 7,
            wickets: 0,
            economy: 4.19,
            bestBowling: '0/1',
          },
          fielding: {
            catches: 256,
            stumpings: 38,
            runOuts: 3,
          },
        },

        odi: {
          batting: {
            matches: 350,
            innings: 297,
            notOuts: 84,
            runs: 10773,
            highestScore: '183*',
            average: 50.58,
            strikeRate: 87.56,
            hundreds: 10,
            fifties: 73,
            fours: 826,
            sixes: 229,
          },
          bowling: {
            innings: 2,
            wickets: 1,
            economy: 5.17,
            bestBowling: '1/14',
          },
          fielding: {
            catches: 321,
            stumpings: 123,
            runOuts: 22,
          },
        },

        t20i: {
          batting: {
            matches: 98,
            innings: 85,
            notOuts: 42,
            runs: 1617,
            highestScore: '56',
            average: 37.60,
            strikeRate: 126.13,
            hundreds: 0,
            fifties: 2,
            fours: 116,
            sixes: 52,
          },
          bowling: {
            innings: 0,
            wickets: 0,
            economy: 0,
            bestBowling: '-',
          },
          fielding: {
            catches: 57,
            stumpings: 34,
            runOuts: 8,
          },
        },
      },

      ipl: {
        batting: {
          matches: 278,
          innings: 242,
          notOuts: 100,
          runs: 5439,
          highestScore: '84*',
          average: 38.30,
          strikeRate: 137.46,
          hundreds: 0,
          fifties: 24,
          fours: 375,
          sixes: 264,
        },
        bowling: {
          innings: 0,
          wickets: 0,
          economy: 0,
          bestBowling: '-',
        },
        fielding: {
          catches: 158,
          stumpings: 47,
          runOuts: 25,
        },
      },

      worldCup: {
        odiWorldCup: {
          appearances: 4,
          matches: 29,
          runs: 780,
          highestScore: '91*',
          fifties: 5,
          titleWins: 1,
          titleYear: 2011,
        },
        t20WorldCup: {
          appearances: 6,
          titleWins: 1,
          titleYear: 2007,
        },
      },

      achievements: {
        internationalTitles: [
          '2007 ICC T20 World Cup Winner',
          '2011 ICC Cricket World Cup Winner',
          '2013 ICC Champions Trophy Winner',
        ],

        captaincyRecords: [
          '2007 T20 World Cup Winning Captain',
          '2011 World Cup Winning Captain',
          '2013 Champions Trophy Winning Captain',
        ],

        specialRecords: [
          'Captain Cool',
          'The Finisher',
          'One of cricket’s most successful wicketkeeper-captains',
        ],
      },
    },
  },
    {
    id: 2,
    name: 'Virat Kohli',
    country: 'India',
    role: 'Batter',
    jersey: 18,
    team: 'Royal Challengers Bengaluru',
    image: '/images/virat-kohli.jpeg',
    seasonStats: [
  { year: 2008, matches: 13, runs: 165, average: 15.00, strikeRate: 105.09, centuries: 0, fifties: 0, wickets: 2 },
  { year: 2009, matches: 16, runs: 246, average: 22.36, strikeRate: 112.32, centuries: 0, fifties: 1, wickets: 0 },
  { year: 2010, matches: 16, runs: 307, average: 27.90, strikeRate: 144.81, centuries: 0, fifties: 1, wickets: 0 },
  { year: 2011, matches: 16, runs: 557, average: 46.41, strikeRate: 121.08, centuries: 0, fifties: 4, wickets: 2 },
  { year: 2012, matches: 16, runs: 364, average: 28.00, strikeRate: 111.65, centuries: 0, fifties: 2, wickets: 0 },
  { year: 2013, matches: 16, runs: 634, average: 45.28, strikeRate: 138.73, centuries: 0, fifties: 6, wickets: 0 },
  { year: 2014, matches: 14, runs: 359, average: 27.61, strikeRate: 122.10, centuries: 0, fifties: 2, wickets: 0 },
  { year: 2015, matches: 16, runs: 505, average: 45.90, strikeRate: 130.82, centuries: 0, fifties: 3, wickets: 0 },
  { year: 2016, matches: 16, runs: 973, average: 81.08, strikeRate: 152.03, centuries: 4, fifties: 7, wickets: 0 },
  { year: 2017, matches: 10, runs: 308, average: 30.80, strikeRate: 122.22, centuries: 0, fifties: 4, wickets: 0 },
  { year: 2018, matches: 14, runs: 530, average: 48.18, strikeRate: 139.10, centuries: 0, fifties: 4, wickets: 0 },
  { year: 2019, matches: 14, runs: 464, average: 33.14, strikeRate: 141.46, centuries: 1, fifties: 2, wickets: 0 },
  { year: 2020, matches: 15, runs: 466, average: 42.36, strikeRate: 121.35, centuries: 0, fifties: 3, wickets: 0 },
  { year: 2021, matches: 15, runs: 405, average: 28.92, strikeRate: 119.46, centuries: 0, fifties: 3, wickets: 0 },
  { year: 2022, matches: 16, runs: 341, average: 22.73, strikeRate: 115.99, centuries: 0, fifties: 2, wickets: 0 },
  { year: 2023, matches: 14, runs: 639, average: 53.25, strikeRate: 139.82, centuries: 2, fifties: 6, wickets: 0 },
  { year: 2024, matches: 15, runs: 741, average: 61.75, strikeRate: 154.70, centuries: 1, fifties: 5, wickets: 0 },
  { year: 2025, matches: 15, runs: 657, average: 54.75, strikeRate: 144.71, centuries: 0, fifties: 8, wickets: 0 },
  { year: 2026, matches: 16, runs: 675, average: 56.25, strikeRate: 165.85, centuries: 1, fifties: 5, wickets: 0 }
],

    stats: {
      international: {
        test: {
          batting: {
            matches: 123, innings: 210, notOuts: 13,
            runs: 9230, highestScore: '254*',
            average: 46.85, strikeRate: 55.58,
            hundreds: 30, fifties: 31, fours: 1027, sixes: 30,
          },
          bowling: {
            innings: 11, wickets: 0, economy: 2.88, bestBowling: '0/0',
          },
          fielding: { catches: 121, stumpings: 0, runOuts: 4 },
        },

        odi: {
          batting: {
            matches: 322, innings: 309, notOuts: 48,
            runs: 15195, highestScore: '183',
            average: 58.22, strikeRate: 94.50,
            hundreds: 55, fifties: 80, fours: 1416, sixes: 182,
          },
          bowling: {
            innings: 50, wickets: 5, economy: 6.16, bestBowling: '1/13',
          },
          fielding: { catches: 173, stumpings: 0, runOuts: 24 },
        },

        t20i: {
          batting: {
            matches: 125, innings: 117, notOuts: 31,
            runs: 4188, highestScore: '122*',
            average: 48.70, strikeRate: 137.04,
            hundreds: 1, fifties: 38, fours: 369, sixes: 124,
          },
          bowling: {
            innings: 13, wickets: 4, economy: 8.05, bestBowling: '1/13',
          },
          fielding: { catches: 54, stumpings: 0, runOuts: 8 },
        },
      },

      ipl: {
        batting: {
          matches: 283, innings: 275, notOuts: 44,
          runs: 9336, highestScore: '113',
          average: 40.42, strikeRate: 134.80,
          hundreds: 9, fifties: 68, fours: 844, sixes: 316,
        },
        bowling: {
          innings: 26, wickets: 4, economy: 8.80, bestBowling: '2/25',
        },
        fielding: { catches: 0, stumpings: 0, runOuts: 0 },
      },

      achievements: {
        internationalTitles: [
          '2011 ICC Cricket World Cup Winner',
          '2013 ICC Champions Trophy Winner',
          '2024 ICC T20 World Cup Winner',
          '2025 ICC Champions Trophy Winner',
        ],
        specialRecords: [
          'One of the leading run scorers in ODI cricket',
          '55 ODI International Centuries',
          'Known as the Chase Master',
        ],
      },
    },
  },

  {
    id: 3,
    name: 'Rohit Sharma',
    country: 'India',
    role: 'Batter',
    jersey: 45,
    team: 'Mumbai Indians',
    image: '/images/rohit-sharma.jpg',
    seasonStats: [
  { year: 2008, matches: 13, runs: 404, average: 36.73, strikeRate: 147.99, centuries: 0, fifties: 4, wickets: 1 },
  { year: 2009, matches: 16, runs: 362, average: 27.85, strikeRate: 114.92, centuries: 0, fifties: 1, wickets: 11 },
  { year: 2010, matches: 16, runs: 404, average: 28.86, strikeRate: 133.77, centuries: 0, fifties: 3, wickets: 2 },
  { year: 2011, matches: 16, runs: 372, average: 33.82, strikeRate: 125.25, centuries: 0, fifties: 3, wickets: 0 },
  { year: 2012, matches: 17, runs: 433, average: 30.93, strikeRate: 126.61, centuries: 1, fifties: 3, wickets: 0 },
  { year: 2013, matches: 19, runs: 538, average: 38.43, strikeRate: 131.54, centuries: 0, fifties: 4, wickets: 0 },
  { year: 2014, matches: 15, runs: 390, average: 30.00, strikeRate: 129.14, centuries: 0, fifties: 3, wickets: 1 },
  { year: 2015, matches: 16, runs: 482, average: 34.43, strikeRate: 144.74, centuries: 0, fifties: 3, wickets: 0 },
  { year: 2016, matches: 14, runs: 489, average: 44.45, strikeRate: 132.88, centuries: 0, fifties: 5, wickets: 0 },
  { year: 2017, matches: 17, runs: 333, average: 23.79, strikeRate: 121.98, centuries: 0, fifties: 3, wickets: 0 },
  { year: 2018, matches: 14, runs: 286, average: 23.83, strikeRate: 133.02, centuries: 0, fifties: 2, wickets: 0 },
  { year: 2019, matches: 15, runs: 405, average: 28.93, strikeRate: 128.57, centuries: 0, fifties: 2, wickets: 0 },
  { year: 2020, matches: 12, runs: 332, average: 27.67, strikeRate: 127.69, centuries: 0, fifties: 3, wickets: 0 },
  { year: 2021, matches: 13, runs: 381, average: 29.31, strikeRate: 127.42, centuries: 0, fifties: 1, wickets: 0 },
  { year: 2022, matches: 14, runs: 268, average: 19.14, strikeRate: 120.18, centuries: 0, fifties: 0, wickets: 0 },
  { year: 2023, matches: 16, runs: 332, average: 20.75, strikeRate: 132.80, centuries: 0, fifties: 2, wickets: 0 },
  { year: 2024, matches: 14, runs: 417, average: 32.08, strikeRate: 150.00, centuries: 1, fifties: 1, wickets: 0 },
  { year: 2025, matches: 15, runs: 418, average: 29.86, strikeRate: 149.29, centuries: 0, fifties: 4, wickets: 0 },
  { year: 2026, matches: 9, runs: 283, average: 35.38, strikeRate: 157.22, centuries: 0, fifties: 2, wickets: 0 }
],

    stats: {
      international: {
        test: {
          batting: {
            matches: 67, innings: 116, notOuts: 10,
            runs: 4301, highestScore: '212',
            average: 40.58, strikeRate: 57.06,
            hundreds: 12, fifties: 18, fours: 473, sixes: 88,
          },
          bowling: {
            innings: 16, wickets: 2, economy: 3.51, bestBowling: '1/26',
          },
          fielding: { catches: 60, stumpings: 0, runOuts: 2 },
        },

        odi: {
          batting: {
            matches: 295, innings: 287, notOuts: 37,
            runs: 12150, highestScore: '264',
            average: 48.60, strikeRate: 93.27,
            hundreds: 35, fifties: 63, fours: 1150, sixes: 383,
          },
          bowling: {
            innings: 40, wickets: 9, economy: 5.24, bestBowling: '2/27',
          },
          fielding: { catches: 105, stumpings: 0, runOuts: 8 },
        },

        t20i: {
          batting: {
            matches: 159, innings: 151, notOuts: 19,
            runs: 4231, highestScore: '121*',
            average: 32.05, strikeRate: 140.90,
            hundreds: 5, fifties: 32, fours: 383, sixes: 205,
          },
          bowling: {
            innings: 9, wickets: 1, economy: 9.97, bestBowling: '1/22',
          },
          fielding: { catches: 60, stumpings: 0, runOuts: 2 },
        },
      },

      ipl: {
        batting: {
          matches: 281, innings: 276, notOuts: 31,
          runs: 7329, highestScore: '109',
          average: 29.91, strikeRate: 132.92,
          hundreds: 2, fifties: 49, fours: 661, sixes: 323,
        },
        bowling: {
          innings: 32, wickets: 15, economy: 8.02, bestBowling: '4/6',
        },
        fielding: { catches: 0, stumpings: 0, runOuts: 0 },
      },

      achievements: {
        internationalTitles: [
          '2007 ICC T20 World Cup Winner',
          '2013 ICC Champions Trophy Winner',
          '2024 ICC T20 World Cup Winner',
          '2025 ICC Champions Trophy Winner',
        ],
        specialRecords: [
          'Highest Individual ODI Score - 264',
          'Three ODI Double Centuries',
          'Five T20I Centuries',
          'Former Indian Cricket Team Captain',
        ],
      },
    },
  },

  {
    id: 4,
    name: 'Suresh Raina',
    country: 'India',
    role: 'Batter',
    jersey: 3,
    team: 'Chennai Super Kings',
    image: '/images/suresh-raina.jpeg',
    seasonStats: [
  { year: 2008, matches: 16, runs: 421, average: 38.27, strikeRate: 142.71, centuries: 0, fifties: 3, wickets: 1 },
  { year: 2009, matches: 14, runs: 434, average: 31.00, strikeRate: 140.91, centuries: 0, fifties: 2, wickets: 7 },
  { year: 2010, matches: 16, runs: 520, average: 47.27, strikeRate: 142.86, centuries: 0, fifties: 4, wickets: 6 },
  { year: 2011, matches: 16, runs: 438, average: 31.29, strikeRate: 134.77, centuries: 0, fifties: 4, wickets: 4 },
  { year: 2012, matches: 18, runs: 441, average: 25.94, strikeRate: 135.69, centuries: 0, fifties: 1, wickets: 2 },
  { year: 2013, matches: 18, runs: 548, average: 42.15, strikeRate: 150.14, centuries: 1, fifties: 4, wickets: 1 },
  { year: 2014, matches: 16, runs: 523, average: 40.23, strikeRate: 145.68, centuries: 0, fifties: 5, wickets: 1 },
  { year: 2015, matches: 17, runs: 374, average: 24.93, strikeRate: 122.62, centuries: 0, fifties: 2, wickets: 2 },
  { year: 2016, matches: 15, runs: 399, average: 28.50, strikeRate: 127.88, centuries: 0, fifties: 3, wickets: 0 },
  { year: 2017, matches: 14, runs: 442, average: 40.18, strikeRate: 143.97, centuries: 0, fifties: 3, wickets: 1 },
  { year: 2018, matches: 15, runs: 445, average: 37.08, strikeRate: 132.44, centuries: 0, fifties: 4, wickets: 0 },
  { year: 2019, matches: 17, runs: 383, average: 23.94, strikeRate: 121.97, centuries: 0, fifties: 3, wickets: 0 },
  { year: 2021, matches: 12, runs: 160, average: 17.78, strikeRate: 125.00, centuries: 0, fifties: 1, wickets: 0 }
],
    stats: {
      international: {
        test: {
          batting: {
            matches: 18, innings: 31, notOuts: 2,
            runs: 768, highestScore: '120',
            average: 26.48, strikeRate: 53.15,
            hundreds: 1, fifties: 7, fours: 100, sixes: 4,
          },
          bowling: {
            innings: 22, wickets: 13, economy: 3.48, bestBowling: '2/1',
          },
          fielding: { catches: 23, stumpings: 0, runOuts: 1 },
        },

        odi: {
          batting: {
            matches: 226, innings: 194, notOuts: 35,
            runs: 5615, highestScore: '116',
            average: 35.31, strikeRate: 93.51,
            hundreds: 5, fifties: 36, fours: 476, sixes: 120,
          },
          bowling: {
            innings: 101, wickets: 36, economy: 5.11, bestBowling: '3/34',
          },
          fielding: { catches: 102, stumpings: 0, runOuts: 23 },
        },

        t20i: {
          batting: {
            matches: 78, innings: 66, notOuts: 11,
            runs: 1605, highestScore: '101',
            average: 29.18, strikeRate: 134.87,
            hundreds: 1, fifties: 5, fours: 145, sixes: 58,
          },
          bowling: {
            innings: 27, wickets: 13, economy: 7.60, bestBowling: '2/6',
          },
          fielding: { catches: 42, stumpings: 0, runOuts: 7 },
        },
      },

      ipl: {
        batting: {
          matches: 205, innings: 200, notOuts: 30,
          runs: 5528, highestScore: '100',
          average: 32.52, strikeRate: 136.74,
          hundreds: 1, fifties: 39, fours: 506, sixes: 203,
        },
        bowling: {
          innings: 69, wickets: 25, economy: 7.39, bestBowling: '2/0',
        },
        fielding: { catches: 0, stumpings: 0, runOuts: 0 },
      },

      achievements: {
        internationalTitles: [
          '2011 ICC Cricket World Cup Winner',
          '2013 ICC Champions Trophy Winner',
        ],
        specialRecords: [
          'First Indian to score a T20I Century',
          'One of CSK’s most successful batters',
          'Known as Mr. IPL',
        ],
      },
    },
  },
    {
    id: 5,
    name: 'Ravindra Jadeja',
    country: 'India',
    role: 'All Rounder',
    jersey: 8,
    team: 'Chennai Super Kings',
    image: '/images/jaddu-img.jpeg',
    seasonStats: [
  { year: 2008, matches: 14, runs: 135, average: 19.29, strikeRate: 131.07, centuries: 0, fifties: 0, wickets: 0 },
  { year: 2009, matches: 13, runs: 295, average: 26.82, strikeRate: 110.90, centuries: 0, fifties: 0, wickets: 6 },
  { year: 2011, matches: 14, runs: 283, average: 31.44, strikeRate: 124.12, centuries: 0, fifties: 0, wickets: 8 },
  { year: 2012, matches: 18, runs: 191, average: 15.92, strikeRate: 126.49, centuries: 0, fifties: 0, wickets: 12 },
  { year: 2013, matches: 18, runs: 201, average: 25.13, strikeRate: 148.89, centuries: 0, fifties: 0, wickets: 13 },
  { year: 2014, matches: 16, runs: 146, average: 29.20, strikeRate: 132.73, centuries: 0, fifties: 0, wickets: 19 },
  { year: 2015, matches: 17, runs: 132, average: 18.86, strikeRate: 104.76, centuries: 0, fifties: 0, wickets: 11 },
  { year: 2016, matches: 15, runs: 191, average: 21.22, strikeRate: 107.91, centuries: 0, fifties: 0, wickets: 8 },
  { year: 2017, matches: 12, runs: 158, average: 39.50, strikeRate: 139.82, centuries: 0, fifties: 0, wickets: 5 },
  { year: 2018, matches: 16, runs: 89, average: 17.80, strikeRate: 120.27, centuries: 0, fifties: 0, wickets: 11 },
  { year: 2019, matches: 16, runs: 106, average: 35.33, strikeRate: 120.45, centuries: 0, fifties: 0, wickets: 15 },
  { year: 2020, matches: 14, runs: 232, average: 46.40, strikeRate: 171.85, centuries: 0, fifties: 1, wickets: 6 },
  { year: 2021, matches: 16, runs: 227, average: 75.67, strikeRate: 145.51, centuries: 0, fifties: 1, wickets: 13 },
  { year: 2022, matches: 10, runs: 116, average: 19.33, strikeRate: 118.37, centuries: 0, fifties: 0, wickets: 5 },
  { year: 2023, matches: 16, runs: 190, average: 23.75, strikeRate: 142.86, centuries: 0, fifties: 0, wickets: 20 },
  { year: 2024, matches: 14, runs: 267, average: 44.50, strikeRate: 142.78, centuries: 0, fifties: 1, wickets: 8 },
  { year: 2025, matches: 14, runs: 301, average: 33.44, strikeRate: 135.59, centuries: 0, fifties: 2, wickets: 10 },
  { year: 2026, matches: 14, runs: 266, average: 66.50, strikeRate: 135.03, centuries: 0, fifties: 0, wickets: 10 }
],

    stats: {
      international: {
        test: {
          batting: {
            matches: 91, innings: 136, notOuts: 26,
            runs: 4160, highestScore: '175',
            average: 37.82, strikeRate: 55.35,
            hundreds: 6, fifties: 28, fours: 403, sixes: 82,
          },
          bowling: {
            innings: 171, wickets: 356,
            economy: 2.59, average: 25.30,
            bestBowling: '7/42', fiveWickets: 15,
          },
          fielding: { catches: 50, stumpings: 0, runOuts: null },
        },

        odi: {
          batting: {
            matches: 212, innings: 142, notOuts: 52,
            runs: 2905, highestScore: '87',
            average: 32.28, strikeRate: 85.54,
            hundreds: 0, fifties: 13, fours: 210, sixes: 55,
          },
          bowling: {
            innings: 204, wickets: 234,
            economy: 4.91, average: 36.78,
            bestBowling: '5/33', fiveWickets: 2,
          },
          fielding: { catches: 80, stumpings: 0, runOuts: null },
        },

        t20i: {
          batting: {
            matches: 74, innings: 41, notOuts: 17,
            runs: 515, highestScore: '46',
            average: 21.46, strikeRate: 127.16,
            hundreds: 0, fifties: 0, fours: 39, sixes: 14,
          },
          bowling: {
            innings: 71, wickets: 54,
            economy: 7.13, average: 29.85,
            bestBowling: '3/15', fiveWickets: 0,
          },
          fielding: { catches: 28, stumpings: 0, runOuts: null },
        },
      },

      ipl: {
        batting: {
          matches: 267, innings: 209, notOuts: 88,
          runs: 3526, highestScore: '77',
          average: 29.14, strikeRate: 130.60,
          hundreds: 0, fifties: 5, fours: 264, sixes: 122,
        },
        bowling: {
          innings: 237, wickets: 180,
          economy: 7.71, average: 30.36,
          bestBowling: '5/16', fiveWickets: 1,
        },
        fielding: { catches: null, stumpings: null, runOuts: null },
      },

      achievements: {
        internationalTitles: [
          '2013 ICC Champions Trophy Winner',
          '2024 ICC T20 World Cup Winner',
          '2025 ICC Champions Trophy Winner',
        ],
        specialRecords: [
          'World-class all-rounder',
          'One of India’s finest fielders',
          'Test cricket triple-century partnership with MS Dhoni',
        ],
      },
    },
  },

  {
    id: 6,
    name: 'Jasprit Bumrah',
    country: 'India',
    role: 'Bowler',
    jersey: 93,
    team: 'Mumbai Indians',
    image: '/images/jasprit-bumrah.jpeg',
  seasonStats: [
  { year: 2013, matches: 2, runs: 0, average: 0, strikeRate: 0, centuries: 0, fifties: 0, wickets: 3 },
  { year: 2014, matches: 11, runs: 1, average: 0, strikeRate: 33.33, centuries: 0, fifties: 0, wickets: 5 },
  { year: 2015, matches: 4, runs: 0, average: 0, strikeRate: 0, centuries: 0, fifties: 0, wickets: 3 },
  { year: 2016, matches: 14, runs: 8, average: 8, strikeRate: 72.72, centuries: 0, fifties: 0, wickets: 15 },
  { year: 2017, matches: 16, runs: 16, average: 16, strikeRate: 133.33, centuries: 0, fifties: 0, wickets: 20 },
  { year: 2018, matches: 14, runs: 10, average: 10, strikeRate: 90.90, centuries: 0, fifties: 0, wickets: 17 },
  { year: 2019, matches: 16, runs: 0, average: 0, strikeRate: 0, centuries: 0, fifties: 0, wickets: 19 },
  { year: 2020, matches: 15, runs: 5, average: 0, strikeRate: 166.66, centuries: 0, fifties: 0, wickets: 27 },
  { year: 2021, matches: 14, runs: 16, average: 8, strikeRate: 94.11, centuries: 0, fifties: 0, wickets: 21 },
  { year: 2022, matches: 14, runs: 0, average: 0, strikeRate: 0, centuries: 0, fifties: 0, wickets: 15 },
  { year: 2024, matches: 13, runs: 12, average: 0, strikeRate: 100, centuries: 0, fifties: 0, wickets: 20 },
  { year: 2025, matches: 12, runs: 0, average: 0, strikeRate: 0, centuries: 0, fifties: 0, wickets: 18 },
  { year: 2026, matches: 13, runs: 7, average: 7, strikeRate: 100, centuries: 0, fifties: 0, wickets: 4 }
],
    stats: {
      international: {
        test: {
          batting: {
            matches: 52, innings: 78, notOuts: 25,
            runs: 348, highestScore: '34',
            average: 6.57, strikeRate: 41.28,
            hundreds: 0, fifties: 0, fours: 38, sixes: 11,
          },
          bowling: {
            innings: 99, wickets: 234,
            economy: 2.77, average: 19.79,
            bestBowling: '6/27', fiveWickets: 16,
          },
          fielding: { catches: null, stumpings: 0, runOuts: null },
        },

        odi: {
          batting: {
            matches: 91, innings: 27, notOuts: 15,
            runs: 111, highestScore: '20*',
            average: 9.25, strikeRate: 64.53,
            hundreds: 0, fifties: 0, fours: 13, sixes: 2,
          },
          bowling: {
            innings: 90, wickets: 151,
            economy: 4.58, average: 23.74,
            bestBowling: '6/19', fiveWickets: 2,
          },
          fielding: { catches: null, stumpings: 0, runOuts: null },
        },

        t20i: {
          batting: {
            matches: 100, innings: 12, notOuts: 6,
            runs: 12, highestScore: '7',
            average: 2.40, strikeRate: 66.67,
            hundreds: 0, fifties: 0, fours: 2, sixes: 0,
          },
          bowling: {
            innings: 92, wickets: 126,
            economy: 6.53, average: 18.21,
            bestBowling: '4/15', fiveWickets: 0,
          },
          fielding: { catches: null, stumpings: 0, runOuts: null },
        },
      },

      ipl: {
        batting: {
          matches: 158, innings: 34, notOuts: 26,
          runs: 75, highestScore: '16',
          average: 9.38, strikeRate: 87.21,
          hundreds: 0, fifties: 0, fours: 6, sixes: 1,
        },
        bowling: {
          innings: 158, wickets: 187,
          economy: 7.34, average: 23.74,
          bestBowling: '5/10', fiveWickets: 2,
        },
        fielding: { catches: null, stumpings: 0, runOuts: null },
      },

      achievements: {
        internationalTitles: [
          '2024 ICC T20 World Cup Winner',
          '2025 ICC Champions Trophy Winner',
        ],
        specialRecords: [
          '2024 T20 World Cup Player of the Tournament',
          'One of the leading fast bowlers in international cricket',
          'Known for accurate yorkers',
        ],
      },
    },
  },

  {
    id: 7,
    name: 'Hardik Pandya',
    country: 'India',
    role: 'All Rounder',
    jersey: 33,
    team: 'Mumbai Indians',
    image: '/images/hardik-pandya.jpeg',
    seasonStats: [
  { year: 2015, matches: 9, runs: 112, average: 22.40, strikeRate: 180.65, centuries: 0, fifties: 1, wickets: 1 },
  { year: 2016, matches: 11, runs: 44, average: 6.29, strikeRate: 69.84, centuries: 0, fifties: 0, wickets: 3 },
  { year: 2017, matches: 17, runs: 250, average: 35.71, strikeRate: 156.25, centuries: 0, fifties: 0, wickets: 6 },
  { year: 2018, matches: 13, runs: 260, average: 28.89, strikeRate: 133.33, centuries: 0, fifties: 1, wickets: 18 },
  { year: 2019, matches: 16, runs: 402, average: 44.67, strikeRate: 191.43, centuries: 0, fifties: 1, wickets: 14 },
  { year: 2020, matches: 14, runs: 281, average: 35.12, strikeRate: 178.98, centuries: 0, fifties: 1, wickets: 0 },
  { year: 2021, matches: 12, runs: 127, average: 14.11, strikeRate: 113.39, centuries: 0, fifties: 0, wickets: 0 },
  { year: 2022, matches: 15, runs: 487, average: 44.27, strikeRate: 131.27, centuries: 0, fifties: 4, wickets: 8 },
  { year: 2023, matches: 16, runs: 346, average: 31.45, strikeRate: 136.76, centuries: 0, fifties: 2, wickets: 3 },
  { year: 2024, matches: 14, runs: 216, average: 18.00, strikeRate: 143.05, centuries: 0, fifties: 0, wickets: 11 },
  { year: 2025, matches: 15, runs: 224, average: 24.89, strikeRate: 163.50, centuries: 0, fifties: 0, wickets: 14 },
  { year: 2026, matches: 10, runs: 206, average: 22.89, strikeRate: 138.26, centuries: 0, fifties: 0, wickets: 4 }
],
    stats: {
      international: {
        test: {
          batting: {
            matches: 11, innings: 18, notOuts: 1,
            runs: 532, highestScore: '108',
            average: 31.29, strikeRate: 73.89,
            hundreds: 1, fifties: 4, fours: 68, sixes: 12,
          },
          bowling: {
            innings: 19, wickets: 17,
            economy: 3.38, average: 31.05,
            bestBowling: '5/28', fiveWickets: 1,
          },
          fielding: { catches: 7, stumpings: 0, runOuts: null },
        },

        odi: {
          batting: {
            matches: 94, innings: 88, notOuts: 10,
            runs: 1904, highestScore: '92',
            average: 32.83, strikeRate: 110.89,
            hundreds: 0, fifties: 11, fours: 141, sixes: 76,
          },
          bowling: {
            innings: 88, wickets: 91,
            economy: 5.60, average: 35.50,
            bestBowling: '4/24', fiveWickets: 0,
          },
          fielding: { catches: 35, stumpings: 0, runOuts: null },
        },

        t20i: {
          batting: {
            matches: 138, innings: 125, notOuts: 28,
            runs: 2288, highestScore: '71',
            average: 28.25, strikeRate: 145.92,
            hundreds: 0, fifties: 9, fours: 168, sixes: 126,
          },
          bowling: {
            innings: 125, wickets: 114,
            economy: 8.34, average: 27.13,
            bestBowling: '4/16', fiveWickets: 0,
          },
          fielding: { catches: 64, stumpings: 0, runOuts: null },
        },
      },

      ipl: {
        batting: {
          matches: 162, innings: 150, notOuts: 44,
          runs: 2955, highestScore: '91',
          average: 27.88, strikeRate: 146.29,
          hundreds: 0, fifties: 10, fours: 228, sixes: 155,
        },
        bowling: {
          innings: 116, wickets: 82,
          economy: 9.36, average: 33.55,
          bestBowling: '5/36', fiveWickets: 1,
        },
        fielding: { catches: null, stumpings: 0, runOuts: null },
      },

      achievements: {
        internationalTitles: [
          '2024 ICC T20 World Cup Winner',
          '2025 ICC Champions Trophy Winner',
        ],
        specialRecords: [
          'Explosive batting all-rounder',
          'Key member of India’s 2024 T20 World Cup winning team',
          'Known for powerful hitting and fast bowling',
        ],
      },
    },
  },
    {
    id: 8,
    name: 'AB de Villiers',
    country: 'South Africa',
    role: 'Batter',
    jersey: 17,
    team: 'Royal Challengers Bengaluru',
    image: '/images/ab-de.jpeg',
    seasonStats: [
  { year: 2008, matches: 6, runs: 95, average: 19.00, strikeRate: 96.93, centuries: 0, fifties: 0, wickets: 0 },
  { year: 2009, matches: 15, runs: 465, average: 51.66, strikeRate: 130.98, centuries: 1, fifties: 3, wickets: 0 },
  { year: 2010, matches: 7, runs: 111, average: 15.85, strikeRate: 93.27, centuries: 0, fifties: 0, wickets: 0 },
  { year: 2011, matches: 16, runs: 312, average: 34.66, strikeRate: 128.39, centuries: 0, fifties: 2, wickets: 0 },
  { year: 2012, matches: 16, runs: 319, average: 39.87, strikeRate: 161.11, centuries: 0, fifties: 3, wickets: 0 },
  { year: 2013, matches: 14, runs: 360, average: 36.00, strikeRate: 164.38, centuries: 0, fifties: 2, wickets: 0 },
  { year: 2014, matches: 14, runs: 395, average: 35.90, strikeRate: 158.63, centuries: 0, fifties: 3, wickets: 0 },
  { year: 2015, matches: 16, runs: 513, average: 46.63, strikeRate: 175.08, centuries: 1, fifties: 2, wickets: 0 },
  { year: 2016, matches: 16, runs: 687, average: 52.84, strikeRate: 168.79, centuries: 1, fifties: 6, wickets: 0 },
  { year: 2017, matches: 9, runs: 216, average: 27.00, strikeRate: 132.51, centuries: 0, fifties: 1, wickets: 0 },
  { year: 2018, matches: 12, runs: 480, average: 53.33, strikeRate: 174.54, centuries: 0, fifties: 6, wickets: 0 },
  { year: 2019, matches: 13, runs: 442, average: 44.20, strikeRate: 154.00, centuries: 0, fifties: 5, wickets: 0 },
  { year: 2020, matches: 15, runs: 454, average: 45.40, strikeRate: 158.74, centuries: 0, fifties: 5, wickets: 0 },
  { year: 2021, matches: 15, runs: 313, average: 31.30, strikeRate: 148.34, centuries: 0, fifties: 2, wickets: 0 }
],
    stats: {
      international: {
        test: {
          batting: {
            matches: 114, innings: 191, notOuts: 18,
            runs: 8765, highestScore: '278',
            average: 50.66, strikeRate: 54.53,
            hundreds: 22, fifties: 46, fours: 1024, sixes: 64,
          },
          bowling: {
            innings: 5, wickets: 2,
            economy: 3.06, average: 52.00,
            bestBowling: '2/49',
          },
          fielding: { catches: null, stumpings: null, runOuts: null },
        },

        odi: {
          batting: {
            matches: 228, innings: 218, notOuts: 39,
            runs: 9577, highestScore: '176',
            average: 53.50, strikeRate: 101.10,
            hundreds: 25, fifties: 53, fours: 840, sixes: 204,
          },
          bowling: {
            innings: 9, wickets: 7,
            economy: 6.31, average: 28.86,
            bestBowling: '2/15',
          },
          fielding: { catches: null, stumpings: null, runOuts: null },
        },

        t20i: {
          batting: {
            matches: 78, innings: 75, notOuts: 11,
            runs: 1672, highestScore: '79',
            average: 26.13, strikeRate: 135.17,
            hundreds: 0, fifties: 10, fours: 140, sixes: 60,
          },
          bowling: {
            innings: 0, wickets: 0,
            economy: 0, average: 0,
            bestBowling: '-',
          },
          fielding: { catches: null, stumpings: null, runOuts: null },
        },
      },

      ipl: {
        batting: {
          matches: 184, innings: 170, notOuts: 40,
          runs: 5162, highestScore: '133',
          average: 39.71, strikeRate: 151.69,
          hundreds: 3, fifties: 40, fours: 413, sixes: 251,
        },
        bowling: {
          innings: 0, wickets: 0,
          economy: 0, average: 0,
          bestBowling: '-',
        },
        fielding: { catches: null, stumpings: null, runOuts: null },
      },

      achievements: {
        internationalTitles: [
          '2019 ICC Cricket World Cup Semi-finalist',
        ],
        specialRecords: [
          'One of the most versatile batters in cricket',
          'Known as Mr. 360',
          'Three IPL Centuries',
          'Fastest ODI 50, 100 and 150 at the time of setting those records',
        ],
      },
    },
  },

  {
    id: 9,
    name: 'Chris Gayle',
    country: 'West Indies',
    role: 'Batter',
    jersey: 333,
    team: 'West Indies',
    image: '/images/chris-gayle.jpeg',
    seasonStats: [
  { year: 2009, matches: 7, runs: 171, average: 28.50, strikeRate: 119.58, centuries: 0, fifties: 0, wickets: 1 },
  { year: 2010, matches: 9, runs: 292, average: 32.44, strikeRate: 158.69, centuries: 0, fifties: 2, wickets: 4 },
  { year: 2011, matches: 12, runs: 608, average: 67.55, strikeRate: 183.13, centuries: 2, fifties: 3, wickets: 8 },
  { year: 2012, matches: 15, runs: 733, average: 61.08, strikeRate: 160.74, centuries: 1, fifties: 7, wickets: 0 },
  { year: 2013, matches: 16, runs: 708, average: 59.00, strikeRate: 156.29, centuries: 1, fifties: 4, wickets: 3 },
  { year: 2014, matches: 9, runs: 196, average: 21.77, strikeRate: 106.52, centuries: 0, fifties: 0, wickets: 0 },
  { year: 2015, matches: 14, runs: 491, average: 40.91, strikeRate: 147.44, centuries: 1, fifties: 2, wickets: 0 },
  { year: 2016, matches: 10, runs: 227, average: 22.70, strikeRate: 151.33, centuries: 0, fifties: 2, wickets: 2 },
  { year: 2017, matches: 9, runs: 200, average: 22.22, strikeRate: 122.69, centuries: 0, fifties: 1, wickets: 0 },
  { year: 2018, matches: 11, runs: 368, average: 40.88, strikeRate: 146.03, centuries: 1, fifties: 3, wickets: 0 },
  { year: 2019, matches: 13, runs: 490, average: 40.83, strikeRate: 153.60, centuries: 0, fifties: 4, wickets: 0 },
  { year: 2020, matches: 7, runs: 288, average: 41.14, strikeRate: 137.14, centuries: 0, fifties: 3, wickets: 0 },
  { year: 2021, matches: 10, runs: 193, average: 21.44, strikeRate: 125.32, centuries: 0, fifties: 0, wickets: 0 }
],
    stats: {
      international: {
        test: {
          batting: {
            matches: 103, innings: 182, notOuts: 11,
            runs: 7215, highestScore: '333',
            average: 42.19, strikeRate: 60.28,
            hundreds: 15, fifties: 37, fours: 1046, sixes: 98,
          },
          bowling: {
            innings: 104, wickets: 73,
            economy: 2.63, average: 42.74,
            bestBowling: '5/34',
          },
          fielding: { catches: null, stumpings: null, runOuts: null },
        },

        odi: {
          batting: {
            matches: 301, innings: 294, notOuts: 17,
            runs: 10480, highestScore: '215',
            average: 37.83, strikeRate: 87.20,
            hundreds: 25, fifties: 54, fours: 1128, sixes: 331,
          },
          bowling: {
            innings: 199, wickets: 167,
            economy: 4.79, average: 35.49,
            bestBowling: '5/46',
          },
          fielding: { catches: null, stumpings: null, runOuts: null },
        },

        t20i: {
          batting: {
            matches: 79, innings: 75, notOuts: 7,
            runs: 1899, highestScore: '117',
            average: 27.93, strikeRate: 137.51,
            hundreds: 2, fifties: 14, fours: 158, sixes: 124,
          },
          bowling: {
            innings: 30, wickets: 20,
            economy: 6.93, average: 22.00,
            bestBowling: '2/15',
          },
          fielding: { catches: null, stumpings: null, runOuts: null },
        },
      },

      ipl: {
        batting: {
          matches: 142, innings: 141, notOuts: 16,
          runs: 4965, highestScore: '175',
          average: 39.72, strikeRate: 148.97,
          hundreds: 6, fifties: 31, fours: 405, sixes: 357,
        },
        bowling: {
          innings: 38, wickets: 18,
          economy: 7.90, average: 40.50,
          bestBowling: '3/21',
        },
        fielding: { catches: null, stumpings: null, runOuts: null },
      },

      achievements: {
        internationalTitles: [
          '2012 ICC T20 World Cup Winner',
          '2016 ICC T20 World Cup Winner',
        ],
        specialRecords: [
          'First player to score a T20I century',
          'Highest individual IPL score - 175*',
          'One of the most powerful T20 batters',
          'Known as Universe Boss',
        ],
      },
    },
  },

  {
    id: 10,
    name: 'Sachin Tendulkar',
    country: 'India',
    role: 'Batter',
    jersey: 10,
    team: 'Mumbai Indians',
    image: '/images/sachin-tendul.webp',
    seasonStats: [
  { year: 2008, matches: 7, runs: 188, average: 31.33, strikeRate: 106.21, centuries: 0, fifties: 1, wickets: 0 },
  { year: 2009, matches: 13, runs: 364, average: 33.09, strikeRate: 120.13, centuries: 0, fifties: 2, wickets: 0 },
  { year: 2010, matches: 15, runs: 618, average: 47.54, strikeRate: 132.62, centuries: 0, fifties: 5, wickets: 0 },
  { year: 2011, matches: 16, runs: 553, average: 42.54, strikeRate: 113.32, centuries: 1, fifties: 2, wickets: 0 },
  { year: 2012, matches: 13, runs: 324, average: 29.45, strikeRate: 114.49, centuries: 0, fifties: 2, wickets: 0 },
  { year: 2013, matches: 14, runs: 287, average: 22.08, strikeRate: 124.24, centuries: 0, fifties: 1, wickets: 0 }
],
    stats: {
      international: {
        test: {
          batting: {
            matches: 200, innings: 329, notOuts: 33,
            runs: 15921, highestScore: '248*',
            average: 53.79, strikeRate: 54.09,
            hundreds: 51, fifties: 68, fours: 2058, sixes: 69,
          },
          bowling: {
            innings: 145, wickets: 46,
            economy: 3.53, average: 54.17,
            bestBowling: '3/10',
          },
          fielding: { catches: null, stumpings: 0, runOuts: null },
        },

        odi: {
          batting: {
            matches: 463, innings: 452, notOuts: 41,
            runs: 18426, highestScore: '200*',
            average: 44.83, strikeRate: 86.24,
            hundreds: 49, fifties: 96, fours: 2016, sixes: 195,
          },
          bowling: {
            innings: 270, wickets: 154,
            economy: 5.10, average: 44.48,
            bestBowling: '5/32',
          },
          fielding: { catches: null, stumpings: 0, runOuts: null },
        },

        t20i: {
          batting: {
            matches: 1, innings: 1, notOuts: 0,
            runs: 10, highestScore: '10',
            average: 10.00, strikeRate: 83.34,
            hundreds: 0, fifties: 0, fours: 2, sixes: 0,
          },
          bowling: {
            innings: 1, wickets: 1,
            economy: 4.80, average: 12.00,
            bestBowling: '1/12',
          },
          fielding: { catches: null, stumpings: 0, runOuts: null },
        },
      },

      ipl: {
        batting: {
          matches: 78, innings: 78, notOuts: 11,
          runs: 2334, highestScore: '100',
          average: 34.84, strikeRate: 119.82,
          hundreds: 1, fifties: 13, fours: 295, sixes: 29,
        },
        bowling: {
          innings: 4, wickets: 0,
          economy: 9.67, average: 0,
          bestBowling: '0/7',
        },
        fielding: { catches: null, stumpings: null, runOuts: null },
      },

      achievements: {
        internationalTitles: [
          '2011 ICC Cricket World Cup Winner',
        ],
        specialRecords: [
          '100 International Centuries',
          'First player to score an ODI Double Century',
          'Highest run scorer in Test cricket',
          '2011 World Cup Winner',
          'Known as the Master Blaster',
        ],
      },
    },
  },
]

export default players