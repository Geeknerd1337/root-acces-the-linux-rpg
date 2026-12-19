from hardware import ink, dark, key, lip, gold, slot
from kit import *
wood = paint("Walnut","845034",.47)
edge = paint("Oak","513425",.51)
steel = paint("Enamel","293133",.37,.45)
wall = paint("Plaster","4d535a",.92)
paper = paint("Paper","eadaba",.86)
card = paint("Kraft","b9824d",.84)
red = paint("Oxide","923726")
blue = paint("Ocean","284459")
green = paint("Moss","365348")
brass = paint("Brass","c18f4e",.32,.67)
linen = paint("Linen","57616b",.89)
asset("Desk")
box("Top",wood,(0,-.028,-.05),(1.965,.056,1.162),.014,4)
box("Bullnose",edge,(0,-.038,.523),(1.953,.025,.018),.006)
for x in [-.83,.83]:
    box("Pedestal",edge,(x,-.394,-.05),(.26,.69,1.046),.009)
    for i in range(4):
        box("Drawer",wood,(x,-.15-.165*i,.49),(.253,.153,.038),.005)
        box("Handle",steel,(x,-.124-.165*i,.52),(.106,.017,.03),.005)

asset("Lamp",(-.54,0,-.028))
disc("Foot",dark,(-.094,.009,-.097),.123,.017)
lathe("Base",steel,(-.094,0,-.097),[(.122,.013),(.123,.022),(.114,.032),(.049,.042),(.034,.047),(0,.047)])
disc("Toggle",brass,(-.084,.049,-.032),.012,.02)
for dz in [-.024,.024]:
    for dx in [-.014,.014]:
        wire("Fork",steel,[(-.094+dx,.044,-.097+dz),(-.228+dx,.353,-.2+dz),(-.089+dx,.638,-.066+dz)],.006,False)
for x,y,z in [(-.094,.054,-.097),(-.228,.353,-.2),(-.089,.638,-.066)]:
    disc("Hinge",steel,(x,y,z),.032,.061,True)
    disc("Cap",brass,(x,y,z+.031),.014,.01,True)
wire("Lead",dark,[(0,.632,0),(-.129,.683,-.086),(-.263,.336,-.223),(-.17,.028,-.218),(-.332,.006,-.683)])
wire("Neck",brass,[(-.089,.638,-.066),(0,.648,0),(0,.57,0)],.018)
lathe("Bell",steel,(0,.454,0),[(.147,0),(.149,.009),(.136,.048),(.115,.09),(.092,.115),(.058,.13),(.057,.164),(.045,.18),(0,.18)],48)
lathe("Reflector",paper,(0,.454,0),[(0,.122),(.055,.121),(.082,.107),(.107,.08),(.131,.041),(.145,0)],48)
lathe("Rolling",brass,(0,.454,0),[(.144,.006),(.143,-.002),(.147,-.006),(.151,-.002),(.15,.006)],48)

asset("Manual",(-.45,0,.29),.14)
box("Back",red,(0,.003,0),(.23,.006,.29),.003)
box("Block",paper,(.003,.021,0),(.22,.033,.28),.003)
for i in range(8):
    box("Signature",lip,(.003,.007+i*.0038,0),(.2203,.00035,.2804),0)
box("Front",paper,(0,.04,0),(.23,.006,.29),.002)
box("Spine",red,(-.106,.022,0),(.02,.045,.291),.004)
for z in [-.125,.1]:
    box("Keyline",ink,(.01,.0434,z),(.18,.0007,.002),0)
text("ATLAS    /    TECHNICAL PUBLICATIONS",ink,(.009,.0436,-.111),.009,True)
text("Operator's",ink,(.001,.0436,-.063),.035,True)
text("Handbook",ink,(.001,.0436,-.031),.035,True)
box("Plate",red,(.009,.0436,.039),(.182,.001,.093),0)
for i in range(6):
    box("Logo",paper,(.009,.0443,.008+i*.012),(.008+i*.015,.0004,.008),0)
text("FM 40-01                 SERIES 4000",ink,(.01,.0437,.116),.011,True)
box("Ribbon",red,(.077,.02,.151),(.016,.001,.032),0)

