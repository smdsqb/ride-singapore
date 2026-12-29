"""The cut list: which seconds of which recording become which sound of the game. Times in seconds of the preview file.
Every row: name: (kind, [(source id, start, length), ...], options). Kinds: shot, loop, bed, engine, made. See build.py."""
# Loudness by class. Shots: loudest 100 ms, K-weighted (LUFS). Loops and beds: gated integrated loudness (LUFS). Then decoding rate (Hz) and Opus kbit/s.
CLASS = {
    'bed': (-27, 32000, 72), 'engine': (-20, 24000, 40), 'machine': (-21, 24000, 40), 'tyre': (-23, 32000, 44), 'wind': (-22, 24000, 36), 'horn': (-13, 32000, 56), 'bell': (-15, 44100, 64),
    'bird': (-17, 32000, 48), 'dog': (-15, 24000, 40), 'hit': (-12, 32000, 56), 'step': (-20, 32000, 48), 'site': (-16, 32000, 48), 'temple': (-17, 32000, 56), 'azaan': (-21, 16000, 32), 'thunder': (-13, 24000, 44),
    'water': (-17, 32000, 48), 'kitchen': (-19, 32000, 44), 'door': (-17, 32000, 48), 'ui': (-22, 44100, 56), 'crowd': (-24, 24000, 40), 'metro': (-20, 32000, 56), 'voice': (-13, 32000, 48),
}
H = dict
CUTS = {
    # --- ambience beds, stereo, about 28 s; regions without speech or striking events (events are played separately) ---
    'bed_far': ('bed', [(585570, 28, 29)], H(hp=70, tilt=-3)),
    'bed_road': ('bed', [(853001, 22, 29)], H(hp=60)),
    'bed_junction': ('bed', [(336468, 2, 26.5)], H(hp=60)),
    'bed_campus': ('bed', [(289182, 60, 27)], H(hp=260, gate=8)),
    'bed_lake': ('bed', [(364694, 0.3, 21)], H(hp=110, add=(43853, 0.2, 17, -5))),
    'bed_insects': ('bed', [(519488, 62, 27)], H(hp=160)),
    'bed_market': ('bed', [(423510, 50, 30)], H(hp=90, add=[(423510, 15, 30, -2), (423510, 78, 30, -4), (585569, 24, 17, -7)])),
    'bed_mall': ('bed', [(409092, 60, 27)], H(hp=110)),
    'bed_rain': ('bed', [(34068, 0.2, 28.5)], H(hp=90)),
    'bed_rain_heavy': ('bed', [(532446, 40, 28)], H(hp=60)),
    'bed_frogs': ('loop', [(33457, 3.5, 19)], H(cls='crowd', hp=220)),
    # --- engines: f = firing pulses a second in the recording, div = rpm for one pulse a second ---
    'eng_auto_1': ('engine', [(121886, 4.3, 5.2)], H(f=13, div=120, rpm=1500)), 'eng_auto_2': ('engine', [(121886, 9.8, 1.8)], H(f=24, div=120, rpm=2700)),
    'eng_auto_3': ('engine', [(179592, 94, 4.5)], H(f=34.4, div=120, rpm=3900, hp=70)), 'eng_auto_4': ('engine', [(179592, 100, 6)], H(f=36, div=120, rpm=5000, hp=70)),
    'eng_bike_1': ('engine', [(438002, 65, 9)], H(f=12.4, div=120, rpm=1450)), 'eng_bike_2': ('engine', [(518172, 2, 8)], H(f=28.7, div=120, rpm=2900)),
    'eng_bike_3': ('engine', [(518172, 2, 8)], H(f=28.7, div=120, rpm=3900)), 'eng_bike_4': ('engine', [(574322, 18.2, 1.8)], H(f=35.5, div=120, rpm=5300)),
    'eng_scooter_1': ('engine', [(119455, 2, 14)], H(f=18.7, div=120, rpm=1800)), 'eng_scooter_2': ('engine', [(160737, 2, 2)], H(f=54.3, div=120, rpm=4700)), 'eng_scooter_3': ('engine', [(160737, 2, 2)], H(f=54.3, div=120, rpm=6600)),
    'eng_bullet_1': ('engine', [(274962, 11, 1.4)], H(f=9, div=120, rpm=1000)), 'eng_bullet_2': ('engine', [(274962, 10.1, .8), (274962, 12.9, .7)], H(f=18, div=120, rpm=1650)),
    'eng_bullet_3': ('engine', [(274962, 15.2, .9), (274962, 17.1, .9)], H(f=20, div=120, rpm=2500)), 'eng_bullet_4': ('engine', [(274962, 14.7, .4), (274962, 16.4, .5)], H(f=30, div=120, rpm=3700)),
    'eng_car_1': ('loop', [(385929, 0.5, 7)], H(cls='engine', rpm=900, hp=40)), 'eng_car_2': ('loop', [(147242, 0.1, 3.8)], H(cls='engine', rpm=1310, hp=45, add=(193399, 8, 4, -9))),
    'eng_car_3': ('loop', [(397115, 60, 6)], H(cls='engine', rpm=2200, hp=60, add=(193399, 8, 6, -3))),
    'eng_bus_1': ('loop', [(540398, 4, 9)], H(cls='engine', rpm=700, hp=35)), 'eng_bus_2': ('loop', [(336755, 14, 9)], H(cls='engine', rpm=1250, hp=40)), 'eng_bus_3': ('loop', [(96951, 32, 4.5)], H(cls='engine', rpm=1900, hp=40)),
    'eng_truck_1': ('loop', [(565598, 12, 9)], H(cls='engine', rpm=780, hp=35)), 'eng_truck_2': ('loop', [(208765, 6, 7.5)], H(cls='engine', rpm=1300, hp=40)), 'eng_truck_3': ('loop', [(22882, 8.5, 3.4)], H(cls='engine', rpm=1950, hp=40)),
    'metro_roll': ('loop', [(380686, 4.4, 6.9)], H(cls='metro', hp=45, rpm=1000)), 'gen': ('loop', [(367175, 2, 9)], H(cls='machine', hp=45)),
    # --- horns ---
    'horn_bike_1': ('shot', [(221639, 1.16, .92)], H(cls='horn', hp=450, gate=16, noise=(221639, .1, 1))), 'horn_bike_2': ('shot', [(221639, 8.0, .56)], H(cls='horn', hp=350, gate=16, noise=(221639, 5, 1.5))),
    'horn_bike_3': ('shot', [(853001, 51.98, .52)], H(cls='horn', hp=450, gate=18, noise=(853001, 50.4, 1.4))), 'horn_bike_4': ('shot', [(434878, 0, .62)], H(cls='horn', hp=300)),
    'horn_auto_1': ('shot', [(221639, 8.75, .64)], H(cls='horn', hp=350, gate=16, noise=(221639, 5, 1.5))), 'horn_auto_2': ('shot', [(198612, .54, .9)], H(cls='horn', hp=350, gate=10, noise=(198612, 6.4, .9))), 'horn_auto_3': ('shot', [(198612, 5.24, .98)], H(cls='horn', hp=350, gate=10, noise=(198612, 6.4, .9))),
    'horn_bulb_1': ('shot', [(27880, 0, .38)], H(cls='horn', hp=200)), 'horn_bulb_2': ('shot', [(27882, 0, .77)], H(cls='horn', hp=200)),
    'horn_car_1': ('shot', [(182474, 1.24, 1.4)], H(cls='horn', hp=250, gate=14, noise=(182474, .8, .4))), 'horn_car_2': ('shot', [(221639, 10.66, 1.28)], H(cls='horn', hp=350, gate=16, noise=(221639, 5, 1.5))),
    'horn_car_3': ('shot', [(118070, .36, .5)], H(cls='horn', hp=200)), 'horn_car_4': ('shot', [(406165, .3, 1.7)], H(cls='horn', hp=250, gate=14, noise=(406165, 2.2, .6))), 'horn_car_5': ('shot', [(423990, .09, .5)], H(cls='horn', hp=250)),
    'whistle_1': ('shot', [(538422, .02, .5)], H(cls='horn', hp=600)), 'whistle_2': ('shot', [(218318, .08, 1.1)], H(cls='horn', hp=600)), 'whistle_3': ('shot', [(78508, 0, 1.15)], H(cls='horn', hp=600)),
    'horn_bullet': ('shot', [(164626, .8, .66)], H(cls='horn', hp=200)),
    'horn_bus_1': ('shot', [(403980, .23, 1.15)], H(cls='horn', hp=180)), 'horn_bus_2': ('shot', [(403981, .6, 2.8)], H(cls='horn', hp=180)),
    'horn_bus_3': ('shot', [(22721, 8.93, 1.42)], H(cls='horn', hp=350, gate=16, noise=(22721, 7.2, 1.4))), 'horn_bus_4': ('shot', [(22721, 11.4, 2.3)], H(cls='horn', hp=350, gate=16, noise=(22721, 7.2, 1.4))),
    'horn_truck_1': ('shot', [(174819, 2.56, 1.24)], H(cls='horn', hp=150)), 'horn_truck_2': ('shot', [(425848, 1.95, 1.2)], H(cls='horn', hp=150)), 'horn_metro': ('shot', [(620296, 19.75, 1.5)], H(cls='horn', hp=250, gate=14, noise=(620296, 16, 2))),
    'reverse_1': ('shot', [(197166, 0, 3.15)], H(cls='horn')), 'reverse_2': ('made', [], H(cls='horn', make='tune')),
    # --- bridges: expansion joints under wheels heard from below (car, two-wheeler, bus), wind in the stays, a train far off at night ---
    'joint_1': ('made', [(267921, .13, .7)], H(cls='hit', make='joint', gap=.2, low=420)), 'joint_2': ('made', [(267921, 2.1, .7)], H(cls='hit', make='joint', gap=.11, low=600)), 'joint_3': ('made', [(267921, 4.33, .8)], H(cls='hit', make='joint', gap=.5, low=260)),
    'wind_stay': ('made', [], H(cls='wind', make='stay', loop=1)), 'train_far': ('made', [(248229, 3.2, 3.4)], H(cls='metro', make='train', fade=(.15, 1.5))),
    # --- metro at a station: Delhi Metro recordings (the same kind of train; none from Hyderabad found), chime rebuilt from its measured notes, motor synthesised ---
    'metro_brake': ('shot', [(620296, 45.7, 4.7)], H(cls='metro', hp=700, fade=(.25, .9))), 'metro_doors': ('shot', [(620293, 31.35, 2.5)], H(cls='door', hp=220, fade=(.06, .5))),
    'metro_chime': ('made', [], H(cls='bell', make='chime')), 'metro_stand': ('loop', [(620300, 37.4, 7.4)], H(cls='metro', hp=110)), 'metro_motor': ('made', [], H(cls='metro', make='motor', loop=1)),
    # --- bus and metro bodies ---
    'air_brake_1': ('shot', [(87316, 1.36, 1.62)], H(cls='door', hp=500)), 'air_brake_2': ('shot', [(133050, 11.48, .62)], H(cls='door', hp=900, gate=10, noise=(133050, 10.7, .6))),
    'bus_door_1': ('shot', [(379373, 1.35, 1.7)], H(cls='door', hp=250, gate=10, noise=(379373, .2, 1))), 'bus_door_2': ('shot', [(379373, 8.2, 2)], H(cls='door', hp=250, gate=10, noise=(379373, .2, 1))),
    # --- bicycle ---
    'bike_freewheel': ('loop', [(218302, 25, 9)], H(cls='machine', hp=700, clicks=1)), 'bike_chain': ('loop', [(156193, .9, 2.6)], H(cls='machine', hp=350, tilt=2)),
    'tyre_road': ('loop', [(193399, 7.4, 5)], H(cls='tyre', hp=160)), 'tyre_gravel': ('loop', [(218301, 7.5, 7)], H(cls='tyre', hp=140)), 'tyre_wet': ('loop', [(34067, .2, 8.6)], H(cls='tyre', hp=1100)),
    'bike_squeal': ('loop', [(104026, .3, .68)], H(cls='tyre', hp=600)), 'tyre_skid': ('loop', [(185346, .12, .72)], H(cls='tyre', hp=250)), 'wind_ride': ('made', [], H(cls='wind', make='wind', loop=1)),
    'bell_1': ('shot', [(383594, .02, 1.6)], H(cls='bell', hp=400)), 'bell_2': ('shot', [(434818, .22, 1.4)], H(cls='bell', hp=400)), 'bell_3': ('shot', [(210269, 1.82, 1)], H(cls='bell', hp=700)),
    'crash_1': ('shot', [(78483, .22, 1.7)], H(cls='hit', hp=60)), 'crash_2': ('shot', [(78483, 3.76, .85)], H(cls='hit', hp=60)), 'crash_3': ('shot', [(187136, .33, .63)], H(cls='hit', hp=50, add=(267916, .15, .8, -4))),
    'blast_1': ('made', [(17908, 5.34, .8)], H(cls='hit', make='blast', bits=9, hp=24, fade=(.001, .9))), 'blast_2': ('made', [(17908, 5.34, .8)], H(cls='hit', make='blast', bits=6, hp=24, fade=(.001, .9))), 'fire': ('made', [], H(cls='kitchen', make='fire', loop=1)),
    'hit_metal': ('shot', [(17908, 5.34, .8)], H(cls='hit', hp=180)), 'fall_1': ('shot', [(346692, .45, .4)], H(cls='hit', hp=45)), 'fall_2': ('shot', [(346695, .6, .36)], H(cls='hit', hp=45)),
    'bump_soft_1': ('shot', [(267921, .13, .5)], H(cls='hit', hp=45)), 'bump_soft_2': ('shot', [(267921, 2.1, .5)], H(cls='hit', hp=45)), 'bump_hard': ('shot', [(267916, .15, .9)], H(cls='hit', hp=50)),
    'gear': ('shot', [(267915, .3, .3)], H(cls='ui', hp=200)), 'start_auto': ('shot', [(273961, .2, 4)], H(cls='horn', hp=80)), 'start_bullet': ('shot', [(274962, .3, 3.2)], H(cls='horn', hp=40)), 'start_scooter': ('shot', [(133731, .3, 3)], H(cls='horn', hp=70)),
    # --- blows with the fist, cries of pain, screams (short sounds without words) ---
    **{f'punch_{i+1}': ('shot', [(208791, t - .02, .34)], H(cls='hit', hp=50)) for i, t in enumerate((.42, 1.70, 2.75, 4.03))}, 'whoosh': ('shot', [(60013, 0, .4)], H(cls='step', hp=120)),
    **{f'pain_m_{k+1}': ('shot', [(i, max(0, t - .01), n + .04)], H(cls='voice', hp=90)) for k, (i, t, n) in enumerate(((342230, .11, .36), (743351, .02, .48), (743350, .04, .49), (464486, .08, .29), (547209, .01, .21), (218895, 0, .43)))},
    **{f'pain_f_{k+1}': ('shot', [(i, max(0, t - .01), n + .04)], H(cls='voice', hp=140)) for k, (i, t, n) in enumerate(((796094, .05, .22), (203976, .01, .59), (242680, .04, .37), (242662, .04, .80)))},
    **{f'scream_f_{k+1}': ('shot', [(i, max(0, t - .01), n + .05)], H(cls='voice', hp=180)) for k, (i, t, n) in enumerate(((241573, .16, .52), (208893, 1.20, .85), (9433, .73, .71), (9435, 2.70, .64)))},
    'scream_m_1': ('shot', [(163728, .23, .98)], H(cls='voice', hp=110)), 'scream_m_2': ('shot', [(9432, .53, 1.1)], H(cls='voice', hp=110)), 'scream_m_3': ('shot', [(347337, 9.95, .9)], H(cls='voice', hp=90)),
    'panic_1': ('shot', [(30276, .92, .93)], H(cls='voice', hp=140)), 'panic_2': ('shot', [(30277, .59, .82)], H(cls='voice', hp=140)), 'panic_3': ('shot', [(220817, .05, 1.57)], H(cls='voice', hp=140)),
    # --- people, dogs, birds ---
    **{f'step_{i+1}': ('shot', [(273104, t, .5)], H(cls='step', hp=90)) for i, t in enumerate((3.6, 4.0, 6.2, 8.75))},
    **{f'step_soil_{i+1}': ('shot', [(321543, t, .42)], H(cls='step', hp=90)) for i, t in enumerate((14.27, 14.92, 16.1))},
    'crowd': ('loop', [(423510, 58, 12)], H(cls='crowd', hp=160, add=[(423510, 20, 12, -2), (409092, 20, 12, -4)])),
    'dog_1': ('shot', [(116400, 0, 1.75)], H(cls='dog', hp=200)), 'dog_2': ('shot', [(116400, 5.1, 1.5)], H(cls='dog', hp=200)), 'dog_3': ('shot', [(196127, 5.7, 1.7)], H(cls='dog', hp=250)), 'dog_4': ('shot', [(116400, 18, 1.6)], H(cls='dog', hp=200)),
    'bird_koel_1': ('made', [(460466, 0, 7.8)], H(cls='bird', make='koel', hp=700)), 'bird_koel_2': ('shot', [(460466, 2.05, .95)], H(cls='bird', hp=700)),
    'bird_evening_1': ('shot', [(564637, 28, 3)], H(cls='bird', hp=900, gate=14, noise=(564637, 57, 2))), 'bird_evening_2': ('shot', [(519488, 21, 3)], H(cls='bird', hp=900, gate=14, noise=(519488, 16, 3))),
    'bird_myna_1': ('shot', [(338173, .3, 4.4)], H(cls='bird', hp=1500)), 'bird_myna_2': ('shot', [(362211, 25, 4)], H(cls='bird', hp=1300)), 'bird_crow_1': ('shot', [(249567, 3.6, 2.4)], H(cls='bird', hp=450, gate=10, noise=(249567, 12.5, 1))),
    'bird_crow_2': ('shot', [(249567, 14, 3.4)], H(cls='bird', hp=450, gate=10, noise=(249567, 12.5, 1))), 'bird_crow_3': ('shot', [(249567, 28.7, 1.9)], H(cls='bird', hp=450, gate=10, noise=(249567, 12.5, 1))), 'bird_crow_4': ('shot', [(136259, 6.35, 1.75)], H(cls='bird', hp=500)), 'bird_crow_5': ('shot', [(136259, 11.95, 1.75)], H(cls='bird', hp=500)), 'bird_crow_6': ('shot', [(136259, 20.7, 2.2)], H(cls='bird', hp=500)),
    'bird_water_1': ('shot', [(31578, 1.2, 4.2)], H(cls='bird', hp=700, gate=12, noise=(31578, 13.2, 1.2))), 'bird_water_2': ('shot', [(98642, .06, .4)], H(cls='bird', hp=900)), 'bird_water_3': ('shot', [(31578, 9.85, 1.3)], H(cls='bird', hp=700, gate=12, noise=(31578, 13.2, 1.2))),
    'bird_kite_1': ('shot', [(33194, 1.35, 1)], H(cls='bird', hp=1200)), 'bird_kite_2': ('shot', [(33194, 3.15, 2)], H(cls='bird', hp=1200)), 'bird_parakeet_1': ('shot', [(395617, 9.2, 2.9)], H(cls='bird', hp=1700)), 'bird_parakeet_2': ('shot', [(395617, 14.5, 2.5)], H(cls='bird', hp=1700)),
    # --- places ---
    'temple_bell_1': ('shot', [(466652, .48, 4.6)], H(cls='temple', hp=420)), 'temple_bell_2': ('shot', [(466652, 13.48, 4.6)], H(cls='temple', hp=420, gate=10, noise=(466652, 10, 2))), 'azaan': ('shot', [(462739, .2, 83.8)], H(cls='azaan', hp=250, gate=6, fade=(1.5, 3))),
    'site_mixer': ('loop', [(323783, 2, 9)], H(cls='machine', hp=60)), 'site_hammer_1': ('shot', [(17908, 1.36, 1.75)], H(cls='site', hp=120)), 'site_hammer_2': ('shot', [(17908, 1.82, 1.2)], H(cls='site', hp=120)),
    'site_drill_1': ('shot', [(42937, .1, 7.4)], H(cls='site', hp=200)), 'site_drill_2': ('shot', [(98859, 5.9, 2)], H(cls='site', hp=120)), 'site_drill_3': ('shot', [(98859, 10, 5)], H(cls='site', hp=120, fade=(.01, .2))),
    # --- the places of 25 December: big building sites, substation, coolers, fountains ---
    'site_steel_1': ('shot', [(207758, 1.29, 3.75)], H(cls='site', hp=140, fade=(.004, .7))), 'site_steel_2': ('shot', [(207758, 9.14, 5.2)], H(cls='site', hp=140, fade=(.004, .7))), 'site_bars': ('shot', [(581593, 0, 1.35)], H(cls='site', hp=120)),
    'site_crane': ('made', [], H(cls='metro', make='crane')), 'hum': ('loop', [(566563, 4, 6.5)], H(cls='machine', hp=60)), 'cooler': ('loop', [(274546, 30, 9.6)], H(cls='machine', hp=45)), 'fountain': ('loop', [(525220, 6, 14.6)], H(cls='water', hp=110)),
    'tea_pour': ('shot', [(395615, 5.6, 6.4)], H(cls='kitchen', hp=250)), 'cup_1': ('shot', [(50114, 0, .6)], H(cls='kitchen', hp=500)), 'cup_2': ('shot', [(395615, 13.38, .4)], H(cls='kitchen', hp=400)), 'stove': ('loop', [(24223, 5, 9)], H(cls='kitchen', hp=250)),
    'cooker': ('shot', [(462922, 12, 3.6)], H(cls='kitchen', hp=900, fade=(.25, .9))),
    'shutter_1': ('shot', [(403546, .3, 2.05)], H(cls='site', hp=60)), 'shutter_2': ('shot', [(403546, 3.72, 1.9)], H(cls='site', hp=60)),
    # --- weather ---
    'thunder_near_1': ('shot', [(2689, .45, 8)], H(cls='thunder', hp=28, fade=(.003, 2.5))), 'thunder_near_2': ('shot', [(484196, 5.68, 7.8)], H(cls='thunder', hp=28, fade=(.003, 2.5))), 'thunder_far_1': ('shot', [(18045, 2.2, 8.5)], H(cls='thunder', hp=28, fade=(.05, 2.5))), 'thunder_far_2': ('shot', [(484193, 49, 9)], H(cls='thunder', hp=28, fade=(.3, 2.5))),
    'splash_1': ('shot', [(398038, .02, .52)], H(cls='water', hp=120)), 'splash_2': ('shot', [(166953, 0, .7)], H(cls='water', hp=120)),
    'wings': ('shot', [(24639, 0, 3)], H(cls='bird', hp=180, snap=1)),
    # --- interface: small struck-bar tones made here (MIDI notes, seconds apart); quiet, warm, no melody that tires ---
    **{f'ui_{k}': ('made', [], H(cls='ui', make='bars', notes=n, gap=g)) for k, n, g in (('count', [69], .1), ('go', [81, 81.05], .02), ('yes', [76, 81], .07), ('no', [64, 60], .09), ('near', [74, 74], .13), ('gate', [79], .1), ('find', [76, 83, 88], .06), ('done', [69, 73, 76, 81], .08), ('award', [69, 73, 76, 81, 85, 88], .1), ('fail', [67, 63, 58], .14))},
    'ui': ('shot', [(113218, .19, .16)], H(cls='ui', hp=200)), 'ui_move': ('shot', [(330075, 0, .06)], H(cls='ui', hp=200)), 'ui_ok': ('shot', [(249931, .7, .2)], H(cls='ui', hp=200)), 'ui_place': ('shot', [(323129, 0, .66)], H(cls='ui', hp=500, fade=(.001, .3))),
}
