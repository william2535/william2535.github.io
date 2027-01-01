import {validReceipt} from './xp-relay-engine.mjs?findr_release=relay-classic-focus';
import {validLocker} from './xp-locker.mjs?findr_release=relay-works';
import {paperScore} from './fess-paper-engine.mjs';
import {lessonSummary,creditedTrainingTaskIds,getQuizRounds} from './training-engine.mjs?findr_release=course-task-xp';
// Original FINDR Training artwork. This ladder is separate from Hub video XP.
const names = ["Menu Tourist", "Keypad Rookie", "Menu Mapper", "Log Lurker", "Zone Sleuth", "Loop Wrangler", "Test Mode Ranger", "Reset Runner", "Callout Cadet", "Keypad Ninja", "Fault Ferret", "Event Hunter", "Signal Scout", "Commission Commander", "Panel Oracle"];
const milestones = [0, 1, 3, 5, 8, 12, 17, 23, 30, 38, 48, 59, 71, 85];
const icons = ["data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%2064%2064%22%3E%3Cg%20fill%3D%22%23bfcabb%22%20stroke-linecap%3D%22round%22%20stroke-linejoin%3D%22round%22%3E%3Cpath%20d%3D%22M7%2019%2018%208h28l11%2011v25L43%2058H21L7%2044Z%22%20fill%3D%22%230b0a06%22%20stroke%3D%22%23bfcabb%22%20stroke-width%3D%222%22%2F%3E%3Cpath%20d%3D%22M13%2015h11l8%204%208-4h11v28H40l-8%204-8-4H13Z%22%2F%3E%3Cpath%20d%3D%22M32%2020v18M18%2023h8m-8%206h8m12-6h8m-8%206h8%22%20stroke%3D%22%230b0a06%22%20stroke-width%3D%222.4%22%20fill%3D%22none%22%2F%3E%3Cpath%20d%3D%22m26%2040%207%209%201-5%205-1z%22%20stroke%3D%22%23bfcabb%22%20stroke-width%3D%222%22%20fill%3D%22%230b0a06%22%2F%3E%3Crect%20x%3D%2229.5%22%20y%3D%2252%22%20width%3D%223.3%22%20height%3D%222.6%22%20rx%3D%22.8%22%2F%3E%3C%2Fg%3E%3C%2Fsvg%3E", "data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%2064%2064%22%3E%3Cg%20fill%3D%22%23c6dfbc%22%20stroke-linecap%3D%22round%22%20stroke-linejoin%3D%22round%22%3E%3Cpath%20d%3D%22M8%2018%2018%208h28l10%2010v26L43%2057H21L8%2044Z%22%20fill%3D%22%230b0a06%22%20stroke%3D%22%23c6dfbc%22%20stroke-width%3D%222.15%22%2F%3E%3Crect%20x%3D%2220%22%20y%3D%2213%22%20width%3D%2224%22%20height%3D%2234%22%20rx%3D%224%22%2F%3E%3Cpath%20d%3D%22M25%2020h14m-14%208h3m4%200h3m4%200h1m-15%207h3m4%200h3m4%200h1m-15%207h14%22%20fill%3D%22none%22%20stroke%3D%22%230b0a06%22%20stroke-width%3D%223%22%2F%3E%3C%2Fg%3E%3C%2Fsvg%3E", "data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%2064%2064%22%3E%3Cg%20fill%3D%22%238fe5ce%22%20stroke-linecap%3D%22round%22%20stroke-linejoin%3D%22round%22%3E%3Cpath%20d%3D%22M8%2018%2018%208h28l10%2010v26L43%2057H21L8%2044Z%22%20fill%3D%22%230b0a06%22%20stroke%3D%22%238fe5ce%22%20stroke-width%3D%222.15%22%2F%3E%3Cpath%20d%3D%22m13%2018%2013-5%2012%205%2013-5v29l-13%205-12-5-13%205z%22%20fill%3D%22none%22%20stroke%3D%22%238fe5ce%22%20stroke-width%3D%223%22%2F%3E%3Cpath%20d%3D%22M26%2014v26m12-21v26m-19-10%2010-9%209%206%207-10%22%20fill%3D%22none%22%20stroke%3D%22%238fe5ce%22%20stroke-width%3D%222.5%22%2F%3E%3C%2Fg%3E%3C%2Fsvg%3E", "data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%2064%2064%22%3E%3Cg%20fill%3D%22%2387e5bf%22%20stroke-linecap%3D%22round%22%20stroke-linejoin%3D%22round%22%3E%3Cpath%20d%3D%22M7%2019%2018%208h28l11%2011v25L43%2058H21L7%2044Z%22%20fill%3D%22%230b0a06%22%20stroke%3D%22%2387e5bf%22%20stroke-width%3D%222%22%2F%3E%3Crect%20x%3D%2215%22%20y%3D%2213%22%20width%3D%2229%22%20height%3D%2235%22%20rx%3D%223%22%2F%3E%3Cpath%20d%3D%22M20%2020h17m-17%207h15m-15%207h9%22%20stroke%3D%22%230b0a06%22%20stroke-width%3D%222.4%22%20fill%3D%22none%22%2F%3E%3Ccircle%20cx%3D%2242%22%20cy%3D%2238%22%20r%3D%2210%22%20fill%3D%22%230b0a06%22%20stroke%3D%22%2387e5bf%22%20stroke-width%3D%222.6%22%2F%3E%3Cpath%20d%3D%22M42%2033v5l4%202%22%20fill%3D%22none%22%20stroke%3D%22%2387e5bf%22%20stroke-width%3D%222.4%22%2F%3E%3Crect%20x%3D%2227.0%22%20y%3D%2252%22%20width%3D%223.3%22%20height%3D%222.6%22%20rx%3D%22.8%22%2F%3E%3Crect%20x%3D%2232.0%22%20y%3D%2252%22%20width%3D%223.3%22%20height%3D%222.6%22%20rx%3D%22.8%22%2F%3E%3C%2Fg%3E%3C%2Fsvg%3E", "data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%2064%2064%22%3E%3Cg%20fill%3D%22%2393e2e9%22%20stroke-linecap%3D%22round%22%20stroke-linejoin%3D%22round%22%3E%3Cpath%20d%3D%22M8%2018%2018%208h28l10%2010v26L43%2057H21L8%2044Z%22%20fill%3D%22%230b0a06%22%20stroke%3D%22%2393e2e9%22%20stroke-width%3D%222.15%22%2F%3E%3Cpath%20d%3D%22M14%2015h17v15H14zm20%200h16v15H34zM14%2033h17v14H14z%22%20fill%3D%22none%22%20stroke%3D%22%2393e2e9%22%20stroke-width%3D%222.7%22%2F%3E%3Cpath%20d%3D%22M35%2034h15v13H35z%22%2F%3E%3Cpath%20d%3D%22m39%2040%203%203%205-6%22%20fill%3D%22none%22%20stroke%3D%22%230b0a06%22%20stroke-width%3D%222.3%22%2F%3E%3C%2Fg%3E%3C%2Fsvg%3E", "data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%2064%2064%22%3E%3Cg%20fill%3D%22%238adbff%22%20stroke-linecap%3D%22round%22%20stroke-linejoin%3D%22round%22%3E%3Cpath%20d%3D%22M7%2019%2018%208h28l11%2011v25L43%2058H21L7%2044Z%22%20fill%3D%22%230b0a06%22%20stroke%3D%22%238adbff%22%20stroke-width%3D%222%22%2F%3E%3Cpath%20d%3D%22M20%2032v-7a12%2012%200%200%201%2024%200v8a12%2012%200%200%201-24%200%22%20fill%3D%22none%22%20stroke%3D%22%238adbff%22%20stroke-width%3D%224.5%22%2F%3E%3Crect%20x%3D%2216%22%20y%3D%2228%22%20width%3D%228%22%20height%3D%2210%22%20rx%3D%222%22%2F%3E%3Crect%20x%3D%2240%22%20y%3D%2225%22%20width%3D%228%22%20height%3D%2210%22%20rx%3D%222%22%2F%3E%3Cpath%20d%3D%22m30%2017%204-4-4-4m4%2033-4%204%204%204%22%20fill%3D%22none%22%20stroke%3D%22%238adbff%22%20stroke-width%3D%222.7%22%2F%3E%3Crect%20x%3D%2224.5%22%20y%3D%2252%22%20width%3D%223.3%22%20height%3D%222.6%22%20rx%3D%22.8%22%2F%3E%3Crect%20x%3D%2229.5%22%20y%3D%2252%22%20width%3D%223.3%22%20height%3D%222.6%22%20rx%3D%22.8%22%2F%3E%3Crect%20x%3D%2234.5%22%20y%3D%2252%22%20width%3D%223.3%22%20height%3D%222.6%22%20rx%3D%22.8%22%2F%3E%3C%2Fg%3E%3C%2Fsvg%3E", "data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%2064%2064%22%3E%3Cg%20fill%3D%22%23b3c4ff%22%20stroke-linecap%3D%22round%22%20stroke-linejoin%3D%22round%22%3E%3Cpath%20d%3D%22M8%2018%2018%208h28l10%2010v26L43%2057H21L8%2044Z%22%20fill%3D%22%230b0a06%22%20stroke%3D%22%23b3c4ff%22%20stroke-width%3D%222.15%22%2F%3E%3Cpath%20d%3D%22M20%2034h24l-5-8v-3a7%207%200%200%200-14%200v3z%22%20fill%3D%22none%22%20stroke%3D%22%23b3c4ff%22%20stroke-width%3D%223%22%2F%3E%3Cpath%20d%3D%22M29%2039h6m-18-9%204-9m26%209-4-9%22%20fill%3D%22none%22%20stroke%3D%22%23b3c4ff%22%20stroke-width%3D%222.8%22%2F%3E%3Cpath%20d%3D%22M20%2044h24%22%20stroke%3D%22%23b3c4ff%22%20stroke-width%3D%223.5%22%2F%3E%3C%2Fg%3E%3C%2Fsvg%3E", "data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%2064%2064%22%3E%3Cg%20fill%3D%22%23ceb6ff%22%20stroke-linecap%3D%22round%22%20stroke-linejoin%3D%22round%22%3E%3Cpath%20d%3D%22M8%2018%2018%208h28l10%2010v26L43%2057H21L8%2044Z%22%20fill%3D%22%230b0a06%22%20stroke%3D%22%23ceb6ff%22%20stroke-width%3D%222.15%22%2F%3E%3Cpath%20d%3D%22M19%2026a15%2015%200%201%201-1%2010m-1-17%201%209%209-2%22%20fill%3D%22none%22%20stroke%3D%22%23ceb6ff%22%20stroke-width%3D%224%22%2F%3E%3Cpath%20d%3D%22M32%2024v8l6%204%22%20fill%3D%22none%22%20stroke%3D%22%23ceb6ff%22%20stroke-width%3D%223%22%2F%3E%3C%2Fg%3E%3C%2Fsvg%3E", "data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%2064%2064%22%3E%3Cg%20fill%3D%22%23edb6e3%22%20stroke-linecap%3D%22round%22%20stroke-linejoin%3D%22round%22%3E%3Cpath%20d%3D%22M8%2018%2018%208h28l10%2010v26L43%2057H21L8%2044Z%22%20fill%3D%22%230b0a06%22%20stroke%3D%22%23edb6e3%22%20stroke-width%3D%222.15%22%2F%3E%3Cpath%20d%3D%22M21%2013h22v34H21z%22%2F%3E%3Cpath%20d%3D%22M26%2020h12v15H26z%22%20fill%3D%22%230b0a06%22%2F%3E%3Cpath%20d%3D%22m28%2028%203%203%205-6m-7%2015h6%22%20fill%3D%22none%22%20stroke%3D%22%23edb6e3%22%20stroke-width%3D%222.5%22%2F%3E%3Cpath%20d%3D%22M13%2020v10m38-10v10%22%20stroke%3D%22%23edb6e3%22%20stroke-width%3D%223%22%2F%3E%3C%2Fg%3E%3C%2Fsvg%3E", "data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%2064%2064%22%3E%3Cg%20fill%3D%22%23c9b8ff%22%20stroke-linecap%3D%22round%22%20stroke-linejoin%3D%22round%22%3E%3Cpath%20d%3D%22M7%2019%2018%208h28l11%2011v25L43%2058H21L7%2044Z%22%20fill%3D%22%230b0a06%22%20stroke%3D%22%23c9b8ff%22%20stroke-width%3D%222%22%2F%3E%3Crect%20x%3D%2217%22%20y%3D%2212%22%20width%3D%2230%22%20height%3D%2236%22%20rx%3D%224%22%2F%3E%3Crect%20x%3D%2221%22%20y%3D%2216%22%20width%3D%2222%22%20height%3D%228%22%20rx%3D%221%22%20fill%3D%22%230b0a06%22%2F%3E%3Cpath%20d%3D%22M23%2029h3m4%200h3m4%200h3m-17%206h3m4%200h3m4%200h3m-17%206h3m4%200h3m4%200h3%22%20stroke%3D%22%230b0a06%22%20stroke-width%3D%223.1%22%2F%3E%3Crect%20x%3D%2222.0%22%20y%3D%2252%22%20width%3D%223.3%22%20height%3D%222.6%22%20rx%3D%22.8%22%2F%3E%3Crect%20x%3D%2227.0%22%20y%3D%2252%22%20width%3D%223.3%22%20height%3D%222.6%22%20rx%3D%22.8%22%2F%3E%3Crect%20x%3D%2232.0%22%20y%3D%2252%22%20width%3D%223.3%22%20height%3D%222.6%22%20rx%3D%22.8%22%2F%3E%3Crect%20x%3D%2237.0%22%20y%3D%2252%22%20width%3D%223.3%22%20height%3D%222.6%22%20rx%3D%22.8%22%2F%3E%3C%2Fg%3E%3C%2Fsvg%3E", "data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%2064%2064%22%3E%3Cg%20fill%3D%22%23ffab73%22%20stroke-linecap%3D%22round%22%20stroke-linejoin%3D%22round%22%3E%3Cpath%20d%3D%22M7%2019%2018%208h28l11%2011v25L43%2058H21L7%2044Z%22%20fill%3D%22%230b0a06%22%20stroke%3D%22%23ffab73%22%20stroke-width%3D%222%22%2F%3E%3Ccircle%20cx%3D%2228%22%20cy%3D%2227%22%20r%3D%2212%22%20fill%3D%22none%22%20stroke%3D%22%23ffab73%22%20stroke-width%3D%224%22%2F%3E%3Cpath%20d%3D%22m36%2036%2011%2011%22%20fill%3D%22none%22%20stroke%3D%22%23ffab73%22%20stroke-width%3D%226%22%2F%3E%3Cpath%20d%3D%22m29%2018-6%2010h5l-1%207%207-11h-5z%22%2F%3E%3Crect%20x%3D%2219.5%22%20y%3D%2252%22%20width%3D%223.3%22%20height%3D%222.6%22%20rx%3D%22.8%22%2F%3E%3Crect%20x%3D%2224.5%22%20y%3D%2252%22%20width%3D%223.3%22%20height%3D%222.6%22%20rx%3D%22.8%22%2F%3E%3Crect%20x%3D%2229.5%22%20y%3D%2252%22%20width%3D%223.3%22%20height%3D%222.6%22%20rx%3D%22.8%22%2F%3E%3Crect%20x%3D%2234.5%22%20y%3D%2252%22%20width%3D%223.3%22%20height%3D%222.6%22%20rx%3D%22.8%22%2F%3E%3Crect%20x%3D%2239.5%22%20y%3D%2252%22%20width%3D%223.3%22%20height%3D%222.6%22%20rx%3D%22.8%22%2F%3E%3C%2Fg%3E%3C%2Fsvg%3E", "data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%2064%2064%22%3E%3Cg%20fill%3D%22%23ffc59c%22%20stroke-linecap%3D%22round%22%20stroke-linejoin%3D%22round%22%3E%3Cpath%20d%3D%22M8%2018%2018%208h28l10%2010v26L43%2057H21L8%2044Z%22%20fill%3D%22%230b0a06%22%20stroke%3D%22%23ffc59c%22%20stroke-width%3D%222.75%22%2F%3E%3Cpath%20d%3D%22M15%2028h9l4-9%206%2019%204-10h12m-35%2015h35%22%20fill%3D%22none%22%20stroke%3D%22%23ffc59c%22%20stroke-width%3D%223.5%22%2F%3E%3Ccircle%20cx%3D%2250%22%20cy%3D%2228%22%20r%3D%223%22%2F%3E%3C%2Fg%3E%3C%2Fsvg%3E", "data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%2064%2064%22%3E%3Cg%20fill%3D%22%23ffcd8a%22%20stroke-linecap%3D%22round%22%20stroke-linejoin%3D%22round%22%3E%3Cpath%20d%3D%22M8%2018%2018%208h28l10%2010v26L43%2057H21L8%2044Z%22%20fill%3D%22%230b0a06%22%20stroke%3D%22%23ffcd8a%22%20stroke-width%3D%222.75%22%2F%3E%3Cpath%20d%3D%22M17%2042h6v6h-6zm9-8h6v14h-6zm9-8h6v22h-6zm9-9h6v31h-6z%22%2F%3E%3Cpath%20d%3D%22M16%2031q3-7%2010-10m-11%203q2-8%2012-12%22%20fill%3D%22none%22%20stroke%3D%22%23ffcd8a%22%20stroke-width%3D%222.4%22%2F%3E%3C%2Fg%3E%3C%2Fsvg%3E", "data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%2064%2064%22%3E%3Cg%20fill%3D%22%23ffe39b%22%20stroke-linecap%3D%22round%22%20stroke-linejoin%3D%22round%22%3E%3Cpath%20d%3D%22M8%2018%2018%208h28l10%2010v26L43%2057H21L8%2044Z%22%20fill%3D%22%230b0a06%22%20stroke%3D%22%23ffe39b%22%20stroke-width%3D%222.75%22%2F%3E%3Cpath%20d%3D%22M15%2018h34v27H15z%22%20fill%3D%22none%22%20stroke%3D%22%23ffe39b%22%20stroke-width%3D%223%22%2F%3E%3Cpath%20d%3D%22M21%2024h21m-21%207h21m-21%207h11%22%20stroke%3D%22%23ffe39b%22%20stroke-width%3D%222.6%22%2F%3E%3Cpath%20d%3D%22m35%2039%205%204%208-12%22%20fill%3D%22none%22%20stroke%3D%22%23ffe39b%22%20stroke-width%3D%223.5%22%2F%3E%3C%2Fg%3E%3C%2Fsvg%3E", "data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%2064%2064%22%3E%3Cg%20fill%3D%22%23ffde68%22%20stroke-linecap%3D%22round%22%20stroke-linejoin%3D%22round%22%3E%3Cpath%20d%3D%22M7%2019%2018%208h28l11%2011v25L43%2058H21L7%2044Z%22%20fill%3D%22%230b0a06%22%20stroke%3D%22%23ffde68%22%20stroke-width%3D%223%22%2F%3E%3Cpath%20d%3D%22m20%2020-3-9%209%203%206-7%206%207%209-3-3%209Z%22%2F%3E%3Crect%20x%3D%2213%22%20y%3D%2223%22%20width%3D%2238%22%20height%3D%2223%22%20rx%3D%224%22%2F%3E%3Crect%20x%3D%2217%22%20y%3D%2227%22%20width%3D%2223%22%20height%3D%2215%22%20rx%3D%222%22%20fill%3D%22%230b0a06%22%2F%3E%3Cpath%20d%3D%22m22%2034%204%204%208-8%22%20fill%3D%22none%22%20stroke%3D%22%23ffde68%22%20stroke-width%3D%222.7%22%2F%3E%3Cpath%20d%3D%22M44%2029h3m-3%205h3m-3%205h3%22%20stroke%3D%22%230b0a06%22%20stroke-width%3D%222%22%2F%3E%3Crect%20x%3D%2217.0%22%20y%3D%2252%22%20width%3D%223.3%22%20height%3D%222.6%22%20rx%3D%22.8%22%2F%3E%3Crect%20x%3D%2222.0%22%20y%3D%2252%22%20width%3D%223.3%22%20height%3D%222.6%22%20rx%3D%22.8%22%2F%3E%3Crect%20x%3D%2227.0%22%20y%3D%2252%22%20width%3D%223.3%22%20height%3D%222.6%22%20rx%3D%22.8%22%2F%3E%3Crect%20x%3D%2232.0%22%20y%3D%2252%22%20width%3D%223.3%22%20height%3D%222.6%22%20rx%3D%22.8%22%2F%3E%3Crect%20x%3D%2237.0%22%20y%3D%2252%22%20width%3D%223.3%22%20height%3D%222.6%22%20rx%3D%22.8%22%2F%3E%3Crect%20x%3D%2242.0%22%20y%3D%2252%22%20width%3D%223.3%22%20height%3D%222.6%22%20rx%3D%22.8%22%2F%3E%3C%2Fg%3E%3C%2Fsvg%3E"];
export const LESSON_XP = 50;
export const fieldRankTitle=index=>names[index];
const xp = n => n.toLocaleString('en-GB')+' XP';
const included = c => !c.authorSupplied && !c.libraryPackId;
const lessons = c => [...c.lessons,c.finalCheck].filter(l => l?.tasks.some(task=>task.required!==false));
// A completed first-shot quiz can count for Prestige without paying XP.
const completeQuiz = r => r.kind==='quiz'&&r.status==='completed'&&!r.parentRunId&&r.questions?.length&&r.questions.every(q=>r.answers?.[q.id]?.completed);
export const perfectQuiz = r => !!completeQuiz(r)&&r.questions.every(q=>r.answers[q.id].attempts[0]?.correct===true);
export function quizCompletionIds(state,bank){
 const allowed=new Set((bank?.quizzes??[]).map(q=>q.id));
 return [...new Set([...(Array.isArray(state?.rankQuizDone)?state.rankQuizDone:[]),...quizRankIds(state,bank),...(state?.runs??[]).filter(completeQuiz).map(r=>r.mockId)].filter(id=>allowed.has(id)))];
}
export function quizRankIds(state,bank) {
  const allowed=new Set([...(bank?.quizzes||[]),...(bank?.callouts||[])].map(q=>q.id));
  const ledger=Array.isArray(state?.rankQuizCredits)?state.rankQuizCredits:[];
  const runs=Array.isArray(state?.runs)?state.runs:[];
  return [...new Set([...ledger,...runs.filter(r=>completeQuiz(r)&&(!r.firstShot||perfectQuiz(r))).map(r=>r.mockId)].filter(id=>allowed.has(id)))];
}
export const FULL_PAPER_XP=100;
const kinds={quiz:['quizzes',50,50],mock:['mocks',100,0],paper:['papers',100,150]};
const minRoll=base=>Math.ceil(base*67/100);
const maxRoll=base=>Math.floor(base*133/100);
const withFire=value=>Math.round(value*110/100);
const alpha=new Intl.Collator('en-GB',{sensitivity:'base',numeric:true});
export const validOffer=(amount,base)=>Number.isSafeInteger(amount)&&amount>=minRoll(base)&&amount<=Math.ceil(maxRoll(base)*110/100);
export function rotateOffers(scope){
 const storageKey='findr:xp-offers:'+scope;
 let previous={};
 try{previous=JSON.parse(globalThis.sessionStorage?.getItem(storageKey)||'{}')||{};}catch{}
 const next=new Map(),used=new Map();
 return {next,hot:new Set(),raw(key,base){
  if(next.has(key))return next.get(key);
  const values=used.get(base)??new Set();used.set(base,values);
  const all=Array.from({length:maxRoll(base)-minRoll(base)+1},(_,i)=>minRoll(base)+i);
  const fresh=all.filter(x=>x!==previous[key]&&!values.has(x));
  const choices=fresh.length?fresh:all.filter(x=>x!==previous[key]);
  const amount=choices[Math.floor(Math.random()*choices.length)]??base;
  values.add(amount);next.set(key,amount);
  try{globalThis.sessionStorage?.setItem(storageKey,JSON.stringify({...previous,...Object.fromEntries(next)}));}catch{}
  return amount;
 },offer(key,base){
  const raw=this.raw(key,base);
  return this.hot.has(key)?withFire(raw):raw;
 },plan(rows){
  this.hot.clear();
  const slots=Math.max(0,3-rows.filter(r=>r.locked&&r.hot).length);
  const eligible=rows.filter(r=>!r.locked&&!r.earned&&r.base>0).map(r=>{
   const roll=Math.max(r.rawMin??0,Math.min(r.rawMax??Infinity,this.raw(r.key,r.base)));
   next.set(r.key,roll);
   return {...r,roll};
  });
  eligible.sort((a,b)=>b.roll-a.roll||alpha.compare(a.title,b.title)||alpha.compare(a.key,b.key));
  for(const row of eligible.slice(0,slots))this.hot.add(row.key);
 }};
}
export function quickMockRankIds(state,bank){
 const allowed=new Set((bank?.mocks||[]).map(q=>q.id));
 return [...new Set([...(Array.isArray(state?.rankMockCredits)?state.rankMockCredits:[]),...(state?.runs??[]).filter(r=>r.kind==='mock'&&!r.parentRunId&&r.status==='completed'&&validOffer(r.rankOffer,100)).map(r=>r.mockId)].filter(id=>allowed.has(id)))];
}
export function rankBucketIds(state,bank,kind){
 return kind==='paper'?paperRankIds(state,bank):kind==='quiz'?quizRankIds(state,bank):quickMockRankIds(state,bank);
}
export function savedRevisionXP(state,kind,id){
 const [,base,legacy]=kinds[kind],value=state?.rankAwards?.[kind]?.[id];
 return validOffer(value,base)||value===legacy?value:legacy;
}
export function captureRevisionAwards(previous,next,bank){
 const awards={};
 for(const [kind,[,base,legacy]] of Object.entries(kinds)){
  const old=new Set(rankBucketIds(previous,bank,kind)),ids=rankBucketIds(next,bank,kind);
  const runs=new Map();
  for(const r of next.runs??[]){
   const id=kind==='paper'?r.paperId:r.mockId;
   if(r.kind!==kind||r.parentRunId||r.status!=='completed'||kind==='quiz'&&r.firstShot&&!perfectQuiz(r)||kind==='mock'&&!validOffer(r.rankOffer,base)||kind==='paper'&&!paperRankPass(r)||runs.has(id))continue;
   runs.set(id,r.rankOffer);
  }
  awards[kind]=Object.fromEntries(ids.map(id=>[id,old.has(id)?savedRevisionXP(previous,kind,id):validOffer(runs.get(id),base)?runs.get(id):legacy]));
 }
 return awards;
}
export const FULL_PAPER_PASS=42;
export function paperRankPass(run){
 return run?.kind==='paper'&&run.status==='completed'&&paperScore(run).correct>=FULL_PAPER_PASS;
}
export function paperRankIds(state,bank){
 const allowed=new Set((bank?.papers||[]).map(p=>p.id));
 const saved=Array.isArray(state?.rankPaperCredits)?state.rankPaperCredits:[];
 const completed=(Array.isArray(state?.runs)?state.runs:[]).filter(r=>allowed.has(r.paperId)&&paperRankPass(r)).map(r=>r.paperId);
 return [...new Set([...saved,...completed].filter(id=>allowed.has(id)))];
}
const virginCycle=Object.freeze({prestige:0,season:'',arcadeSeq:0,arcadeDelta:0});
export const ARCADE_CLAIM_SPINS=12;
export const ARCADE_CLAIM_XP=24;
export const arcadeClaimReward=rank=>ARCADE_CLAIM_XP+2*Math.max(0,Math.min(14,Math.trunc(rank)||0));
export function arcadeBombBp(spins,rank,cleared,anchor){
 if(!Number.isInteger(spins)||!Number.isInteger(anchor)||cleared!==anchor||spins<12)return 0;
 const rate=Math.min(60,20+5*Math.floor((spins-12)/4));
 return Math.max(1,Math.round(rate*(1-.035*Math.max(0,Math.min(14,Math.trunc(rank)||0)))));
}
export function arcadeClaimProgress(value){
 const spins=Number.isInteger(value)&&value>=0&&value<=ARCADE_CLAIM_SPINS?value:0;
 return {spins,xp:spins+Math.max(0,spins-4)+Math.max(0,spins-8),ready:spins===ARCADE_CLAIM_SPINS};
}
export function validRankCycle(m){
 return !!m&&(m.relay===undefined||validReceipt(m.relay))&&validLocker(m.locker)&&Number.isSafeInteger(m.prestige)&&m.prestige>=0&&m.prestige<=3999&&
 typeof m.season==='string'&&(m.prestige===0?m.season==='':/^[a-z0-9-]{8,80}$/i.test(m.season))&&
 Number.isSafeInteger(m.arcadeSeq)&&m.arcadeSeq>=0&&m.arcadeSeq<=10000000&&
 Number.isSafeInteger(m.arcadeDelta)&&m.arcadeDelta>=-m.arcadeSeq*25000&&m.arcadeDelta<=Math.min(100000000000,m.arcadeSeq*2525000)&&
 (m.detectorMisses===undefined||Number.isInteger(m.detectorMisses)&&m.detectorMisses>=0&&m.detectorMisses<=99)&&
 (m.freeSpins===undefined||Number.isInteger(m.freeSpins)&&m.freeSpins>=0&&m.freeSpins<=10)&&
 (m.arcadeDrySpins===undefined||Number.isInteger(m.arcadeDrySpins)&&m.arcadeDrySpins>=0&&m.arcadeDrySpins<=48)&&
 (m.arcadeLessonAnchor===undefined||Number.isSafeInteger(m.arcadeLessonAnchor)&&m.arcadeLessonAnchor>=0)&&
 (m.arcadeClaimSpins===undefined||Number.isInteger(m.arcadeClaimSpins)&&m.arcadeClaimSpins>=0&&m.arcadeClaimSpins<=ARCADE_CLAIM_SPINS)&&
 (m.boost===undefined||Number.isInteger(m.boost)&&m.boost>=0&&m.boost<=5)&&
 (m.boost5===undefined||Number.isInteger(m.boost5)&&m.boost5>=0&&m.boost5<=3)&&
 ['surprisePaid','surpriseChallengePaid'].every(k=>m[k]===undefined||typeof m[k]==='string'&&/^[a-f0-9-]{36}$/.test(m[k]))&&
 (m.arcadeWinStreak===undefined||Number.isInteger(m.arcadeWinStreak)&&m.arcadeWinStreak>=0&&m.arcadeWinStreak<=5)&&
 (m.logoOddsCount===undefined||Number.isInteger(m.logoOddsCount)&&m.logoOddsCount>=0&&m.logoOddsCount<=69)&&
 (m.collectorXP===undefined||Number.isSafeInteger(m.collectorXP)&&m.collectorXP>=0&&m.collectorXP<=1000000000)&&
 (m.collectorCount===undefined||Number.isSafeInteger(m.collectorCount)&&m.collectorCount>=0&&m.collectorCount<=2000000)&&
 (m.restoreEpoch===undefined||typeof m.restoreEpoch==='string'&&/^[a-z0-9-]{8,80}$/i.test(m.restoreEpoch))&&
 (m.levelCurve===undefined||Number.isInteger(m.levelCurve)&&m.levelCurve>=0&&m.levelCurve<15)&&
 (m.longCurveAnchor===undefined||Number.isInteger(m.longCurveAnchor)&&m.longCurveAnchor>=0&&m.longCurveAnchor<15)&&
 (m.walletLevel===undefined||Number.isInteger(m.walletLevel)&&m.walletLevel>=1&&m.walletLevel<=15)&&
 (m.rank===undefined||Number.isInteger(m.rank)&&m.rank>=0&&m.rank<names.length)&&
 ['walletBase','levelBase','arcadeEarned','replayXP','bonusProgress'].every(k=>m[k]===undefined||Number.isSafeInteger(m[k])&&Math.abs(m[k])<=100000000000)&&
 (m.replayDays===undefined||m.replayDays&&typeof m.replayDays==='object'&&!Array.isArray(m.replayDays)&&Object.entries(m.replayDays).length<=300&&Object.entries(m.replayDays).every(([k,day])=>/^(quiz|mock|paper):[a-z0-9._:-]{1,159}$/i.test(k)&&/^\d{4}-\d{2}-\d{2}$/.test(day)))&&
 (m.walk?.level===undefined||Number.isInteger(m.walk.level)&&m.walk.level>=1&&m.walk.level<=15)&&
 (m.badges===undefined||Array.isArray(m.badges)&&m.badges.length<=500&&new Set(m.badges.map(b=>b?.id)).size===m.badges.length&&m.badges.every(b=>typeof b?.id==='string'&&/^[a-z0-9][a-z0-9._:-]{0,159}$/i.test(b.id)&&Number.isSafeInteger(b.at)&&b.at>=0&&b.at<=8640000000000000))&&
 (m.walk===undefined||m.walk?.unlocked===true&&typeof m.walk.claimed==='boolean'&&Number.isSafeInteger(m.walk.deadline)&&m.walk.deadline>=0&&m.walk.deadline<=8640000000000000&&(m.walk.scenario===undefined||typeof m.walk.scenario==='string'&&/^[a-z0-9-]{1,40}$/.test(m.walk.scenario)));
}
export function rankCycle(practice){
 const value=practice?.rankMeta;
 if(value===undefined)return virginCycle;
 if(!validRankCycle(value))throw Error('FINDR couldn’t read the saved rank. Your data was left unchanged. Update FINDR and try again.');
 return value;
}
export function romanPrestige(n){
 let out='';
 for(const [value,glyph] of [[1000,'M'],[900,'CM'],[500,'D'],[400,'CD'],[100,'C'],[90,'XC'],[50,'L'],[40,'XL'],[10,'X'],[9,'IX'],[5,'V'],[4,'IV'],[1,'I']]){
  while(n>=value){n-=value;out+=glyph;}
 }
 return out;
}
export const MAX_FIELD_LEVEL=15;
export const MAX_ACCEPTED_RANK=names.length;
function pinLevelCurve(meta,before){
 return {...meta,levelCurve:meta.levelCurve??before.levelCurve,longCurveAnchor:meta.longCurveAnchor??before.longCurveAnchor};
}
export function rankAfter(progress,courses,credits,meta,before){
 return fieldRank(progress,courses,{...credits,rankMeta:pinLevelCurve(meta,before)});
}
export function settleLevelWallet(meta,before,after){
 return {...pinLevelCurve(meta,before),walletLevel:after.level};
}
export function restartRankMeta(progress,courses,credits,restoreEpoch){
 const meta=credits.rankMeta??virginCycle;
 const {prestige,season,badges,replayXP,replayDays,surprisePaid,surpriseChallengePaid,locker}=meta;
 const retained=Object.fromEntries(Object.entries({badges,replayXP,replayDays,surprisePaid,surpriseChallengePaid,locker}).filter(([,v])=>v!==undefined));
 const clean={...retained,prestige,season,restoreEpoch,rank:0,arcadeSeq:0,arcadeEarned:0,arcadeDelta:0,walletLevel:1,levelCurve:0,longCurveAnchor:0};
 const zero=fieldRank(progress,courses,{...credits,rankMeta:clean});
 return {...clean,walletBase:zero.walletGross,levelBase:zero.levelGross};
}
export function bonusLevelAward(field){
 const remaining=Math.max(0,(field.marks[field.index+1]??field.levelXP)-field.levelXP);
 return Math.min(remaining,Math.floor(10000/(1+(field.level-1)*.55+field.rank*.65)**2));
}
export const prestigeXpTarget=(prestige=0)=>(Math.max(0,prestige)+1)*50000;
export function isPrestigeReady(credits){
 return !!credits?.requirements&&credits.requirements.every(x=>x.total>0&&x.done>=x.total);
}
export function legacyArcadeEarned(meta){
 return meta?.arcadeEarned??Math.max(0,(meta?.arcadeDelta??0)-(meta?.walk?.claimed?10000:0));
}
export function registerRevisionReplay(previous,next,bank,completed,now=Date.now()){
 const meta=rankCycle(previous),day=new Date(now).toISOString().slice(0,10);
 const old=new Map(Object.keys(kinds).map(kind=>[kind,new Set(rankBucketIds(previous,bank,kind))]));
 const days=Object.fromEntries(Object.entries(meta.replayDays??{}).filter(([,d])=>d===day));
 let replay=meta.replayXP??0,changed=false;
 for(const run of completed){
  if(!run||run.status!=='completed'||run.parentRunId||!Object.hasOwn(kinds,run.kind))continue;
  const kind=run.kind,id=kind==='paper'?run.paperId:run.mockId,key=kind+':'+id;
  if(!/^(quiz|mock|paper):[a-z0-9._:-]{1,159}$/i.test(key))continue;
  if(days[key]===day||!rankBucketIds({runs:[run]},bank,kind).includes(id))continue;
  days[key]=day;changed=true;
  if(old.get(kind).has(id))replay+=kinds[kind][1];
 }
 if(!changed)return next;
 return {...next,rankMeta:{...meta,replayXP:replay,replayDays:days,arcadeSeq:meta.arcadeSeq+1}};
}
export function nextCreditQuiz(state,bank,rows=bank?.quizzes??[],now=Date.now()){
 const seen=new Set(quizRankIds(state,bank)),days=rankCycle(state).replayDays??{},day=new Date(now).toISOString().slice(0,10);
 const item=rows.find(q=>!seen.has(q.id))??rows.find(q=>days['quiz:'+q.id]!==day);
 return item?{id:item.id,title:item.title,replay:seen.has(item.id)}:null;
}
export function revisionRankCredits(state,bank){
 const meta=rankCycle(state);
 const result={xp:meta.replayXP??0,rankMeta:meta,engaged:!!state?.runs?.some(r=>Object.keys(r.answers??{}).length>0)};
 for(const [kind,[name]] of Object.entries(kinds)){
  const ids=rankBucketIds(state,bank,kind);result[name]=ids.length;
  result.xp+=ids.reduce((sum,id)=>sum+savedRevisionXP(state,kind,id),0);
 }
 const mockSet=new Set((bank?.mocks??[]).map(m=>m.id));
 const quickDone=new Set([...quickMockRankIds(state,bank),...(state?.runs??[]).filter(r=>r.kind==='mock'&&!r.parentRunId&&r.status==='completed'&&mockSet.has(r.mockId)).map(r=>r.mockId)]);
 result.nextQuiz=nextCreditQuiz(state,bank);
 result.requirements=[{label:'quiz sections',done:quizCompletionIds(state,bank).length,total:bank?.quizzes?.length??0},{label:'quick mocks',done:quickDone.size,total:mockSet.size},{label:'full papers passed',done:result.papers,total:bank?.papers?.length??0}];
 return result;
}
export function revisionRankXP({quizzes=0,papers=0,mocks=0,xp:stored}={}){
 return stored??(quizzes*LESSON_XP+papers*150+mocks*100);
}
function legacyWeight(c,l){
 const required=l.tasks.filter(t=>t.required!==false).length;
 return LESSON_XP+Math.min(50,5*Math.max(0,required-(l.id===c.finalCheck?.id?6:2)));
}
// Raise new offers 25%, without altering a previously locked offer.
const priorWeight=(c,l)=>Math.round(legacyWeight(c,l)*7.5);
const weight=(c,l)=>Math.round(priorWeight(c,l)*1.25);
const validCourseOffer=(amount,c,l)=>validOffer(amount,weight(c,l))||validOffer(amount,priorWeight(c,l))||validOffer(amount,legacyWeight(c,l));
const courseState=(p,c)=>p?.courses?.[c.id]?.version===c.version?p.courses[c.id]:null;
const lessonAmount=(p,c,l)=>{const value=courseState(p,c)?.rankOffer?.[l.id];return validCourseOffer(value,c,l)?value:legacyWeight(c,l);};
export function courseOfferRows(progress,courses){
 return courses.filter(included).map(c=>{
  const row=courseState(progress,c),list=lessons(c);
  const bounds=list.map(l=>{
   const base=weight(c,l),fixed=validCourseOffer(row?.rankOffer?.[l.id],c,l)||row&&lessonSummary(progress,c,l.id)?.passed;
   return fixed?[lessonAmount(progress,c,l),lessonAmount(progress,c,l)]:[minRoll(base),maxRoll(base)];
  });
  return {key:'course:'+c.id,base:list.reduce((n,l)=>n+weight(c,l),0),title:c.includedCourse?c.title:c.model,
   rawMin:bounds.reduce((n,b)=>n+b[0],0),rawMax:bounds.reduce((n,b)=>n+b[1],0),
   earned:!!row&&list.every(l=>lessonSummary(progress,c,l.id)?.complete),
   locked:!!row&&list.every(l=>validCourseOffer(row.rankOffer?.[l.id],c,l)),hot:row?.rankFire===true};
 });
}
export function courseFire(progress,c,deck){
 const row=courseState(progress,c);
 return row?.rankFire===true||!!deck?.hot.has('course:'+c.id);
}
export function courseOffer(progress,c,deck){
 if(!included(c))return {};
 const list=lessons(c),total=list.reduce((n,l)=>n+weight(c,l),0);
 if(!total)return {};
 const target=deck?.offer('course:'+c.id,total)??total;
 const row=courseState(progress,c);
 const amounts=list.map(l=>{
  const base=weight(c,l),stored=row?.rankOffer?.[l.id];
  const fixed=validCourseOffer(stored,c,l)||row&&lessonSummary(progress,c,l.id)?.passed;
  const min=minRoll(base),max=courseFire(progress,c,deck)?Math.ceil(maxRoll(base)*110/100):maxRoll(base);
  const amount=fixed?lessonAmount(progress,c,l):Math.max(min,Math.min(max,Math.round(base*target/total)));
  return {id:l.id,fixed,min,max,amount};
 });
 // The advertised course total is the sum of its lesson rewards, not a second award.
 let difference=target-amounts.reduce((sum,row)=>sum+row.amount,0);
 for(const item of amounts){
  if(item.fixed||!difference)continue;
  const change=Math.max(item.min-item.amount,Math.min(item.max-item.amount,difference));
  item.amount+=change;difference-=change;
 }
 return Object.fromEntries(amounts.map(({id,amount})=>[id,amount]));
}
export function lockCourseOffer(before,next,c,deck){
 const row=courseState(next,c);
 if(row&&included(c)){row.rankOffer=courseOffer(before,c,deck);row.rankFire=courseFire(before,c,deck);}
 return next;
}
export const courseRankXP=(c,progress,deck)=>Object.values(courseOffer(progress,c,deck)).reduce((a,b)=>a+b,0);
export function backupCourseAwards(progress,c){
 return Object.fromEntries(lessons(c).filter(l=>lessonSummary(progress,c,l.id)?.complete).map(l=>[l.id,lessonAmount(progress,c,l)]));
}
export function restoreCourseAwards(progress,c,previouslyComplete,amounts={}){
 const row=courseState(progress,c);
 if(!row)return;
 for(const l of lessons(c)){
  if(Object.hasOwn(previouslyComplete,l.id)||!lessonSummary(progress,c,l.id)?.complete)continue;
  const amount=amounts[l.id];
  (row.rankOffer??={})[l.id]=validCourseOffer(amount,c,l)?amount:legacyWeight(c,l);
 }
}
export const OPTIONAL_TASK_XP=20,COURSE_ROUND_XP=50;
const requiredIn=l=>l.tasks.filter(t=>t.required!==false);
const share=(total,n,i)=>Math.floor(total*(i+1)/n)-Math.floor(total*i/n);
export function courseTaskXP(progress,c,lessonId,taskId,deck,known){
 if(!included(c))return null;
 const lesson=lessons(c).find(l=>l.id===lessonId),task=lesson?.tasks.find(t=>t.id===taskId);
 if(!task)return null;
 const tasks=requiredIn(lesson),i=tasks.findIndex(t=>t.id===taskId);
 const amount=i<0?OPTIONAL_TASK_XP:share(courseOffer(progress,c,deck)[lesson.id],tasks.length,i);
 return {amount,earned:(known??creditedTrainingTaskIds(progress,c)).has(taskId)};
}
export function courseRoundXP(progress,c,roundId,known){
 if(!included(c))return null;
 const round=getQuizRounds(c).find(r=>r.id===roundId);
 if(!round)return null;
 const passed=known??creditedTrainingTaskIds(progress,c);
 return {amount:COURSE_ROUND_XP,earned:round.tasks.every(t=>passed.has(t.id))};
}
export function fieldRank(progress,courses,revision={}) {
  let cleared=0,total=0,courseXP=0;
  const seen=new Set();
  for(const c of courses) {
    if(!included(c)||seen.has(c.id))continue;
    seen.add(c.id);
    const list=lessons(c);
    total+=list.length;
    if(progress?.courses?.[c.id]){
     const passed=creditedTrainingTaskIds(progress,c);
     for(const l of list){
      const req=requiredIn(l),amount=lessonAmount(progress,c,l);
      if(req.every(t=>passed.has(t.id)))cleared++;
      for(const [i,t] of req.entries())if(passed.has(t.id))courseXP+=share(amount,req.length,i);
      for(const t of l.tasks)if(t.required===false&&passed.has(t.id))courseXP+=OPTIONAL_TASK_XP;
     }
     for(const r of getQuizRounds(c))if(courseRoundXP(progress,c,r.id,passed)?.earned)courseXP+=COURSE_ROUND_XP;
    }
  }
  // Keep the training XP milestones; completed revision sections are another way to reach them. Extra intermediate
  // tiers that cannot fit a partial catalogue are not duplicated in the ladder.
  const meta=revision.rankMeta,rank=meta?.rank??0,scale=1+rank*.1;
  // Lock existing levels to the last saved level's original threshold. New
  // ranks use the harder curve from Level 1. Persist the anchor on settlement.
  const oldMarks=Array.from({length:MAX_FIELD_LEVEL},(_,i)=>Math.round(i*(i+1)*25*scale));
  const levelCurve=meta?.levelCurve??Math.max(0,(meta?.walletLevel??1)-1);
  const legacyMarks=oldMarks.map((p,i)=>i<=levelCurve?p:oldMarks[levelCurve]+3*(p-oldMarks[levelCurve]));
  const learningXP=courseXP+revisionRankXP(revision);
  const walletGross=learningXP+(meta?.arcadeDelta??0);
  const levelGross=learningXP+legacyArcadeEarned(meta)+(meta?.bonusProgress??0);
  const earned=Math.max(0,walletGross-(meta?.walletBase??0)),levelXP=Math.max(0,levelGross-(meta?.levelBase??0));
  // Existing profiles keep the level they held under the old thresholds.
  // Pin that anchor to the pre-reward snapshot so earning XP cannot move it.
  let oldIndex=0;
  for(let i=1;i<legacyMarks.length;i++)if(levelXP>=legacyMarks[i])oldIndex=i;
  const longCurveAnchor=meta?.longCurveAnchor??oldIndex;
  const anchorXP=legacyMarks[longCurveAnchor];
  const marks=legacyMarks.map((p,i)=>i<=longCurveAnchor?p:anchorXP+2*(p-anchorXP));
  let index=0;
  for(let i=1;i<marks.length;i++)if(levelXP>=marks[i])index=i;
  return {cleared,total,rank,index,level:index+1,levelCurve,longCurveAnchor,marks,earned,levelXP,walletGross,levelGross,courseXP};
}
export function renderXpRosette(amount,earned=false,kind='quiz',boosted=false,hot=false){
  if(!Number.isSafeInteger(amount)||amount<1)return '';
  const labels={quiz:'for getting every quiz question right first time',paper:'on your first pass',mock:'for completing this mock',lesson:'across the required tasks in this lesson',task:'when you pass this task for the first time',round:'when you pass all questions in this practice round',course:'across all required lessons'};
  hot=hot&&!earned;
  const label=earned?xp(amount)+' earned':'Earn '+xp(amount)+' '+labels[kind]+(hot?' · Fire bonus included (+10%)':boosted?' · Bonus XP':'');
  const flames=hot?'<svg class="findr-xp-fire" viewBox="0 0 40 45" aria-hidden="true" focusable="false"><path fill="#ef4924" d="M5 36C-1 30 1 24 6 18c1 5 1 8 4 9-2-9 6-14 10-24 5 7 1 10 6 17 2-2 3-5 2-8 6 5 11 14 8 22-3 6-9 9-16 9C14 43 8 41 5 36Z"/><path fill="#ff9638" d="M6 38c0-7 3-12 6-15 0 4 1 6 3 6-1-5 4-11 5-15 4 5 7 10 6 15 2 0 5-3 6-6 3 7 3 12 0 15-6 5-20 5-26 0Z"/><path fill="#ffd87e" d="M13 38c0-4 4-6 5-10 2 2 2 5 4 6 1-2 2-4 2-6 4 4 6 7 4 10-4 4-12 4-15 0Z"/></svg>':'';
  return '<span class="findr-xp-rosette'+(earned?' is-earned':'')+(kind==='paper'?' is-paper':'')+(boosted&&!earned?' is-boosted':'')+(hot?' is-hot':'')+'" role="img" aria-label="'+label+'" title="'+label+'">'+flames+'<span class="findr-xp-rosette__flare" aria-hidden="true">'+(earned?'✓':hot?'✧':boosted?'⚡':'✦')+'</span><span class="findr-xp-rosette__text" aria-hidden="true"><span class="findr-xp-rosette__amount">'+(earned||kind==='course'?'':'+')+amount+'</span><span class="findr-xp-rosette__unit">XP</span></span></span>';
}
export function lessonRankXP(progress,c,lessonId,deck) {
  if(!included(c)||!lessons(c).some(l=>l.id===lessonId))return '';
  const amount=courseOffer(progress,c,deck)[lessonId];
  const complete=!!lessonSummary(progress,c,lessonId)?.complete;
  return renderXpRosette(amount,complete,'lesson',amount>weight(c,lessons(c).find(l=>l.id===lessonId)),courseFire(progress,c,deck));
}
export function renderHeaderRank(progress,courses,revision) {
 const {rank,level,index,earned,total,marks,levelXP}=fieldRank(progress,courses,revision);
 const next=marks[index+1];
 const remaining=next===undefined?0:Math.max(0,next-levelXP);
 const percent=next===undefined?100:Math.max(0,Math.min(100,Math.round(1000*(levelXP-marks[index])/Math.max(1,next-marks[index]))/10));
 const headerXP=earned>=100000?new Intl.NumberFormat('en-GB',{notation:'compact',maximumFractionDigits:1}).format(earned)+' XP':xp(earned);
 if(!total)return null;
 const prestige=revision?.rankMeta?.prestige??0;
 return {index:rank,level,earned,percent,remaining,headerXP,name:names[rank],icon:icons[rank],label:xp(earned),prestige,roman:romanPrestige(prestige)};
}
export function renderXpGuide(){
 const base=FULL_PAPER_XP,top=maxRoll(base),fire=withFire(top);
 const range=n=>minRoll(n)+'–'+maxRoll(n)+' XP';
 const sample=(icon,title,note)=>'<li>'+icon+'<span><strong>'+title+'</strong><small>'+note+'</small></span></li>';
 return `<aside class="training-xp-guide" aria-labelledby="training-xp-guide-title">
  <h2 id="training-xp-guide-title">How XP works</h2>
  <p class="training-xp-intro">The badge shows the XP you can earn. The offer locks when you start.</p>
  <ul class="training-xp-symbols" aria-label="XP badge examples">
   ${sample(renderXpRosette(LESSON_XP),'Standard','At the base amount')}
   ${sample(renderXpRosette(60,false,'quiz',true),'Boosted','Above the base')}
   ${sample(renderXpRosette(fire,false,'paper',true,true),'Fire bonus','Top three · extra 10%')}
   ${sample(renderXpRosette(fire,true,'paper'),'Earned','Already added to rank')}
  </ul>
  <h3>The maths</h3>
  <div class="training-xp-math"><p><strong>${base} base XP → ${range(base)}</strong> before fire (up to ±33%).</p><p><strong>${top} + ${fire-top} = ${fire} XP.</strong> A top offer gets another 10% of the rolled XP, rounded to the nearest whole XP.</p></div>
  <h3>What earns XP?</h3>
  <dl class="training-xp-rate">
   <div><dt>5-minute quiz</dt><dd>Get every answer right first time · ${LESSON_XP} base · ${range(LESSON_XP)} before fire</dd></div>
   <div><dt>Quick mock</dt><dd>Finish the mock · ${base} base · ${range(base)} before fire</dd></div>
   <div><dt>Full mock paper</dt><dd>Pass ${FULL_PAPER_PASS}/60 · ${base} base · ${range(base)} before fire</dd></div>
   <div><dt>Built-in panel course</dt><dd>A new standard full course starts at 1,876 XP (${range(1876)} before fire). Previously locked offers stay the same. Longer courses have a higher base. The course badge totals the required tasks. First-time optional tasks add 20 XP each and optional quiz rounds add 50 XP when complete. Repeating a passed task does not pay again. Previously locked offers and earned XP are kept.</dd></div>
  </dl>
  <p class="training-xp-fine">Offers rotate when you reopen a list. The three highest available in each list get fire; ties go alphabetically. Accepted ranks can’t drop from spending XP. Spending in the arcade can lower your level, but levelling up keeps your spendable XP. Accepting a rank, choosing Prestige or confirming Reset rank clears your balance. A Bonus Lab win pays 10,000 XP and can advance at most one level; its level credit tapers at higher levels. A fresh repeat quiz can earn base XP once a day if every answer is right first time. A fresh mock repeat can also earn base XP once a day. New level steps need twice the previous XP. Existing players keep their current level and earned XP. Each accepted rank raises the next level targets. Imported courses and App Hub videos don’t count towards FINDR rank.</p>
 </aside>`;
}
export function renderFieldRank(progress,courses,{open=false,quizzes=0,papers=0,mocks=0,xp:stored,rankMeta,headerless=false}={}) {
 const {cleared,total,rank,index,level,marks,earned,levelXP}=fieldRank(progress,courses,{quizzes,papers,mocks,xp:stored,rankMeta});
 if(!total)return '';
 const icon=(i,size)=>'<img width="'+size+'" height="'+size+'" alt="" src="'+icons[i]+'">';
 const next=marks[index+1],fill=next===undefined?100:Math.min(100,100*(levelXP-marks[index])/Math.max(1,next-marks[index]));
 const h='<summary>'+icon(rank,40)+'<span><small>FINDR TRAINING · RANK '+(rank+1)+'</small><strong>'+names[rank]+'</strong></span><span class="training-rank-total">Level '+level+'/15</span></summary>';
 return (headerless?'<section class="training-field-rank" aria-label="Rank progress">':'<details class="training-field-rank"'+(open?' open':'')+'>'+h)+
 '<div class="training-rank-body"><p><strong>Rank '+(rank+1)+' · '+names[rank]+' · Level '+level+'/15</strong></p><p>'+xp(earned)+' available to spend. '+(next===undefined?(rank+1===MAX_ACCEPTED_RANK?'Maximum rank reached.':'Next rank ready to accept.'):xp(next-levelXP)+' to Level '+(level+1)+'.')+'</p>'+
 '<progress value="'+fill+'" max="100" aria-label="Progress to next level"></progress>'+
 '<h3 class="findr-rank-ladder-title">Rank ladder</h3>'+
 '<ol class="findr-named-ranks" aria-label="Named ranks">'+names.map((name,i)=>'<li'+(i===rank?' aria-current="step"':'')+'>'+icon(i,26)+'<span>'+name+'</span><small>Rank '+(i+1)+'</small></li>').join('')+'</ol>'+
 '<details class="findr-level-targets"><summary>XP needed by level</summary><ol class="findr-level-list" aria-label="Level XP targets">'+marks.map((mark,i)=>'<li'+(i===index?' class="is-current" aria-current="step"':'')+'><span>Level '+(i+1)+'</span><small>'+xp(mark)+'</small></li>').join('')+'</ol></details>'+
 '<p>'+cleared+' / '+total+' course lessons complete. Practice rank, not a qualification.</p></div>'+(headerless?'</section>':'</details>');
}
