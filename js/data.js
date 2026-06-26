// HTBAH-Creator - Static Rule Data Database

const HTBAH_SKILLS = {
  "Handeln": [
    { name: "Nahkampf", desc: "Der Charakter kann im Nahkampf kämpfen und mit Nahkampfwaffen umgehen." },
    { name: "Fernkampf", desc: "Der Charakter kann gut mit Fernkampfwaffen umgehen." },
    { name: "Klettern", desc: "Der Charakter kann gut klettern und hohe Objekte erklimmen." },
    { name: "Schwimmen", desc: "Der Charakter kann gut schwimmen." },
    { name: "Reiten", desc: "Der Charakter kann unterschiedliche Reittiere reiten." },
    { name: "Fahrkünste", desc: "Der Charakter kann Kutschen, Autos, Raumschiffe und Boote steuern." },
    { name: "Musizieren (Instrument)", desc: "Der Charakter kann mit einem Instrument seiner Wahl auftreten und Musik machen." },
    { name: "Akrobatik", desc: "Der Charakter kann artistische Kunststücke und komplexe Turnübungen durchführen." },
    { name: "Tierdressur", desc: "Der Charakter kann Tiere dressieren und ihnen eingelernte Kommandos erteilen." },
    { name: "Schlösser knacken", desc: "Der Charakter ist gut darin, Schlösser von Türen oder Truhen aufzubrechen." },
    { name: "Heimlichkeit", desc: "Der Charakter kennt Möglichkeiten, sich in dunklen Ecken zu verbergen oder im Gedränge der Masse nicht aufzufallen." }
  ],
  "Wissen": [
    { name: "Religion", desc: "Der Charakter kennt sich mit Religion aus." },
    { name: "Sprachen", desc: "Der Charakter spricht pro 10 Fähigkeitspunkte in Sprachen eine weitere Sprache. Er kann zudem unbekannte Schriften entschlüsseln." },
    { name: "Geschichte", desc: "Der Charakter kennt sich mit Geschichte aus." },
    { name: "Politik", desc: "Der Charakter kennt sich mit Politik aus." },
    { name: "Medizin", desc: "Der Charakter kennt sich mit Medizin aus." },
    { name: "Arkane Kunde", desc: "Der Charakter kennt sich mit arkaner Kunde und Magie aus." },
    { name: "Naturwissenschaften und Mathematik", desc: "Der Charakter kennt sich mit Naturwissenschaften und Mathematik aus." },
    { name: "Technik", desc: "Der Charakter kennt sich mit Technik aus." },
    { name: "Biologie", desc: "Der Charakter kennt sich mit Flora und Fauna aus." },
    { name: "Spurenlesen", desc: "Der Charakter ist gut darin, Spuren zu lesen und daraus Schlüsse zu ziehen." },
    { name: "Wahrnehmung", desc: "Der Charakter nimmt seine Umgebung besonders scharf wahr und kann so Hinweise, Objekte oder Unstimmigkeiten entdecken." }
  ],
  "Soziales": [
    { name: "Überzeugen", desc: "Der Charakter kann andere Personen gut überzeugen, Informationen herauszugeben oder Aktionen durchzuführen." },
    { name: "Flirten", desc: "Der Charakter kann mit anderen Personen flirten und Komplimente machen." },
    { name: "Einschüchtern", desc: "Der Charakter ist gut darin, andere Personen einzuschüchtern und so an Informationen oder Gegenstände zu kommen." },
    { name: "Menschenkenntnis", desc: "Der Charakter kann aufgrund seiner Menschenkenntnis die Motive und Beweggründe anderer Personen einschätzen und erkennen." },
    { name: "Lügen", desc: "Der Charakter ist gut darin, anderen Personen unbemerkt Lügen zu erzählen." }
  ]
};

