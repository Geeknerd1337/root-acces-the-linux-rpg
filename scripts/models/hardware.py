from kit import *

abs = paint("ABS_Aged","c3bca5",.48)
lip = paint("ABS_Edge","888471",.56)
key = paint("ABS_Ivory","e2dbc3",.58)
dark = paint("Rubber","19191a",.84)
slot = paint("Recess","09090a",.82)
ink = paint("Graphite","353637",.55)
gold = paint("Copper","de893d",.39,.45)
led = paint("Lens","574c29",.31)
glass = paint("Glass","141b20",.17,.14)

asset("Monitor",(-.04,0,-.054))
disc("Swivel",lip,(0,.023,-.04),.174,.043)
disc("Turntable",dark,(0,.047,-.04),.155,.009)
box("Stand",abs,(0,.061,-.041),(.329,.038,.283),.011,3)
box("Tube",lip,(0,.29,-.142),(.425,.369,.255),.045,5)
box("Casing",abs,(0,.29,-.025),(.496,.431,.253),.03,5)
box("Join",ink,(0,.29,.099),(.496,.429,.03),.012,3)
box("Fascia",abs,(0,.29,.129),(.504,.435,.065),.019,5)
box("Rebate",lip,(0,.303,.163),(.449,.35,.017),.008,4)
box("Gasket",ink,(0,.303,.172),(.432,.332,.015),.007,4)
box("Tube glass",glass,(0,.303,.178),(.418,.318,.012),.005,4)
for side in [-1,1]:
    for i in range(19):
        box("Vent",ink,(side*.248,.39,.054-i*.009),(.001,.094,.004),0)
for side in [-1,1]:
    for i in range(13):
        box("Vent",ink,(side*(.216-i*.007),.505,-.031),(.003,.001,.115),0)
box("Badge",ink,(-.172,.102,.162),(.102,.025,.004),.001)
text("A T L A S",key,(-.172,.102,.1642),.018)
text("Vision  17",ink,(-.07,.101,.162),.012)
for i in range(4):
    disc("Trim",lip,(.059+i*.024,.102,.163),.008,.006,True)
    disc("Trim",key,(.059+i*.024,.102,.167),.0059,.005,True)
disc("I/O",ink,(.203,.104,.162),.017,.008,True)
disc("Switch",abs,(.203,.104,.168),.014,.011,True)
text("I",ink,(.203,.104,.174),.012)
box("Lens",led,(.164,.105,.163),(.014,.006,.005))
asset("Tower",(.51,0,-.08))
box("Steel",lip,(0,.266,-.029),(.219,.511,.393),.007,3)
for x in [-.08,.08]:
    for z in [-.18,.18]:
        disc("Foot",dark,(x,.006,z),.021,.013)
box("Seam",ink,(0,.266,.17),(.219,.51,.008))
box("Face",abs,(0,.266,.2),(.224,.515,.058),.012,4)
for i in range(3):
    y=.481-i*.046
    box("Bay",ink,(0,y,.23),(.18,.044,.004))
    box("Plate",key if not i else abs,(0,y,.232),(.176,.041,.006))
box("Disc tray",lip,(0,.486,.236),(.154,.022,.003))
box("Door",abs,(0,.486,.238),(.151,.019,.003))
text("ATLAS    /    CD-ROM      32x",ink,(0,.486,.24),.009)
disc("Socket",slot,(-.068,.467,.235),.003,.003,True)
box("Eject",lip,(.059,.467,.236),(.028,.008,.004))
box("FDD",lip,(0,.338,.23),(.147,.037,.006))
box("Slot",slot,(0,.342,.234),(.115,.008,.003))
box("Eject",key,(.046,.328,.234),(.02,.009,.006))
box("Badge",ink,(-.049,.268,.231),(.074,.045,.005))
text("A T L A S",key,(-.049,.275,.234),.013)
text("S E R I E S   4 0 0 0",gold,(-.049,.26,.234),.006)
disc("Gasket",ink,(.055,.269,.23),.026,.008,True)
disc("Power",abs,(.055,.269,.237),.022,.014,True)
text("I / O",ink,(.055,.269,.2441),.01)
for i in range(13):
    box("Louvre",ink,(0,.05+i*.011,.229),(.155,.005,.003))
    box("Ridge",lip,(0,.052+i*.011,.231),(.156,.003,.004))