asset("Coffee",(.581,0,.354),.15)
ceramic=paint("Stoneware","355159",.23)
disc("Coaster",edge,(0,.004,0),.073,.008)
lathe("Cup",ceramic,(0,.008,0),[(0,0),(.046,0),(.051,.006),(.055,.122),(.053,.125),(.05,.123),(.046,.013),(0,.013)],48)
wire("Handle",ceramic,[(.047,.106,0),(.093,.091,0),(.088,.047,0),(.047,.032,0)],.01)
disc("Coffee",paint("Coffee","301a0f",.21),(0,.11,0),.049,.003)
for i,letter in enumerate("ATLAS"):
    a=(i-2)*.232
    text(letter,paper,(.0538*sin(a),.071,.0538*cos(a)),.017).rotation_euler.z=a
asset("Media",(-.71,0,.28),-.12)
for j in range(2):
    x=j*.023
    y=.005+j*.008
    box("Disk",ink,(x,y,0),(.094,.008,.096),.003)
    box("Shutter",lip,(x,y+.004,-.032),(.048,.002,.031))
    box("Sticker",paper,(x,y+.004,.017),(.073,.001,.05),0)
    text("BOOT  /  03",ink,(x,y+.0047,.012),.011,True)
    box("Stripe",red,(x,y+.0047,.032),(.073,.001,.005),0)
box("Adapter",dark,(-.057,.021,-.138),(.087,.04,.078),.007)
for x in [-.066,-.046]:
    box("Pin",brass,(x,.048,-.14),(.006,.023,.012))
wire("Cord",dark,[(-.054,.022,-.163),(-.127,.006,-.178),(-.111,.006,-.01),(-.055,.004,.093),(.053,.005,.092)],.003)

asset("Parcel",(1.185,0,.04),-.095)
for i in [-1,1]:
    box("Side",card,(i*.198,.122,0),(.008,.244,.34))
    box("End",card,(0,.122,i*.166),(.393,.244,.008))
box("Base",card,(0,.008,0),(.397,.014,.334))
box("Label",paper,(-.075,.141,.171),(.19,.126,.001),0)
text("ATLAS     /     PARTS",ink,(-.076,.18,.172),.017)
text("FIELD SERVICE     04",ink,(-.076,.146,.172),.012)
for i in range(33):
    box("Barcode",ink,(-.15+i*.004,.11,.172),(.001+.0008*(i%3),.027,.001),0)
text("THIS SIDE UP",ink,(.108,.177,.171),.019)
text("FRAGILE",red,(.103,.13,.171),.032)
asset("Packing",(1.185,0,.04),-.095)
for i in [-1,1]:
    box("Flap",card,(0,.248,i*.086),(.405,.007,.169))
box("Tape",edge,(0,.252,0),(.404,.002,.058),0)
asset("Spares",(1.185,0,.04),-.095)
box("Packing",paper,(0,.096,0),(.378,.17,.31),.01)
for i in [-1,1]:
    flap=box("Flap",card,(0,.28,i*.246),(.405,.007,.169))
    flap.rotation_euler.x=-i*.42
box("Tools",blue,(-.063,.211,0),(.18,.057,.227),.009)
text("ATLAS",paper,(-.064,.24,-.039),.041,True)
text("SERVICE  /  KIT",paper,(-.064,.24,.018),.018,True)
for r in [.044,.037,.03,.023]:
    lathe("Cord",dark,(.112,.20,0),[(r-.003,0),(r,.002),(r,.028),(r-.003,.032),(r-.006,.028),(r-.006,0)])
box("Strap",card,(.111,.234,.032),(.017,.006,.036))

asset("Room")
box("Plaster",wall,(0,.64,-1.53),(5,3,.06))
box("Floor",edge,(0,-.79,0),(5,.1,5))
for x in [-2.31,2.31]:
    box("Wall",wall,(x,.64,0),(.08,3,5))
box("Cabinet",edge,(1.254,-.371,-.06),(.541,.738,.96),.009)
box("Top",wood,(1.254,-.0235,-.06),(.54,.047,.98),.006)
asset("Window",(.901,.598,-1.35))
for x in [-.808,0,.808]:
    box("Stile",edge,(x,0,0),(.062,1.312,.123),.005)