const HTBAH_SPELLS = {
  "Elementi": [
    { name: "Feuergeschoss", cost: 5, desc: "Schleudert ein Feuergeschoss dem anvisierten Feind entgegen, verursacht (1 + Charakterstufe)W10 Feuerschaden und 1W8 auf Feuerbrand (pro verbleibende Kampfrunde 4 Feuerschaden). Wasser löscht Feuerbrand." },
    { name: "Erdenpanzer", cost: 8, desc: "Zaubert eine Erdrüstung um sich und erhält für die nächsten (Charakterstufe + 1W8) Kampfrunden eine Schadensreduktion von -15." },
    { name: "Lebenswasser", cost: 9, desc: "Heilt das anvisierte Ziel um (1 + Charakterstufe)W10 Lebenspunkte und gibt zusätzlich für 1W8 Runden einen Regenerationsbonus von (3 + Charakterstufe) Lebenspunkten." },
    { name: "Luftstoß", cost: 12, desc: "Fügt dem anvisierten Ziel (1 + Charakterstufe)W10 Blitzschaden zu. Hat zudem eine 20%-Chance (1 - 20) alles in 10 Metern Richtung umzustoßen (umgestoßene Personen brauchen eine Kampfrunde zum Aufstehen)." },
    { name: "Steinelementar beschwören", cost: 40, desc: "Beschwört einen Steinelementar (Schaden: 1W10+7, 120 LP, 10 Rüstung, Nahkampfwert: 65), der im Kampf unterstützt. Hält für (1 + Charakterstufe) Minuten." },
    { name: "Waffe verzaubern", cost: 15, desc: "Verzaubert die anvisierte Waffe für 20 Kampfrunden und gibt ihr einen zusätzlichen Schadensbonus von (3 + Charakterstufe)." },
    { name: "Frostnova", cost: 27, desc: "Erzeugt eine Frostnova um sich herum. Fügt allen umstehenden Feinden (1 + Charakterstufe)W6 Schaden zu und friert diese für (Charakterstufe)W4 Runden am Standort ein." },
    { name: "Meteor", cost: 45, desc: "Ein Meteor schlägt am Gegner ein. Fügt allen Personen im Umkreis und dem Ziel (3 + Charakterstufe)W10 Schaden zu und hat eine 50%-Chance (1 - 50) alle getroffenen Gegner umzustoßen." },
    { name: "Steindolche", cost: 10, desc: "Der anvisierte Gegner wird von (1W4 + Charakterstufe) Steindolchen getroffen. Jeder Dolch fügt 1W8 Schaden zu." },
    { name: "Arkane Erneuerung", cost: 1, desc: "Der Zaubernde erhält einmalig am Tag 30% seiner maximalen Arkaneumpunkte zurück. Der Arkanfluch bleibt bestehen, falls beim Wirken nicht ausreichend Arkaneum für andere Zauber da war. CD: 1 Tag." }
  ],
  "Natura": [
    { name: "Wurzelfalle", cost: 7, desc: "Fügt dem anvisierten Gegner (Charakterstufe)W10 Naturschaden zu. Hält den Gegner für 1W8 Kampfrunden fest (fügt pro Kampfrunde 3 Naturschaden zu)." },
    { name: "Totemtier", cost: 20, desc: "Verwandlung in das gewählte Totemtier: +(Charakterstufe)W10 max LP, +10 Rüstung, +2W10 extra Schadenswürfel für 1W10+15 Kampfrunden. Kann als Tier nicht weiter zaubern (Rückverwandlung kostet eine Kampfrunde)." },
    { name: "Tiergespräch", cost: 4, desc: "Kommunikation mit einem Tier in Sichtweite für (10 + Charakterstufe) Minuten." },
    { name: "Lianenpeitsche", cost: 14, desc: "Erzeugt eine natürliche Waffe für 10 Kampfrunden. Fügt bei Treffer 4W10 in einer Linie zu (trifft bis zu 1+Charakterstufe Gegner). Ab Stufe 8: 15%-Chance auf Umstoßen." },
    { name: "Römps-Pötömpel", cost: 20, desc: "Lässt sehr große Kartoffeln (Pötömpel) in 4m Radius aus dem Boden wachsen. Personen werden umgestoßen, erleiden (Charakterstufe)W10 Schaden und müssen nächste Kampfrunde aufstehen. Kartoffeln sind essbar." },
    { name: "Solarstrahl", cost: 50, desc: "Schießt einen Strahl gebündelten Lichts in einer Linie von 20m. Fügt (6 + Charakterstufe)W10 Schaden zu, blendet alle Betroffenen für 2 Runden (-10 auf Angriffe) und hat 20%-Chance auf Feuerbrand für 1W8 Runden (5 Schaden/Runde)." },
    { name: "Mal der Wildnis", cost: 15, desc: "Anvisierter Verbündeter erhält für (1 + Charakterstufe)W10 Kampfrunden Schadensreduktion von -10 und einen temporären Lebenspunktebonus von +20." },
    { name: "Zorn der Natur", cost: 6, desc: "Schleudert einen grünlichen Energieblitz auf den anvisierten Gegner und fügt diesem (1 + Charakterstufe)W10 Schaden zu." },
    { name: "Schlangenwächter", cost: 17, desc: "Beschwört einen mystischen Schlangenwächter (Fernkampfwert 60, Schaden: 2W8) für (1 + Charakterstufe)W8 Runden." },
    { name: "Wachstum", cost: 12, desc: "Anvisierter Verbündeter regeneriert über (1 + Charakterstufe)W6 Kampfrunden hinweg 1W4 + Charakterstufe Lebenspunkte pro Runde." }
  ],
  "Illusio": [
    { name: "Spiegelbild", cost: 12, desc: "Erzeugt ein Spiegelbild einer sichtbaren Person für 5 Minuten (50 Kampfrunden). Schaden: 1W4 pro Runde, 25 Lebenspunkte." },
    { name: "Albträume", cost: 14, desc: "Paralysiert und macht den anvisierten Gegner für (6 + Charakterstufe) Runden kampfunfähig. Fügt pro Runde 3 psychischen Schaden zu. Endet vorzeitig, wenn das Ziel angegriffen wird." },
    { name: "Gedankenspiel", cost: 14, desc: "Liest Gedanken des Ziels. Außerhalb des Kampfes: 10 Min. Im Kampf: (2 + Charakterstufe)W10 Runden." },
    { name: "Psychotische Welle", cost: 13, desc: "Alle Personen im Kegel von (4 + Charakterstufe) Metern erleiden Verwirrung (setzen nächste Runde aus) und erleiden beim nächsten Angriff gegen sie +(8 + Charakterstufe) Schaden." },
    { name: "Gefühlschaos", cost: 10, desc: "Verändert die Gefühlslage des Ziels für 5 Minuten (z.B. Liebe, Angst, Trauer). Nicht im Kampf anwendbar." },
    { name: "Kollektiver Schmerz", cost: 35, desc: "Verzaubert alle gewählten Personen in (3 + Charakterstufe)m Radius für (2 + Charakterstufe)W10 Runden. Die Betroffenen erleiden jedes Mal 5 Schaden, wenn ein anderer Verzauberter Schaden nimmt." },
    { name: "Phantomschmerz", cost: 5, desc: "Der anvisierte Gegner erleidet 1W12 + Charakterstufe psychischen Schaden." },
    { name: "Arkane Implusion", cost: 20, desc: "Der anvisierte Gegner erleidet 1W10 + die verbleibende Anzahl seines Arkaneums an Schaden. Trifft dieser Zauber einen Gegner ohne (verfügbares) Arkaneum, fügt er stattdessen 4W10 Schaden zu." },
    { name: "Trugbild beschwören", cost: 10, desc: "Der Gegner sieht Trugbilder für (1 + Charakterstufe)W6 Runden. Er trifft nur 50% seiner Angriffe und erleidet pro Runde 3 psychischen Schaden." },
    { name: "Kraftdorn", cost: 12, desc: "Spontanzauber: Unterbricht den Zauber oder Angriff des Gegners und fügt ihm (Charakterstufe)W10 Schaden zu. CD: 5 Runden." }
  ],
  "Alchemos": [
    { name: "Tonikum: Stärke", cost: 8, desc: "Erzeugt ein Tonikum (Haltbarkeit: 24 Std.). Einnahme gewährt für (Charakterstufe)W8 Runden einen Bonus von +5 Schaden bei erfolgreichen Angriffen und eine Schadensreduktion von -10." },
    { name: "Elixier des Leids", cost: 12, desc: "Erzeugt ein Elixier (Wurfweite: 20m). Verursacht 1+(Charakterstufe)W10 Schaden. Hat eine 20%-Chance das Ziel zu vergiften (über 1W6 Runden zusätzlich 1W4 Schaden pro Runde). Haltbarkeit: 24 Std." },
    { name: "Pechpfütze", cost: 17, desc: "Erzeugt eine Pfütze (3m Radius, Reichweite 15m). Kreaturen darin haben -20 auf Angriffswürfe und müssen einen Rettungswurf (+20 Handeln) ablegen, um sich zu bewegen, sonst stürzen sie und setzen die Runde aus." },
    { name: "Rauchbombe", cost: 9, desc: "Wirft Rauchbombe bis zu 20m weit (Radius: 4m, Dauer: (Charakterstufe)W12 Runden). Kreaturen im Nebel erhalten +40 auf Heimlichkeit und -30 auf Angriffswürfe." },
    { name: "Trank des Lebens", cost: 8, desc: "Erzeugt Heiltrank (Haltbarkeit: 24 Std.). Heilt bei Einnahme 1+(Charakterstufe)W12 LP. Hat eine 25%-Wahrscheinlichkeit, zusätzlich 1W6 Lebenspunkte zu heilen." },
    { name: "Elixier der Weisheit", cost: 10, desc: "Erzeugt Weisheitselixier (Haltbarkeit: 24 Std.). Einnahme gewährt einen Bonus von 10+(Charakterstufe) auf alle Wissen-Fähigkeiten für eine Dauer von 2+(Charakterstufe)W10 Runden." },
    { name: "Tonikum: Mut", cost: 8, desc: "Erstellt ein Tonikum des Mutes. Einnahme gewährt einen Bonus von 1+(Charakterstufe)W10 temporäre Trefferpunkte für eine Dauer von (Charakterstufe)W8 Runden." },
    { name: "Säureball", cost: 25, desc: "Schleudert Säureball bis zu 20m. Verursacht beim Aufschlag in 3m Radius allen Kreaturen über (Charakterstufe)W6 Runden hinweg (Charakterstufe)W10 Schaden pro Runde." },
    { name: "Verätzte Waffe", cost: 15, desc: "Verzaubert eine Waffe für (Charakterstufe)W10 Kampfrunden. Waffe fügt entweder bei Treffern zusätzlich 2W6 Säureschaden zu, ODER die verzauberte gegnerische Waffe verursacht 2W6 weniger Schaden." },
    { name: "Trank der Scharfsicht", cost: 12, desc: "Erzeugt einen Trank (Haltbarkeit: 24 Std.). Einnahme gewährt für 1 Stunde einen Bonus von +15 auf alle Angriffswürfe, Spurenlesen und Wahrnehmung." }
  ],
  "Golemantik": [
    { name: "Niederer Pack-Golem", cost: 35, desc: "Erschafft einen Golem aus Lehm in Eselsform (Traglast 100kg, 70 LP, kein Angriff), der einen Monat lang einfache Befehle befolgt. Max. 1 Golem aktiv." },
    { name: "Manifestation", cost: 7, desc: "Wandelt eine Menge von maximal 1kg Lehm, Holz, Wasser oder Stein in jeweils eines der anderen Materialien oder Stoffe um." },
    { name: "Lehmfaust", cost: 13, desc: "Erzeugt eine Lehmfaust, die ein Ziel und umstehende Personen trifft. Fügt 1+(Charakterstufe)W10 Schaden zu und hat eine 20%-Wahrscheinlichkeit, das Ziel umzuschmeißen." },
    { name: "Stahlblockade", cost: 10, desc: "Schützt ein Ziel durch stahlartigen Schild. Gewährt für (Charakterstufe)W6 Runden eine Schadensreduktion in Höhe von (Charakterstufe)W10 Schadenspunkten." },
    { name: "Erd-Anzug", cost: 17, desc: "Erzeugt einen Erd-Anzug für 1+(Charakterstufe)W10 Runden. Träger erhält eine Schadensreduktion von -5, kann nicht umgestoßen werden und erhält +1W6 Schaden auf alle Schadenswürfe." },
    { name: "Blattschneider-Golem", cost: 40, desc: "Erschafft einen Kampf-Golem (Nahkampfwert: 60, 120 LP, natürliche Schadensreduktion: 1W10) für 24 Stunden. Greift jede Runde zweimal für 2W10 Schaden an. Max. 1 Golem aktiv." },
    { name: "Feuertritt", cost: 10, desc: "Führt einen feurigen Tritt aus. Fügt 1+(Charakterstufe)W8 Schaden zu. Hat eine 15%-Chance, das Ziel anzuzünden (1W4 Feuerschaden/Runde über 1W6 Runden)." },
    { name: "Arkane Klinge", cost: 10, desc: "Erschafft ein magisches Schwert für 24 Stunden, das von jedem geführt werden kann und bei einem Treffer 2+(Charakterstufe)W8 Schaden zufügt." },
    { name: "Miniatur-Golems", cost: 25, desc: "Erschafft vier Miniatur-Golems (Nahkampfwert: 50, 2+(Charakterstufe)W10 LP, Schaden: 1W6) für 24 Stunden, die als ein einziger Golem gelten." },
    { name: "Seelenbindung", cost: 70, desc: "Bindet Seele an Golem/Gegenstand: verringert max LP um 1+(Charakterstufe)W10. Auferstehung bei Tod am Folgetag. Zerstörung des Golems fügt dem Magier 5+(Charakterstufe)W10 Schaden & -20 Malus zu." }
  ]
};

