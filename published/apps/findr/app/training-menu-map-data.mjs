// Exact built-in course and map joins. Menu drills never change assessed progress.
export const PANEL_MENU_DRILLS={
  "c-tec-cast-zfp": {
    "mapId": "cast-zfp",
    "cards": [
      {
        "node": "device-data",
        "prompt": "Which screen gives the selected detector’s stored address and type?",
        "answer": "Show Device Data is for the selected point. It’s not a whole-loop health check."
      },
      {
        "node": "loop-status",
        "prompt": "Which report lets you compare loop voltage with the isolator state?",
        "answer": "Show Loop Status describes the example loop, not whether one individual detector is healthy."
      }
    ]
  },
  "mxpro5": {
    "mapId": "advanced-mxpro5",
    "cards": [
      {
        "node": "all-events",
        "prompt": "Which log view would you use if you don’t yet know the event category?",
        "answer": "All Events includes the fictional records across categories. A fire-only view leaves other types out."
      },
      {
        "node": "panel-software",
        "prompt": "Where would you check controller software rather than the display’s software?",
        "answer": "Panel Software and Display Software are separate entries. Match the report to the part you’re looking at."
      }
    ]
  },
  "eaton-cf3000": {
    "mapId": "eaton-cf3000",
    "cards": [
      {
        "node": "pre-alarm",
        "prompt": "Where would you look for a pre-alarm that is present now?",
        "answer": "Use the active Pre Alarm display. It isn’t a filter for past entries in View Log."
      },
      {
        "node": "oldest",
        "prompt": "Which control puts the earliest matching event first?",
        "answer": "Oldest changes the order of the visible entries. It doesn’t change a filter or erase anything."
      }
    ]
  },
  "simplex-4100es": {
    "mapId": "simplex-4100es",
    "cards": [
      {
        "node": "card-revisions",
        "prompt": "Where would you check the revisions of the fitted modules?",
        "answer": "Card Revisions lists fitted modules and their revisions; it is not their current health report."
      },
      {
        "node": "system-files",
        "prompt": "Which report refers to files on the remote annunciator rather than the panel application?",
        "answer": "System Files Info refers to the remote annunciator’s loaded files in this example."
      }
    ]
  },
  "kentec-taktis-view-devices": {
    "mapId": "kentec-taktis",
    "cards": [
      {
        "node": "board-firmware",
        "prompt": "Which part of System Information separates the board revisions?",
        "answer": "Board firmware and software lists the example boards separately. Don’t treat one board’s revision as the whole panel version."
      },
      {
        "node": "event-detail",
        "prompt": "Where would you look for the location behind one event summary?",
        "answer": "More Details expands the selected fictional event. It is not a fresh list of active conditions."
      }
    ]
  },
  "gent-sentri-one": {
    "mapId": "gent-sentri-one",
    "cards": [
      {
        "node": "historic-view",
        "prompt": "Which report helps you read an incident that has already cleared?",
        "answer": "Historic → View is for stored records, which aren’t necessarily still active."
      },
      {
        "node": "active-fault-view",
        "prompt": "Which report shows a fault that is still present in the demo?",
        "answer": "Active → Fault → View shows current faults rather than the historic list."
      }
    ]
  },
  "main:galaxy-dimension": {
    "mapId": "galaxy-dimension",
    "cards": [
      {
        "node": "galaxy-22",
        "prompt": "Which display lets you review what happened earlier?",
        "answer": "Display Log shows stored events, not the current state of a zone."
      },
      {
        "node": "galaxy-61.1.4.display4",
        "prompt": "Is the charging-voltage display number a shortcut you type?",
        "answer": "No. It identifies a page in a diagnostic display cycle, not a standalone menu shortcut."
      }
    ]
  },
  "main:texecom-premier-elite": {
    "mapId": "texecom-premier-elite",
    "cards": [
      {
        "node": "util-log",
        "prompt": "Which report distinguishes the system, alarm and mandatory records?",
        "answer": "View Event Log offers separate views. Pick the one relevant to the event you’re investigating."
      },
      {
        "node": "util-exp-2",
        "prompt": "When does the expander voltage view include PSU data?",
        "answer": "The map identifies this as conditional on a compatible PSU200XP. Don’t assume every expander shows the same fields."
      }
    ]
  },
  "main:scantronic-ion": {
    "mapId": "scantronic-ion",
    "cards": [
      {
        "node": "i-log",
        "prompt": "Which view separates mandatory from non-mandatory history?",
        "answer": "View Log offers the event subsets. A narrower subset doesn’t remove entries."
      },
      {
        "node": "i-test-expanders-exp-psu-system-voltage",
        "prompt": "Is the displayed system voltage a reading for the whole installation?",
        "answer": "No. This reading belongs to the selected expander context."
      }
    ]
  },
  "main:orisec-cp": {
    "mapId": "orisec-cp",
    "cards": [
      {
        "node": "logs-view-event-log",
        "prompt": "Where do the example date, time and area appear together?",
        "answer": "View event log records these details for stored system events, not just current zone states."
      },
      {
        "node": "about-control-panel-model-and-software-version",
        "prompt": "Which information line identifies the controller, not just the keypad?",
        "answer": "Read the control panel model and software version under About. A keypad’s own revision may be different."
      }
    ]
  },
  "main:menvier-mseries": {
    "mapId": "menvier-mseries",
    "cards": [
      {
        "node": "m-e2.8.1",
        "prompt": "Where would you compare the time of two earlier events?",
        "answer": "View Log is for stored records rather than the panel’s current readings."
      },
      {
        "node": "m-power-2",
        "prompt": "Does the Battery Voltage field mean the same thing as Charge Voltage?",
        "answer": "No. The power supply view presents them as separate readings."
      }
    ]
  },
  "main:pyronix-enforcer": {
    "mapId": "pyronix-enforcer",
    "cards": [
      {
        "node": "py-log-panel",
        "prompt": "Which log is the right starting point for a fictional panel event?",
        "answer": "Panel Log is separate from Access Log. The label matters before interpreting the record."
      },
      {
        "node": "py-diag-input-battery",
        "prompt": "Where would you look for the selected wireless input’s battery indication?",
        "answer": "View Inputs Battery Status is for input devices, not the bells or arming station."
      }
    ]
  },
  "main:ade-accenta-optima": {
    "mapId": "ade-accenta-optima",
    "cards": [
      {
        "node": "a-user1-log",
        "prompt": "Where do you review a stored event on the G4 LCD?",
        "answer": "View Event Log. The LCD presents a record differently from an LED keypad; don’t assume the same screen layout."
      },
      {
        "node": "a-user2-log",
        "prompt": "Would a second user menu create a different event database?",
        "answer": "No. This is another documented entry to View Event Log, not a different set of historical records."
      }
    ]
  },
  "main:risco-lightsys2": {
    "mapId": "risco-lightsys2",
    "cards": [
      {
        "node": "r-u-log",
        "prompt": "Which display is for what happened earlier rather than the fault showing now?",
        "answer": "Event Log is the historic view. Compare it with the current status when investigating the example."
      },
      {
        "node": "r-s-diag-psu",
        "prompt": "Where is the power supply diagnostic documented?",
        "answer": "Diagnostics → Power supply is a readout. It is not a command to change the power supply."
      }
    ]
  },
  "main:hkc-quantum70": {
    "mapId": "hkc-quantum70",
    "cards": [
      {
        "node": "h-e1.2.1",
        "prompt": "Which report gets you to the stored events?",
        "answer": "View Log is a reading exercise. It does not change the events or the system state."
      },
      {
        "node": "h-e1.3.7",
        "prompt": "Where would you look for the software versions before choosing a manual?",
        "answer": "Show Software Versions is an identification check; compare the displayed revision to the guide."
      }
    ]
  },
  "main:ctec-cfp": {
    "mapId": "c-tec-cfp-standard",
    "cards": [
      {
        "node": "indications-power-fault",
        "prompt": "Which indicator tells you to distinguish a supply fault from a general system fault?",
        "answer": "Power supply fault is a specific indication. The general fault lamp alone doesn't identify the supply."
      },
      {
        "node": "indications-system-fault",
        "prompt": "Is the System Fault lamp proof of a particular missing detector?",
        "answer": "No. It flags a system fault category, not a detector address."
      }
    ]
  },
  "main:kentec-sigma-cp": {
    "mapId": "kentec-sigma-cp",
    "cards": [
      {
        "node": "indications-power-fault",
        "prompt": "Which lamp refines a general fault into a supply-related indication?",
        "answer": "Power Fault identifies the supply category. The indication by itself doesn’t establish the cause."
      },
      {
        "node": "diagnostic-earth",
        "prompt": "Does the earth indication identify the cable with the problem?",
        "answer": "No. It identifies an earth-fault condition without locating it."
      }
    ]
  },
  "main:gent-nano": {
    "mapId": "gent-nano",
    "cards": [
      {
        "node": "lesson-nano-history",
        "prompt": "Which position holds the newest entry in this Nano exercise?",
        "answer": "Event 1 is the newest in FINDR’s example. Compare the time and type before deciding what it means."
      },
      {
        "node": "lesson-nano-version-checks",
        "prompt": "Are firmware version and site-data version interchangeable?",
        "answer": "No. The practice report shows separate software and site-data identifiers."
      }
    ]
  },
  "main:ctec-xfp": {
    "mapId": "xfp",
    "cards": [
      {
        "node": "history",
        "prompt": "Which XFP report is for individual events rather than a count?",
        "answer": "Display Event History lists individual stored entries. The counter only gives totals."
      },
      {
        "node": "alarm-counter",
        "prompt": "Does an alarm counter tell you the device or time of each event?",
        "answer": "No. Read the individual entry in history when you need the event details."
      }
    ]
  },
  "main:fike-twinflex": {
    "mapId": "twinflex",
    "cards": [
      {
        "node": "log-fault",
        "prompt": "Which TWINFLEX log would you choose to review past faults?",
        "answer": "Fault Logs narrows historical entries to faults. It doesn’t tell you by itself whether one is still present."
      },
      {
        "node": "software",
        "prompt": "Is the firmware example in the manual proof of what is fitted?",
        "answer": "No. Use the actual version display to identify a unit. FINDR shows a fictional version fixture."
      }
    ]
  },
  "main:minerva-mx": {
    "mapId": "minerva",
    "cards": [
      {
        "node": "event-view",
        "prompt": "Where would you read the newest stored event on the Minerva?",
        "answer": "View Event Log starts at the newest record. Read the event details rather than treating the position counter as its ID."
      },
      {
        "node": "versions",
        "prompt": "What types of component are separated in the version report?",
        "answer": "The readout separates controller firmware from items such as local I/O, loops and other fitted modules."
      }
    ]
  },
  "main:gent-vigilon": {
    "mapId": "gent-vigilon",
    "cards": [
      {
        "node": "lesson-gent-history",
        "prompt": "Why doesn’t a historic record prove a Gent fault is still active?",
        "answer": "Historic stores what happened. Check Active separately when you need the current status."
      },
      {
        "node": "path-info-active-bdf51a66",
        "prompt": "Which branch would you inspect to compare events present now with older records?",
        "answer": "Active is the current view. Historic is the stored record view."
      }
    ]
  },
  "c-tec-cast-zfp-service": {
    "mapId": "cast-zfp",
    "cards": [
      {
        "node": "alarm-counter",
        "prompt": "Why might the two alarm counters disagree?",
        "answer": "One starts from the last clear; the other counts from installation. Neither lists individual events."
      },
      {
        "node": "alarm-log",
        "prompt": "Which log removes non-fire entries from the practice view?",
        "answer": "Show Alarm Log is the fire-event view. Show Event Log includes other types."
      }
    ]
  },
  "gent-vigilon-plus-service": {
    "mapId": "gent-vigilon-plus",
    "cards": [
      {
        "node": "active-report",
        "prompt": "Which report is intended for conditions still present in this fictional panel?",
        "answer": "Active events report shows the current practice conditions; a historic record does not establish that an issue is still active."
      },
      {
        "node": "history-report",
        "prompt": "Which report is intended for events recorded earlier?",
        "answer": "Historic events report shows the recorded sample history. Compare it with Active events before drawing a conclusion about the present state."
      }
    ]
  },
  "gent-vigilon-service": {
    "mapId": "gent-vigilon",
    "cards": [
      {
        "node": "lesson-gent-history",
        "prompt": "Why doesn’t a historic event tell you on its own whether the issue is active?",
        "answer": "Historic records what happened, while Active is for conditions still present."
      },
      {
        "node": "path-info-active-bdf51a66",
        "prompt": "Which view should you check separately after reading a historic fault?",
        "answer": "Active helps you distinguish the current situation from earlier events."
      }
    ]
  }
};
export const COURSE_MENU_BINDINGS={
  "cast-zfp": {
    "trainerId": "c-tec-cast-zfp",
    "label": "CAST ZFP · Z41/CA"
  },
  "mxpro5-mx5404": {
    "trainerId": "mxpro5",
    "label": "MxPro 5 · MX-5404"
  },
  "cf3000": {
    "trainerId": "eaton-cf3000",
    "label": "CF3000 · UK touchscreen"
  },
  "simplex-4100es-colour": {
    "trainerId": "simplex-4100es",
    "label": "4100ES · Color ES Touch Screen"
  },
  "taktis": {
    "trainerId": "kentec-taktis-view-devices",
    "label": "Taktis · touchscreen"
  },
  "sentri-one": {
    "trainerId": "gent-sentri-one",
    "label": "SenTRI ONE · five-key panel"
  },
  "main-galaxy-dimension": {
    "trainerId": "main:galaxy-dimension",
    "label": "Galaxy Dimension · Mk7 LCD"
  },
  "main-texecom-premier-elite": {
    "trainerId": "main:texecom-premier-elite",
    "label": "Premier Elite 48 · LCD"
  },
  "main-scantronic-ion": {
    "trainerId": "main:scantronic-ion",
    "label": "i-on40H+ · installer v6"
  },
  "main-orisec-cp": {
    "trainerId": "main:orisec-cp",
    "label": "CP-25 / CP-50 · LCD"
  },
  "main-menvier-mseries": {
    "trainerId": "main:menvier-mseries",
    "label": "M750 / M800 · M-Series LCD"
  },
  "main-pyronix-enforcer": {
    "trainerId": "main:pyronix-enforcer",
    "label": "Enforcer V11 · LCD"
  },
  "main-ade-accenta-optima": {
    "trainerId": "main:ade-accenta-optima",
    "label": "Accenta G4 / Optima · LCD"
  },
  "main-risco-lightsys2": {
    "trainerId": "main:risco-lightsys2",
    "label": "LightSYS2 · UK LCD"
  },
  "main-hkc-quantum70": {
    "trainerId": "main:hkc-quantum70",
    "label": "Quantum70 · V4 LCD"
  },
  "main-ctec-cfp": {
    "trainerId": "main:ctec-cfp",
    "label": "CFP Standard · eight-zone"
  },
  "main-kentec-sigma-cp": {
    "trainerId": "main:kentec-sigma-cp",
    "label": "Sigma CP · K11080M2"
  },
  "main-gent-nano": {
    "trainerId": "main:gent-nano",
    "label": "Nano · V3.xx"
  },
  "main-ctec-xfp": {
    "trainerId": "main:ctec-xfp",
    "label": "XFP502/X · 32-zone Apollo"
  },
  "main-fike-twinflex": {
    "trainerId": "main:fike-twinflex",
    "label": "TWINFLEXpro² · eight-zone"
  },
  "main-minerva-mx": {
    "trainerId": "main:minerva-mx",
    "label": "MINERVA MX · firmware 5.0"
  },
  "main-gent-vigilon": {
    "trainerId": "main:gent-vigilon",
    "label": "Vigilon · VIG1-24 / VIG1-72"
  },
  "field-cast-zfp-diagnostics": {
    "trainerId": "c-tec-cast-zfp",
    "label": "CAST ZFP: Read the Engineering Reports"
  },
  "field-cast-zfp-service": {
    "trainerId": "c-tec-cast-zfp-service",
    "label": "CAST ZFP: Walk Test & Service Workflows"
  },
  "field-gent-vigilon-plus-service": {
    "trainerId": "gent-vigilon-plus-service",
    "label": "Gent Vigilon Plus: Engineer & commissioning walkthrough",
    "canonicalId": "field-gent-vigilon-plus-academy"
  },
  "field-gent-vigilon-plus-academy": {
    "trainerId": "gent-vigilon-plus-service",
    "label": "Gent Vigilon Plus · Interactive academy"
  },
  "field-gent-vigilon-service": {
    "trainerId": "gent-vigilon-service",
    "label": "Gent Vigilon: Walk test, logs and device labels"
  },
  "field-simplex-color-system-info": {
    "trainerId": "simplex-4100es",
    "label": "Simplex 4100ES: Card Status and Revisions"
  }
};
export const COURSE_PRIORITY_PRACTICE={
  "cast-zfp": {
    "steps": [
      [
        "View event logs",
        "event-history"
      ]
    ]
  },
  "mxpro5-mx5404": {
    "steps": [
      ["Start a walk test", "fault-point"],
      ["Finish a walk test", "input-report"],
      [
        "View event logs",
        "history"
      ]
    ]
  },
  "cf3000": {
    "steps": [
      [
        "View event logs",
        "log-order"
      ]
    ]
  },
  "taktis": {
    "steps": [
      [
        "View event logs",
        "event-detail"
      ]
    ]
  },
  "sentri-one": {
    "steps": [
      ["Start a walk test", "active-faults"],
      ["Finish a walk test", "present-vs-past"],
      [
        "View event logs",
        "historic-pair"
      ]
    ]
  },
  "main-galaxy-dimension": {
    "steps": [
      [
        "View event logs",
        "log-context"
      ]
    ]
  },
  "main-texecom-premier-elite": {
    "steps": [
      [
        "View event logs",
        "event-log"
      ]
    ]
  },
  "main-scantronic-ion": {
    "steps": [
      [
        "View event logs",
        "log-context"
      ]
    ]
  },
  "main-orisec-cp": {
    "steps": [
      [
        "View event logs",
        "log-context"
      ]
    ]
  },
  "main-menvier-mseries": {
    "steps": [
      [
        "View event logs",
        "log-context"
      ]
    ]
  },
  "main-pyronix-enforcer": {
    "steps": [
      [
        "View event logs",
        "log-context"
      ]
    ]
  },
  "main-ade-accenta-optima": {
    "steps": [
      [
        "View event logs",
        "event-details"
      ]
    ]
  },
  "main-risco-lightsys2": {
    "steps": [
      [
        "View event logs",
        "log-context"
      ]
    ]
  },
  "main-hkc-quantum70": {
    "steps": [
      [
        "View event logs",
        "log-context"
      ]
    ]
  },
  "main-gent-nano": {
    "steps": [
      [
        "View event logs",
        "historic-event"
      ]
    ]
  },
  "main-ctec-xfp": {
    "steps": [
      [
        "View event logs",
        "stored-history"
      ]
    ]
  },
  "main-fike-twinflex": {
    "steps": [
      [
        "View event logs",
        "event-filter"
      ]
    ]
  },
  "main-minerva-mx": {
    "steps": [
      [
        "View event logs",
        "event-position"
      ]
    ]
  },
  "main-gent-vigilon": {
    "steps": [
      [
        "View event logs",
        "historic-selection"
      ]
    ]
  },
  "field-cast-zfp-diagnostics": {
  },
  "field-cast-zfp-service": {
    "steps": [
      [
        "Start a walk test",
        "engineer-start"
      ],
      [
        "Finish a walk test",
        "restore-and-logs"
      ],
      [
        "Enter engineer practice",
        "engineer-start"
      ],
      [
        "View event logs",
        "restore-and-logs"
      ],
      [
        "Find the new demo device",
        "devices"
      ],
      [
        "Read a recorded disablement",
        "devices"
      ]
    ]
  },
  "field-gent-vigilon-service": {
    "steps": [
      [
        "Start a walk test",
        "start"
      ],
      [
        "Finish a walk test",
        "close"
      ],
      [
        "Enter engineer practice",
        "start"
      ],
      [
        "View event logs",
        "diagnostics"
      ],
      [
        "Look up a loop device",
        "diagnostics"
      ]
    ]
  },
  "main-ctec-cfp": {
  }
};