for y in [-.645,0,.645]:
    box("Rail",edge,(0,y,0),(1.69,.06,.108),.004)
box("Sill",wood,(0,-.678,.068),(1.817,.078,.26),.009)
for i in range(11):
    box("Blind",steel,(0,.712-i*.047,.123),(1.774,.01,.064),.003).rotation_euler.x=.34
for x in [-.71,.71,.04]:
    wire("Pull",lip,[(x,.752,.152),(x,.176,.152)],.003)
asset("Bookcase",(-1.32,0,-.57),.45)
for x in [-.462,.462]:
    box("Side",edge,(x,.318,0),(.044,2.1,.376),.005)
for i in range(6):
    box("Shelf",wood,(0,-.624+i*.39,0),(.914,.035,.372),.004)
for i,name in enumerate(["DEVICES","LOW LEVEL C","OPERATIONS","ROUTING","OS DESIGN","COMPILERS","GRAPHICS","REFERENCE"]):
    x=-.39+i*.067
    h=.26+(i*19%8)*.01
    box("Hardback",[red,blue,green,ink,lip][i%5],(x,.175+h/2,.008),(.065,h,.281),.004)
    for y in [.2,.186+h-.034]:
        box("Foil",brass,(x,y,.149),(.063,.005,.001),0)
    text(name,paper,(x,.17+h/2,.15),.016).rotation_euler.y=pi/2
for i in range(3):
    box("Archive",blue,(.231,-.159+i*.1,0),(.36,.094,.317),.006)
    box("Label",paper,(.231,-.159+i*.1,.16),(.11,.04,.002))
box("Receiver",ink,(.251,.269,0),(.343,.187,.3),.01)
for i in range(2):
    disc("Dial",lip,(.154+i*.19,.251,.161),.031,.021,True)
box("Band",brass,(.25,.311,.15),(.289,.021,.003))
asset("Seat",(1.62,0,-.68))
box("Bench",wood,(0,-.534,0),(1.236,.404,1.04),.02)
box("Cushion",linen,(0,-.26,0),(1.24,.171,1.04),.077,5)
box("Pillow",linen,(.23,-.102,0),(.568,.209,.686),.089,5).rotation_euler.z=.19
asset("WallArt",(-2.244,.43,-.06),pi/2)
box("Frame",edge,(0,0,0),(.926,.727,.032),.008)
box("Mat",paper,(0,0,.017),(.875,.677,.003))
asset("WallRack",(2.235,.39,-.10),-pi/2)
for y in [-.19,.17]:
    box("Rail",wood,(0,y,.079),(1.1,.035,.194),.005)
    for x in [-.347,.347]:
        box("Bracket",steel,(x,y-.086,.012),(.03,.18,.036))
        wire("Brace",steel,[(x,y-.173,.024),(x,y-.018,.16)],.008,False)
for i in range(8):
    x=-.453+i*.059
    box("Case",blue if i%2 else ink,(x,.293,.085),(.056,.21,.156),.003)
    box("Label",paper,(x,.32,.165),(.045,.087,.002))
    box("Flag",red,(x,.276,.166),(.046,.017,.003))
for i in range(2):
    box("Carton",card,(.226,-.11+.115*i,.104),(.482,.111,.204),.004)
    box("Label",paper,(.241,-.111+.115*i,.207),(.155,.044,.003))
asset("Pinboard",(-.58,.627,-1.435))
box("Frame",edge,(0,0,0),(1.02,.783,.045),.009)
box("Cork",card,(0,0,.023),(.95,.717,.011))
for x,y,a in [(-.29,.116,.12),(-.026,.14,-.09),(.246,-.043,.162),(-.12,-.153,.04)]:
    box("Note",paper,(x,y,.033),(.214,.28,.002)).rotation_euler.y=a
    disc("Pin",red,(x,y+.122,.041),.01,.012,True)
    for i in range(6):
        box("Type",lip,(x,y+.067-.024*i,.037),(.144 if i%2 else .123,.005,.001),0)