const HTBAH_GENERAL_ABILITIES = {
  "Nahkampf": [
    { name: "Ringen", req: 40, desc: "Angriffswurf auf Nahkampf: Gelingt der Wurf, wird der anvisierte Gegner zu Boden gerungen und kann nicht angreifen. Jede Runde Rettungswurf zum Befreien möglich." },
    { name: "Entwaffnen", req: 65, desc: "Angriffswurf auf Nahkampf: Gelingt der Wurf, wird der Gegner für 1W8 + Charakterstufe Runden entwaffnet (ohne Waffen fügt er nur 1W10 Schaden zu)." },
    { name: "Wuchtige Schläge", req: 90, desc: "Passiv: Alle erfolgreichen Nahkampf-Angriffe erhalten einen Schadensbonus in Höhe von Charakterstufe + 3." }
  ],
  "Fernkampf": [
    { name: "Beinschuss", req: 40, desc: "Angriffswurf auf Fernkampf: Gelingt der Wurf, wird der anvisierte Gegner für 1W10 + Charakterstufe Runden verkrüppelt und kann nicht mehr fliehen." },
    { name: "Erschütterungsschuss", req: 65, desc: "Spontanaktion, Wurf auf Fernkampf: Unterbricht die gegnerische Aktion und fügt 8 + Charakterstufe Schaden zu. CD: 7 Runden." },
    { name: "Meisterhaftes Zielen", req: 90, desc: "Passiv: Alle Fernkampf-Angriffswürfe erhalten einen Bonus in Höhe von Charakterstufe + 4." }
  ],
  "Tierdressur": [
    { name: "Tiergefährte", req: 40, desc: "Passiv: Kann ein Wildtier zähmen und als Gefährten mitführen (Angriffs- und Lebenspunkte bestimmt Spielleiter)." },
    { name: "Jagdbeute", req: 65, desc: "Angriffswurf auf Tierdressur: Bei Erfolg wird das Ziel zur Jagdbeute. Tiergefährte und Charakter fügen dem Ziel pro erfolgreichem Angriff +Charakterstufe + 3 Schaden zu. CD: 10 Runden." },
    { name: "Bestienmeister", req: 90, desc: "Passiv: Tiergefährte verursacht einen Würfel mehr Schaden und erhält +Charakterstufe + 4 auf seine Angriffswürfe." }
  ]
};