for i in range(16):
    box("Side",ink,(-.11,.412,.098-i*.014),(.001,.072,.006),0)
for x in [-.36,.274]:
    asset("SpeakerL" if x<0 else "SpeakerR",(x,0,.012),.165 if x<0 else -.165)
    box("Cabinet",abs,(0,.115,0),(.109,.23,.128),.013,4)
    box("Cloth",ink,(0,.132,.063),(.094,.172,.012),.006,3)
    for y,r in [(.102,.037),(.175,.02)]:
        disc("Surround",dark,(0,y,.069),r,.006,True)
        disc("Paper",ink,(0,y,.072),r*.74,.004,True)
        disc("Cap",dark,(0,y,.074),r*.41,.004,True)
    disc("Gain",lip,(.024,.025,.066),.01,.013,True)
    text("ATLAS",ink,(-.017,.025,.0645),.01)

asset("Keyboard",(-.023,0,.339),-.04)
box("Deck",abs,(0,.017,0),(.48,.031,.18),.009,3)
box("Well",dark,(0,.032,.006),(.454,.009,.145),.004)
for row,letters in enumerate(["1234567890-=", "QWERTYUIOP[]", "ASDFGHJKL;'", "ZXCVBNM,./"]):
    offset=[1,1.5,1.8,2.3][row]
    x=-.22
    y=-.032+row*.022
    for units,legend in [(offset,"")]+[(1,l) for l in letters]+[(14-offset-len(letters),"")]:
        xx=x+units*.0105
        box("Key",key if legend else lip,(xx,.043,y),(units*.021-.0015,.017,.02),.0014,1,.83)
        if legend:
            text(legend,ink,(xx,.0516,y),.008,True)
        x+=units*.021
for i in range(16):
    box("Function",lip if i else gold,(-.209+i*.021,.043,-.058),(.019,.017,.018),.001,1,.86)
for i in range(5):
    box("Modifier",key if i==2 else lip,(-.199+i*.034 if i<2 else -.078 if i==2 else .014+(i-3)*.034,.043,.056),(.15 if i==2 else .032,.017,.02),.001,1,.91)
for i in range(7):
    for j in range(5):
        if i<3 and (j==2 or j==3 and i!=1):continue
        box("Numeric",key if j and i<6 else lip,(.087+i*.021+(i>=3)*.004,.043,-.032+j*.022),(.019,.017,.02),.001,1,.85)
for x in [.16,.18,.2]:
    box("LED",led,(x,.037,-.06),(.009,.003,.004))
for i in range(12):
    text("F"+str(i+1),ink,(-.188+i*.021,.0516,-.058),.006,True)
for i in range(3):
    for j in range(3):
        text(str(7+i-j*3),ink,(.154+i*.021,.0516,-.01+j*.022),.007,True)
asset("Mouse",(.328,0,.347),-.13)
box("Fabric",paint("Felt","2f4349",.92),(0,.003,-.009),(.181,.006,.217),.003)
box("Heel",ink,(0,.017,0),(.076,.024,.125),.012,4)
box("Shell",abs,(0,.028,.005),(.079,.046,.12),.022,6,.89)
for x in [-.018,.018]:
    box("Click",key,(x,.04,-.038),(.034,.017,.046),.008,4)
text("ATLAS",ink,(0,.0513,.024),.01,True)
asset("Harness")
wire("Mouse",dark,[(.335,.024,.306),(.349,.006,.173),(.39,.006,.111),(.354,.006,-.321)])
wire("DIN",dark,[(.047,.021,.27),(.052,.005,.203),(.197,.01,.189),(.245,.007,-.32)])
for i in range(3):
    wire("Mains",dark,[(-.131+i*.04,.219,-.22),(-.129,.09,-.45),(.37+i*.054,.014,-.4),(.5,.19+i*.05,-.279)],.006)
