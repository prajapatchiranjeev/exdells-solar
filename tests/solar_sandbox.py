"""Run with python tests/solar_sandbox.py path/to/isolated/solar_modules."""
import sys
from pathlib import Path
from datetime import datetime, timedelta
from streamlit.testing.v1 import AppTest
folder=Path(sys.argv[1]).resolve()
sys.path.insert(0,str(folder.parent))
from importlib import import_module
rules=import_module(folder.name+'.solar_rules')
now=datetime(2026,12,16,12,tzinfo=rules.IST)
desk=rules.fixtures(now)
r=desk["rows"][0]
team={n:dict(active=True,available=True,verified=True,role="Telecaller") for n in rules.ROSTER}
team[rules.ROSTER[0]]["active"]=False
team[rules.ROSTER[1]]["available"]=False
team[rules.ROSTER[2]]["verified"]=False
assert rules.eligible(team)==list(rules.ROSTER[3:])
assert not rules.assign(desk,r,team,"Round robin",1,"Telecaller")
assert rules.assign(desk,r,team,"Round robin",1,"Manager")
assert r["owner"]==rules.ROSTER[3]
assert rules.assign(desk,r,team,"Manual",1,"Manager",rules.ROSTER[4])
assert len(r["history"])==2
r["owner"]=None
assert rules.assign(desk,r,team,"Workload",1,"Admin") and r["owner"]==rules.ROSTER[4]
assert rules.business(now.replace(day=19,hour=20),(9,18))==now.replace(day=21,hour=9)
assert len(rules.tasks([r,r],now))==len(rules.tasks([r],now))
assert rules.score("Quotation",False)=="HOT" and rules.score("Discuss options",True)=="WARM"
assert rules.score("General information",True)=="COLD"
m=rules.MockProvider()
variant=("Acknowledgement","English")
a=desk["rows"][1]
assert not m.submit(desk,a,variant,1,True)
desk["approved"].add(variant)
assert not m.submit(desk,r,variant,1,True)
assert not m.submit(desk,a,variant,1,False)
assert m.submit(desk,a,variant,1,True)
assert not m.submit(desk,a,variant,1,True)
a["stopped"]=True
assert not rules.tasks([a],now)
a["messages"].clear()
assert not m.submit(desk,a,variant,1,True)
for role,status,metrics in [("Manager","active",16),("Telecaller","active",0),("Accounts","active",0),("Admin","inactive",0)]:
    source=f"import streamlit as st\nfrom {folder.name}.solar_desk import render\nrender(st,dict(id=42,role='{role}',status='{status}'))"
    app=AppTest.from_string(source).run(timeout=20)
    assert not app.exception and len(app.metric)==metrics
    if metrics:
        next(b for b in app.button if b.label=="Simulate assignment").click().run()
        assert not app.exception and app.metric[9].value=="0"
    elif role!="Telecaller":
        assert app.error and not app.button
print("PASS synthetic roles, assignment, queue, business hours, scoring, approval, duplicate and opt-out")