const HTBAH_WEAPON_SKILLS = {
  "Dolche": {
    dmg: "2W10",
    desc: "Kleine Handwaffen, beliebt bei verdeckten Operationen und Meuchelmördern.",
    talent: "Nahkampf",
    skills: [
      { name: "Versteckte Klinge", req: 25, desc: "Angriffswurf auf Nahkampf: Initiert Kampf mit Schadensbonus von +2W6-Würfeln + weitere Würfel in Höhe der Charakterstufe. Funktioniert nicht im laufenden Kampf. CD: 4 Runden." },
      { name: "Giftüberzug", req: 55, desc: "Angriffswurf auf Nahkampf: Bei Erfolg erhält der Dolch für 1W12 + Charakterstufe Runden +Charakterstufe + 3 Schadensbonus. Treffer haben 25%-Chance, den Gegner für 1W8 Runden zu vergiften (4 Schaden/Runde). CD: 10 Runden." },
      { name: "Messertanz", req: 85, desc: "Passiv: Erlaubt den gleichzeitigen Angriff mit zwei Dolchen pro Runde. Jeder Dolch verursacht dabei einen Würfel weniger Schaden." }
    ]
  },
  "Einhand-Schwerter": {
    dmg: "3W10",
    desc: "Die klassischste Waffe für Nahkämpfer, Soldaten und Gesetzeshüter.",
    talent: "Nahkampf",
    skills: [
      { name: "Arterienschnitt", req: 25, desc: "Angriffswurf auf Nahkampf: Gelingt der Wurf, erleidet der Gegner 10 Initialschaden und blutet für 1W8 + Charakterstufe Runden (3 Schaden/Runde). CD: 4 Runden." },
      { name: "Tiefer Schnitt", req: 55, desc: "Angriffswurf auf Nahkampf: Gelingt der Wurf, fügt der Schnitt +2 Schadenswürfel Schaden zu. Trifft er einen blutenden Gegner, kommen +Charakterstufe + 10 Schaden hinzu. CD: 8 Runden." },
      { name: "Blutige Klinge", req: 85, desc: "Passiv: Normale Schwertangriffe haben eine 17%-Chance (1 - 17) dem Gegner eine Blutung über 3 + Charakterstufe Runden zuzufügen (3 Schaden/Runde)." }
    ]
  },
  "Einhand-Äxte": {
    dmg: "3W10",
    desc: "Handlich und verheerend in der Wucht des Hiebes.",
    talent: "Nahkampf",
    skills: [
      { name: "Zerstückeln", req: 25, desc: "Angriffswurf auf Nahkampf: Gelingt der Wurf, fügt er +8 + Charakterstufe zusätzlichen Schaden zu. Bei kritischem Treffer kämpft der Gegner den Rest des Kampfes mit 20% weniger max LP. CD: 4 Runden." },
      { name: "Schädel spalten", req: 55, desc: "Angriffswurf auf Nahkampf: Gelingt der Wurf, fügt er einen Schadenswürfel mehr sowie +20 + Charakterstufe Schaden zu. CD: 8 Runden." },
      { name: "Axtwirbel", req: 85, desc: "Angriffswurf auf Nahkampf: Gelingt der Wurf, wirbelt der Charakter für 1W4 + Charakterstufe Runden und trifft pro Runde bis zu 4 Gegner für 4W10 + Charakterstufe Schaden. CD: 12 Runden." }
    ]
  },
  "Einhandstreitkolben und -hämmer": {
    dmg: "3W10",
    desc: "Verursachen schwere Prellungen und hinterlassen bleibende Eindrücke.",
    talent: "Nahkampf",
    skills: [
      { name: "Trümmerhieb", req: 25, desc: "Angriffswurf auf Nahkampf: Gelingt der Wurf, fügt der Schlag zusätzlich +1W12 + Charakterstufe Schaden zu. CD: 4 Runden." },
      { name: "Dreschen", req: 55, desc: "Der Charakter kann für die nächsten 3 + Charakterstufe Kampfrunden zweimal pro Runde dasselbe Ziel angreifen. CD: 9 Runden." },
      { name: "Rüstungsbrecher", req: 85, desc: "Passiv: Hat eine 20%-Chance (1 - 20) die gegnerische Rüstung bei Treffern zu beschädigen, wodurch alle Folgetreffer +1W6 + Charakterstufe Schaden erleiden." }
    ]
  },
  "Armschild": {
    dmg: "1W10 (Reduktion)",
    desc: "Wird getragen, um Angriffe abzuwehren und Schaden zu mindern.",
    talent: "Nahkampf",
    skills: [
      { name: "Schildblock", req: 25, desc: "Wurf auf Nahkampf: Gelingt der Wurf, wird der einkommende Angriff geblockt und der Charakter erleidet nur 50% des Schadens (gerundet). CD: 3 Runden." },
      { name: "Schildstoß", req: 55, desc: "Angriffswurf auf Nahkampf: Stößt den Gegner zu Boden. Der Gegner kann in der nächsten Runde nicht blocken und muss die Runde zum Aufstehen nutzen. CD: 4 Runden." },
      { name: "Parade", req: 85, desc: "Passiv: Erlaubt es, alle 5 Kampfrunden einen erfolgreichen gegnerischen Angriff komplett schadensfrei abzuwehren." }
    ]
  },
  "Zweihandschwerter": {
    dmg: "5W10",
    desc: "Wuchtige Zweihandklingen, die enorme Reichweite und Zerstörungskraft vereinen.",
    talent: "Nahkampf",
    skills: [
      { name: "Kraftstoß", req: 25, desc: "Angriffswurf auf Nahkampf: Durchbohrt den Gegner (+Charakterstufe + 10 Schaden). Ein direkt dahinter stehender Gegner erleidet 50% des Schadens. CD: 4 Runden." },
      { name: "Brutaler Hieb", req: 55, desc: "Angriffswurf auf Nahkampf: Gelingt der Wurf, fügt er +1W10 + 8 Schaden sowie eine Blutung für 1W6 + Charakterstufe Runden zu (3 Schaden/Runde). CD: 5 Runden." },
      { name: "Klingenwirbel", req: 85, desc: "Angriffswurf auf Nahkampf: Dreht sich im Kreis und fügt allen umstehenden Gegnern +Charakterstufe + 15 Schaden zu. CD: 6 Runden." }
    ]
  },
  "Zweihandäxte": {
    dmg: "5W10",
    desc: "Schwere Kampfäxte, die mit beiden Händen geführt werden müssen.",
    talent: "Nahkampf",
    skills: [
      { name: "Knochenschnitt", req: 25, desc: "Angriffswurf auf Nahkampf: Gelingt der Wurf, fügt der Hieb zusätzliche +Charakterstufe + 13 Schadenspunkte zu. CD: 4 Runden." },
      { name: "Kreuzhieb", req: 55, desc: "Angriffswurf auf Nahkampf: Greift zweimal an und trifft bis zu zwei Gegner um den Charakter herum. CD: 5 Runden." },
      { name: "Berserker", req: 85, desc: "Steigert den Charakter für 1W8 + Charakterstufe Runden in Rage: +20 temp LP, +Charakterstufe + 7 Schadensbonus auf eigene Angriffe und 2 Angriffe pro Runde. Allerdings erhalten Angriffe gegen ihn ebenfalls +6 Schaden. CD: 20 Runden." }
    ]
  },
  "Zweihandstreitkolben und -hämmer": {
    dmg: "5W10",
    desc: "Die ultimativen Knochenbrecher für rohe Kraftbolzen.",
    talent: "Nahkampf",
    skills: [
      { name: "Kniebrecher", req: 25, desc: "Angriffswurf auf Nahkampf: Fügt +13 + Charakterstufe Schaden zu und verkrüppelt den Gegner für den Rest des Kampfes (kann nicht fliehen). CD: 4 Runden." },
      { name: "Donnerschlag", req: 55, desc: "Angriffswurf auf Nahkampf: Wirbelt herum und fügt allen Gegnern um ihn herum 4W10 + Charakterstufe Schaden zu. Getroffene Gegner erhalten für 2 Runden -30 auf alle Würfe. CD: 10 Runden." },
      { name: "Erdrüttler", req: 85, desc: "Angriffswurf auf Nahkampf: Schmettert Waffe zu Boden, fügt allen Gegnern um ihn herum +20 + Charakterstufe Schaden zu. Getroffene werden zu Boden gestoßen (setzen 1 Runde aus und müssen danach aufstehen). CD: 12 Runden." }
    ]
  },
  "Stangenwaffen": {
    dmg: "4W10",
    desc: "Hellebarden, Speere und Kampfstäbe mit großer Reichweite und Hebelwirkung.",
    talent: "Nahkampf",
    skills: [
      { name: "Schlangenstich", req: 25, desc: "Angriffswurf auf Nahkampf: Sticht zu und vergiftet das Ziel zusätzlich für 1W6 + Charakterstufe Runden (4 Giftschaden/Runde). CD: 3 Runden." },
      { name: "Stolperfalle", req: 55, desc: "Angriffswurf auf Nahkampf: Bringt den Gegner zu Fall (+15 + Charakterstufe Fallschaden). Gegner muss nächste Runde zum Aufstehen nutzen. CD: 3 Runden." },
      { name: "Tausend Schläge", req: 85, desc: "Passiv: Jeder erfolgreiche Treffer hat eine 18%-Chance (1-18) einen Folgeangriff (bis max. 3 + Charakterstufe Angriffe hintereinander) auszulösen. Folgeschläge machen 3W10 Schaden." }
    ]
  },
  "Bögen": {
    dmg: "4W10",
    desc: "Geräuschlose, präzise Jagdwaffen auf hohe Distanzen.",
    talent: "Fernkampf",
    skills: [
      { name: "Jägerschuss", req: 25, desc: "Angriffswurf auf Fernkampf: Gelingt der Wurf, fügt er +10 Schaden und eine Blutung für 1W10 + Charakterstufe Runden zu (3 Schaden/Runde). CD: 1 Runde." },
      { name: "Scharfschuss", req: 55, desc: "Angriffswurf auf Fernkampf: Fügt zusätzlich +14 Schaden zu. Trifft der Schuss ein ahnungsloses Ziel zu Kampfbeginn, sind es insgesamt +28 + Charakterstufe Schaden. CD: 4 Runden." },
      { name: "Schützenfokus", req: 85, desc: "Passiv: Erlaubt es dem Charakter, pro Runde zwei Angriffe durchzuführen." }
    ]
  },
  "Pistolen": {
    dmg: "4W10",
    desc: "Handfeuerwaffen, erfordern regelmäßiges Nachladen (Magazin 6-15 Schuss).",
    talent: "Fernkampf",
    skills: [
      { name: "Trommelfeuer", req: 25, desc: "Angriffswurf auf Fernkampf: Feuert 1W6 + Charakterstufe Schüsse ab. Jeder einzelne Treffer macht dabei 3 Würfel weniger Schaden (2W10). CD: 7 Runden." },
      { name: "High Noon", req: 55, desc: "Passiv: Steht der Charakter nur einem einzigen Feind gegenüber, erhält er +Charakterstufe + 6 Schaden pro Treffer." },
      { name: "Revolverheld", req: 85, desc: "Passiv: 50%-Chance bei Treffern zwei zusätzliche Kugeln abzufeuern (jede verursacht 2W10 + Charakterstufe Schaden)." }
    ]
  },
  "Gewehre": {
    dmg: "6W10",
    desc: "Zweihändige Feuerwaffen mit massiver Wucht. Müssen nach jedem Schuss nachgeladen werden.",
    talent: "Fernkampf",
    skills: [
      { name: "Ruhige Hand", req: 25, desc: "Passiv: Gewährt einen permanenten Bonus in Höhe von Charakterstufe + 8 auf alle Fernkampf-Angriffswürfe." },
      { name: "Schrapnell-Geschoss", req: 55, desc: "Angriffswurf auf Fernkampf: Gelingt der Wurf, erleiden das Ziel und benachbarte Gegner über 1W4 + Charakterstufe Runden jeweils 12 + Charakterstufe Schaden pro Runde. CD: 8 Runden." },
      { name: "Erweitertes Magazin", req: 85, desc: "Passiv: Das Gewehr erhält ein Magazin mit 3 Schuss. Erst wenn das Magazin leer ist, muss eine Runde nachgeladen werden." }
    ]
  },
  "Einhand-Armbrüste": {
    dmg: "3W10",
    desc: "Leise, verdeckte Bolzenwaffen, gut kombinierbar mit Schilden oder Zweitwaffen.",
    talent: "Fernkampf",
    skills: [
      { name: "Betäubungsschuss", req: 25, desc: "Angriffswurf auf Fernkampf: Betäubt den Gegner für 1W20 + Charakterstufe Runden. Schaden oder Wecken beendet die Betäubung. Im Kampf besteht 50%-Widerstandschance. CD: 4 Runden." },
      { name: "Dreifachschuss", req: 55, desc: "Angriffswurf auf Fernkampf: Trifft das Hauptziel und bis zu zwei weitere Gegner. Der Schaden wird um +Charakterstufe erhöht. CD: 3 Runden." },
      { name: "Giftige Bolzen", req: 85, desc: "Passiv: Bolzen sind dauerhaft in Gift getränkt und vergiften Ziele bei Treffern für 1W6 + Charakterstufe Runden (4 Schaden/Runde)." }
    ]
  },
  "Zweihand-Armbrüste": {
    dmg: "4W10",
    desc: "Mechanische Bolzenwaffen mit hoher Durchschlagskraft.",
    talent: "Fernkampf",
    skills: [
      { name: "Umwerfender Schuss", req: 25, desc: "Angriffswurf auf Fernkampf: Stößt den Gegner zu Boden und fügt 3W10 + Charakterstufe Schaden zu. Gegner muss die nächste Runde zum Aufstehen nutzen. CD: 3 Runden." },
      { name: "Explosiver Bolzen", req: 55, desc: "Angriffswurf auf Fernkampf: Fügt dem getroffenen Gegner und umstehenden Feinden (4 + Charakterstufe)W10 Schaden zu. CD: 10 Runden." },
      { name: "Repetierbolzen", req: 85, desc: "Passiv: Kann drei Angriffe auf verschiedene Gegner machen. Die darauffolgende Runde wird zum Nachladen benötigt. CD: 4 Runden." }
    ]
  },
  "Arkanstab": {
    dmg: "3W10",
    desc: "Ein Zweihandstab, der magischen Charakteren hilft, ihre Energien zu fokussieren.",
    talent: "Arkane Kunde",
    skills: [
      { name: "Arkaner Lehrling", req: 25, desc: "Gewährt einen permanenten Arkaneum-Bonus in Höhe von Charakterstufe + 5." },
      { name: "Arkaner Geselle", req: 55, desc: "Gewährt einen permanenten Arkaneum-Bonus in Höhe von Charakterstufe + 10." },
      { name: "Arkaner Meister", req: 85, desc: "Gewährt einen permanenten Arkaneum-Bonus in Höhe von Charakterstufe + 15." }
    ]
  },
  "Arkanzepter & Arkanfokus": {
    dmg: "2W10",
    desc: "Handliches Zepter. Erfordert einen separaten Arkanfokus in der Nebenhand.",
    talent: "Arkane Kunde",
    skills: [
      { name: "Arkaner Lehrling", req: 25, desc: "Gewährt einen permanenten Arkaneum-Bonus in Höhe von Charakterstufe + 8 (erfordert geführtes Arkanzepter & Fokus)." },
      { name: "Arkaner Geselle", req: 55, desc: "Gewährt einen permanenten Arkaneum-Bonus in Höhe von Charakterstufe + 16 (erfordert geführtes Arkanzepter & Fokus)." },
      { name: "Arkaner Meister", req: 85, desc: "Gewährt einen permanenten Arkaneum-Bonus in Höhe von Charakterstufe + 24 (erfordert geführtes Arkanzepter & Fokus)." }
    ]
  }
};

