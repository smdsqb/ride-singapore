"""The cinemas. Cine Town itself is missing from the footprint sources: its outline
is the one measured from two pictures (see the landmark's facts). The hotel beside
it is OpenStreetMap way 1598059420.
"""
import json
from pathlib import Path
from shapely import Polygon
from geo import ROOT

SITE = json.loads(Path(ROOT,'src/districts/miyapur/landmarks/cine-town/site.json').read_text())


def repair(bs):
    rings = [('gCineTown', Polygon(SITE['building'])), ('w1598059420', Polygon(SITE['hotel']))]
    result = [b for b in bs if not any(p.intersection(b['poly']).area > b['poly'].area*.49 for _,p in rings)]
    for key, p in rings:
        result.append(dict(id=key,src='dossier',tags={},part=False,poly=p,n=None))
    return result


def reserved(x,z):
    if -944<x<-863 and -75<z<-8 and x < -892-.56*z: return True
    return -77<z<-19 and abs(x+240.3-.281*(z+46.45))<18.68


def grounds(layer):
    layer('plaza',Polygon(SITE['building']).buffer(10).intersection(
        Polygon([(-943,-68),(-860,-72),(-902,-6),(-940,-6)])))
    # Sai Ranga's yard is stained concrete in its own photo.
    layer('concrete',Polygon([(-238.6,-77.6),(-216.4,-23.6),(-250.2,-16.4),(-265.8,-68.2)]).buffer(.4))


def furniture(t):
    for x,z,k,h,r in [
        (-891.14,-21.3,'tea_stall',121,1.72),(-894.6,-16,'banana_table',119,1.34),
        (-880.53,-38.8,'cycle_stand',120,1.66),(-878,-43.2,'bin_pair',118,.59),
        (-897,-10.7,'auto_stand',121,.38),(-887.33,-26.07,'lamp_lane',30,.3),
        (-874.59,-49.26,'lamp_lane',30,.32),(-902.26,-8.2,'mirchi_cart',137,1.51)
    ]: t.add(k,x,z,h,r,hand=True)


def plants(g):
    for x,z,k,s in [
        (-884.23,-32.12,'potareca',1),(-895.88,-17.74,'foxtail',1.056),
        (-902.55,-10.79,'foxtail',.889),(-876.91,-48.71,'foxtail',1.128),
        (-871.79,-54,'foxtail',.961),(-889,-22.9,'potcroton',1.01)
    ]: g.plant(k,x,z,s,hand=True)