const HTBAH_SPECIES = [
  {
    name: "Gerrentiner",
    origin: "Gerrenta (Bergplanet)",
    desc: "Freundliches, mooshauptiges Volk mit bläulicher Haut (1,40m - 1,65m). Bekannt für Musik, Tanz und Bodenständigkeit.",
    mods: {
      "Musizieren (Instrument)": 10,
      "Akrobatik": 10,
      "Technik": -10,
      "Religion": -5,
      "Geschichte": -5
    },
    special: "Keine"
  },
  {
    name: "Shukianer",
    origin: "Tol’Shuk (grüner Planet)",
    desc: "Langgliedrig, groß (1,90m - 2,60m), mit kugeligen Bäuchen und reich verzierten Bärten. Sehr naturverbunden.",
    mods: {
      "Biologie": 10,
      "Technik": -5,
      "Fahrkünste": -5
    },
    special: "Ironischer Unterton beim Loben."
  },
  {
    name: "Morbianer",
    origin: "Morbius (erdähnlich)",
    desc: "Die Menschen der Horseshoe-Galaxie. Geologisch und politisch sehr interessiert, neigen jedoch zu körperlicher Trägheit.",
    mods: {
      "Einschüchtern": 5,
      "Lügen": 10,
      "Politik": 10,
      "Geschichte": 10,
      "Nahkampf": -10,
      "Fernkampf": -10,
      "Akrobatik": -5,
      "Reiten": -5,
      "Schwimmen": -5,
      "Fahrkünste": -5
    },
    special: "Besseres Sehen im Dunkeln, bleichere Haut."
  },
  {
    name: "Zankraner",
    origin: "Ortesch (Wüstenplanet)",
    desc: "Humanoide Krabben (bis zu 3m groß, 160-240kg) in nomadenartigen Stämmen. Enorm stark und zäh.",
    mods: {
      "Nahkampf": 10,
      "Klettern": 5,
      "Schwimmen": 5,
      "Flirten": -5,
      "Überzeugen": -5,
      "Lügen": -5,
      "Menschenkenntnis": -5
    },
    special: "Starke Schale und enorme physische Kraft."
  },
  {
    name: "Mürrefinsel",
    origin: "Mürrf (Wasserplanet)",
    desc: "Ältestes Volk. Klein (bis 1,20m), grünlich-blaue Schuppenhaut und ausklappbare Flossen zum schnellen Schwimmen.",
    mods: {
      "Schwimmen": 15,
      "Arkane Kunde": 10,
      "Nahkampf": -10,
      "Reiten": -10,
      "Sprachen": -5
    },
    special: "Ausklappbare Flossen, Kiemen- und Lungenatmung."
  },
  {
    name: "Eferiten",
    origin: "Eferrä (Wolkenplanet)",
    desc: "Vogelähnliche Aviatoren (bis 2,50m groß) mit Schnabel und federartigem Kopfschmuck. Können kurze Strecken fliegen.",
    mods: {
      "Nahkampf": -5,
      "Klettern": -5,
      "Reiten": -5,
      "Schwimmen": -10
    },
    special: "Luftangriff: Kann eine Runde nutzen, um aufzusteigen, und in der nächsten Runde aus der Luft einen Fernkampfangriff mit +10 Schadensbonus auszuführen (max. 10x pro Tag)."
  },
  {
    name: "Brisketen",
    origin: "Briskellam (Metallplanet)",
    desc: "Mischung aus Seehund und arkaner Maschine (bis 1,40m, 140kg). Äußerst versiert im Umgang mit Computern und Steuerung.",
    mods: {
      "Technik": 10,
      "Fahrkünste": 5,
      "Heimlichkeit": -10,
      "Nahkampf": -5
    },
    special: "Maschinenverbindungen, künstliche Lebenserhaltung."
  }
];

const HTBAH_LEVEL_TABLE = [
  { level: 1, xp: 0, fpBonus: 0, lpBonus: 0, desc: "Startstufe (400 FP, 100 LP)" },
  { level: 2, xp: 1000, fpBonus: 20, lpBonus: 20, desc: "+20 FP, +20 LP" },
  { level: 3, xp: 2000, fpBonus: 20, lpBonus: 20, desc: "+20 FP, +20 LP" },
  { level: 4, xp: 3000, fpBonus: 20, lpBonus: 20, desc: "+20 FP, +20 LP" },
  { level: 5, xp: 4000, fpBonus: 30, lpBonus: 30, desc: "+30 FP, +30 LP (Erhöhter Aufstiegsbonus)" },
  { level: 6, xp: 5500, fpBonus: 20, lpBonus: 20, desc: "+20 FP, +20 LP" },
  { level: 7, xp: 7000, fpBonus: 20, lpBonus: 20, desc: "+20 FP, +20 LP" },
  { level: 8, xp: 8500, fpBonus: 20, lpBonus: 20, desc: "+20 FP, +20 LP" },
  { level: 9, xp: 10000, fpBonus: 40, lpBonus: 40, desc: "+40 FP, +40 LP (Erhöhter Aufstiegsbonus)" },
  { level: 10, xp: 12000, fpBonus: 20, lpBonus: 20, desc: "+20 FP, +20 LP" },
  { level: 11, xp: 14000, fpBonus: 20, lpBonus: 20, desc: "+20 FP, +20 LP" }
];
