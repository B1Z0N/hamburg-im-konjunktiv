export const book='https://d-nb.info/1332050492/04'
export const chapters=[
  ['Hochhäuser für Hamburg','1924–2025',40],
  ['Sonninhof in Hammerbrook','1989',66],
  ['Stadttore zur City Süd','1992 und 1995',78],
  ['Living Bridge','2004',88],
  ['Science Center','2005 und 2008',98],
  ['Gruner + Jahr','1985',106],
  ['Mönckebergstraße und Spitalerstraße','1984–1985',114],
  ['Neubau der Kunsthalle','1986',176],
  ['Deichtor und Ericus','1990 und 1995',184],
  ['Umweltbehörde in Ottensen','1991',204],
  ['MediaCityPort','2001',214],
  ['Dalmannkai','2001',226],
  ['Spielbudenplatz','1986–2004',244],
  ['Domplatz','1955–2005',254],
  ['City-Hof','2017',266],
  ['Sanierung von St. Pauli-Süd','1969–1972',276],
  ['City-West in Ottensen','1968–1976',292],
  ['Siedlung Allermöhe','1973–1984',302],
  ['Bauforum Hamburg','1985',322],
  ['Burchardplatz','1988 und 2021',346],
  ['Verlagerung der Messe','1999–2016',360],
  ['Olympische Spiele','1988–2015',380],
  ['Universität auf dem Kleinen Grasbrook','2000–2010',414],
  ['Stadtautobahn','1950–1982',448],
  ['Elbtunnel am Baumwall','1955–1977',462],
  ['Tiefwasserhafen Neuwerk-Scharhörn','1961–1979',474],
  ['Zweite Köhlbrandbrücke','1968–1974',492],
  ['Parken unter der Binnenalster','1960–2005',510],
  ['Transrapid','1979–2000',522],
  ['Stadtbahn','1978–2010',544],
  ['Elbseilbahn','2012–2018',560],
  ['Großsperrwerke in der Elbe','1977–1995',568],
].map(([title,years,page],i)=>({id:i+1,title,years,page,section:i<5?'Einzelbauten':i<15?'Wettbewerbe':i<23?'Städtebau':'Verkehr und Infrastruktur'}))
export const studies={
  36:{
    chapter:1,title:'Kehrwiederspitze',place:'Westliche Speicherstadt',author:'André Poitiers',year:'1998',
    facts:[['250 m','Turmhöhe'],['1998','Entwurf'],['54','Modellebenen']],
    text:'Ein Segel, das weit über die Speicherstadt hinausragt. André Poitiers schlug an der Kehrwiederspitze einen schmalen Turm mit einer stark gewölbten Flanke vor. In der Nachtzeichnung werden die einzelnen Ebenen zu leuchtenden Linien.',
    guide:'Sieh vom Ufer an den Vorsetzen auf den Turm und schalte zur blauen Stunde. Vom Turmfuß und aus dem Panorama wird die Nähe zur heutigen Elbphilharmonie sichtbar.',
    model:'Die Höhe stammt aus einem Porträt von 2000, die Seitenlinie aus der in der Buchbesprechung abgebildeten Ansicht. Die genaue Position auf der Spitze, die zweite Fassadenseite, der Grundriss, die Ebenen und die Beleuchtung sind interpretiert. Das kleine Bestandsgebäude am Fuß wird ausgeblendet. Eine weitere Hochhausstudie ist Chicago Square am Baakenhafen.',
    links:[['Architektenkammer Hamburg · Abbildung 4, DAB, S. 6, PDF','https://www.akhh.de/fileadmin/Kunden_Upload/Deutsches_Architektenblatt/DAB_Lokalteil_Hamburg_Juli_2025.pdf#page=4'],['Gisela Schütte · Porträt von André Poitiers, 2000','https://www.welt.de/print-welt/article500864/Visionaer-und-Architekt-der-jungen-Garde.html']]
  },
  32:{
    title:'Elbsperrwerk',place:'Tinsdal · Neßsand',author:'Standort der Modellversuche',year:'1983',
    facts:[['639,0','Elbkilometer'],['2','Stromarme'],['21','Modelltore']],
    text:'Könnte ein Sperrwerk die Sturmflut von Hamburg fernhalten? In einem wasserbaulichen Modell wurden drei Standorte untersucht. Bei Tinsdal teilte die langgestreckte Insel den Strom. Für Haupt- und Nebenelbe brauchte das Versuchsmodell jeweils einen eigenen Verschluss.',
    guide:'Sieh vom Nordufer auf das Bauwerk. Mit den Tasten oben kannst du die Tore heben und senken. Vom Laufsteg schaust du in die Fahrrinne, bevor es über Neßsand weiter zur anderen Seite geht.',
    model:'Freie Standortstudie. Tinsdal bei Stromkilometer 639,0 und die beiden Verschlüsse sind durch den Versuchsbericht belegt. Der genaue Verlauf, die Aufteilung in Tore, der Kontrollgang und alle Bauhöhen sind hier erfunden. Die Bewegung ist verkürzt. Wasserstand und Strömung werden nicht berechnet.',
    links:[['Die Küste, Band 38 · Versuchsaufbau, S. 118, PDF','https://henry.baw.de/server/api/core/bitstreams/c67c706a-2c0c-4a7e-a9e7-5f8ef10aec05/content#page=14']]
  },
  26:{
    title:'Tiefwasserhafen',place:'Neuwerk · Scharhörn',author:'Nach dem Lageplan des Strom- und Hafenbaus',year:'1972',
    facts:[['1','Hafenbecken'],['1.200 ha','Industrie im Plan'],['3,3 km','Fahrt im Modell']],
    text:'Ein Seehafen vor der Küste. Schiffe mit großem Tiefgang sollten ihre Ladung bereits an der Elbmündung löschen können. Der Lageplan zeigt eine künstliche Hafeninsel westlich von Neuwerk. Ein langer Damm verbindet sie über das Watt mit dem Festland.',
    guide:'Von Neuwerk aus kannst du den neuen Horizont mit der Inselgruppe von heute vergleichen. Nimm das Lotsenboot und folge der Einfahrt an den Verladebrücken vorbei. Der Kai erlaubt einen Blick zurück aufs Becken.',
    model:'Erste Ausbaustufe nach einem Lageplan von 1972. Bezugspunkte sind der Leuchtturm von Neuwerk und der Maßstab des Plans. Küsten, Damm und Einfahrt sind angenähert. Die im Plan schraffierte Erweiterung fehlt. Anlagen, Schiffe, Höhen und der Ausbau der Kais sind frei gestaltet. Die heutige Küstenlinie wird im Bereich der Einfahrt ausgeschnitten. Hochwasser, Watt und Sandbänke sind stark vereinfacht.',
    links:[['Amt für Strom- und Hafenbau · Lageplan, 1972','https://commons.wikimedia.org/wiki/File:Scharh%C3%B6rn_Tiefwasserhafenkarte.jpg'],['Die Küste · Varianten für die Dammtrasse, 1977, PDF','https://henry.baw.de/server/api/core/bitstreams/f947313f-753f-49c0-8fcf-ac527dc3abee/content#page=3'],['Siedlungsforschung · Erste Baustufe, S. 181, PDF','https://www.uni-bamberg.de/fileadmin/histgeo/ARKUM/Arkum_Zeitschrift_Siedlungsforschung/sf04-1986.pdf#page=181']]
  },
  18:{
    title:'Allermöhe',place:'Billwerder · S-Bahn',author:'Nach der Freien Planungsgruppe Berlin',year:'1970er',
    facts:[['28.000','Wohnungen im Programm'],['4–5','Geschosse'],['1,54 km','Modellausschnitt']],
    text:'Ein langes Wohngebiet auf beiden Seiten der Bahnlinie. Die Freie Planungsgruppe Berlin übernahm die Gräben der Marsch als Leitidee. Aus der Entwässerung sollte ein Wohnort am Wasser werden. Später rückten einzelne Quartiere rund um die Haltestellen in den Mittelpunkt.',
    guide:'Am heutigen Bahnhof Allermöhe schaust du über die Felder von Oberbillwerder. Schalte die Bebauung ein und folge dem Fleetweg nach Norden. Im Überblick siehst du südlich der Gleise das gebaute Neuallermöhe.',
    model:'Freie Studie zum frühen Siedlungsband. Die Zahl der Wohnungen bezieht sich auf das gesamte damalige Programm für Billwerder-Allermöhe. Dargestellt ist ein nördlicher Ausschnitt. Die Zahl und Lage der Höfe, die sieben Fleete und die Fassaden sind interpretiert. Der Boden liegt einheitlich auf fünf Metern Modellhöhe.',
    links:[['IBA Hamburg · Planungsgeschichte, S. 12–13, PDF','https://www.iba-hamburg.de/files/downloads/Projekte/Oberbillwerder/Sonstiges/Aufgabenstellung-Oberbillwerder-Masterplan.pdf#page=12']]
  },
  3:{
    title:'Tor zur Stadt',place:'Billhorner Brückenstraße',author:'Rahmenplan Stadteingang Elbbrücken',year:'2021',
    facts:[['6','Geschosse am Rand'],['2','Straßenseiten'],['8','Modellblöcke']],
    text:'Wo beginnt die innere Stadt? Der Rahmenplan greift eine ältere Frage am Zugang zur City Süd auf. Dichte Häuserblöcke und Baumreihen fassen den Stadteingang. Zwischen den Fahrbahnen soll das vorhandene Hochhaus aufgestockt werden.',
    guide:'Sieh vom Stadteingang in Richtung Innenstadt, stelle dich zwischen die Bäume und geh in einen kleinen Hof am Bahndamm. Vergleiche die offene Verkehrsschleife mit der gefassten Straße.',
    model:'Eine spätere Planung zum Thema des Kapitels. Die Tore von 1992 und 1995 konnten wir nicht aus Zeichnungen rekonstruieren. Dargestellt ist ein Ausschnitt des Rahmenplans von 2021 in Rothenburgsort. Grundrisse sind anhand von Seite 81 angenähert. Die Baumreihen, der grüne Mittelstreifen und die Busspur folgen dem Prinzip auf Seite 84. Turmhöhe, Fassaden, Fahrbahnbreiten, Nebenstraßen und Hofgestaltung sind interpretiert. Reste der heutigen Rampen sind im Luftbild sichtbar.',
    links:[['Stadt Hamburg · Rahmenplan, S. 81–84, PDF','https://www.hamburg.de/resource/blob/155688/3bc0b058c4d8078beeb94c9aae86da1d/rahmenplan-stadteingang-elbbruecken-data.pdf#page=81']]
  },
  21:{
    title:'Hamburg Messe',place:'Östlicher Baakenhafen',author:'Standortvorschlag der Handelskammer',year:'1999',
    facts:[['9','Modellhallen'],['60.480 m²','Hallengrundfläche'],['2','Kaiseiten']],
    text:'Ein Messegelände am Hafen. Die Handelskammer schlug den östlichen Baakenhafen als möglichen Standort vor. Für Schiffbau und Wassersport hätte man Exponate auch direkt im Hafenbecken zeigen können. Am Ende blieb die Messe in der Innenstadt.',
    guide:'Sieh vom Kai auf die beiden Hallenreihen. Zwischen ihnen steht ein gläsernes Foyer. Über den zweiten Schalter kannst du am selben Ort zu den Hochhäusern von Chicago Square wechseln.',
    model:'Freie Standortstudie nach dem Vorschlag der Handelskammer. Die Quelle nennt den östlichen Baakenhafen und den Bedarf einer guten Verkehrsanbindung. Die neun Hallen mit je 70 × 96 Metern, ihre Verteilung, das Foyer und alle Maße sind eigene Annahmen. Die innerstädtische Messe liegt außerhalb dieses Ausschnitts.',
    links:[['Handelskammer Hamburg · Standortvorschlag, S. 22, PDF','https://www.ihk.de/blueprint/servlet/resource/blob/1162916/8ef72733b2f507ec5db227951d45be59/visionen-metropole-data.pdf#page=22'],['Stadt Hamburg · Standortentscheidung und Vergleichsflächen, PDF','https://www.hamburg.de/resource/blob/186600/f4b4732abcedf4418f95c75c8c64cd5f/71-hamburg-messe-u-fleischgrossmarkt-data.pdf#page=3']]
  },
  39:{
    chapter:2,title:'Sonninhof am Kanal',place:'Hammerbrook · Sonninkanal',author:'Studie zum Bebauungsplan Klostertor 10',year:'1998',
    facts:[['9','Geschosse am Rand'],['16','Geschosse innen'],['63.000 m²','zulässige Geschossfläche']],
    text:'Ein neues Wahrzeichen zwischen City Süd und Innenstadt. Der Bebauungsplan ließ hinter einer roten Ziegelfassade am Kanal bis zu sechzehn Geschosse zu. Der Uferweg sollte öffentlich bleiben. Wie würde sich ein Spaziergang unter den Arkaden anfühlen?',
    guide:'Geh am Wasser entlang und biege durch den mittleren Hof zur Sonninstraße ab. Von der anderen Kanalseite aus kannst du die Bauhöhe mit dem Entwurf von 2011 vergleichen.',
    model:'Eigene Bebauungsstudie zum östlichen Teil des Plans vom 21. Januar 1998. Das Verfahren begann 1991. Eine ältere Planung am Standort stammt von 1989; ein Zusammenhang mit diesem früheren Entwurf ist offen. Der Plan legt Baugrenzen, Höhen, rotes Ziegelmauerwerk, die Fassadengliederung und ein Gehrecht am Wasser fest. Zwei höhere Riegel, die Höfe, der Durchgang und die Arkaden sind unsere Auslegung. Die im Plan geforderten Nutzungsanteile sind nicht bis zu einzelnen Wohnungen ausgearbeitet. Der Altbau im Süden bleibt stehen. Der Westteil des Plans ist ausgespart.',
    links:[['Stadt Hamburg · Planzeichnung und Verordnung, 1998, PDF','https://daten-hamburg.de/infrastruktur_bauen_wohnen/bebauungsplaene/pdfs/bplan/Klostertor10.pdf'],['Stadt Hamburg · Begründung, S. 1–5, PDF','https://archiv.transparenz.hamburg.de/hmbtgarchive/HMDK/klostertor10_88676_snap_2.PDF#page=4'],['Stadt Hamburg · Geschossfläche, Ziffer 3.2.1, PDF','https://www.hamburg.de/resource/blob/68052/7f386990f30b3840949d54f360ea61f5/hb10-begruendung-oea-data.pdf#page=4']]
  },
  2:{
    title:'Sonninhof',place:'Hammerbrook',author:'Stefan Schmitz Architekten',year:'2011',
    facts:[['3','Wohnhöfe'],['2','Querstraßen'],['2011','Wettbewerb']],
    text:'Ein Quartier zwischen Straße und Kanal. Im Beitrag von Stefan Schmitz wechseln sich hohe Querflügel mit niedrigeren Häusern längs des Wassers ab. Die Wege zwischen den Höfen verbinden die Sonninstraße mit der Uferpromenade.',
    guide:'Der Blick vom Wasser zeigt die offenen Seiten der Höfe. Im Garten stehst du zwischen den beiden Flügeln. Wechsle zur Sonninstraße, um die langen Straßenfassaden zu vergleichen.',
    model:'Spätere Alternative am Standort. Der ursprüngliche Plan von 1989 lag für die Rekonstruktion nicht vor. Gezeigt wird der separat dokumentierte Wettbewerb von 2011. Anordnung und Balkone folgen dem veröffentlichten Grundriss und den Perspektiven. Maße und Gartenanlagen sind vereinfacht. Der historische Sonninhof bleibt stehen. Für das Hotel am nördlichen Ende dient das heutige Gebäude als Annäherung. Der Bebauungsplan Hammerbrook 10 erläutert den Standort und das später weiterentwickelte Bauvorhaben.',
    links:[['Stefan Schmitz · Lageplan und Ansichten, 2011','https://stefan-schmitz-architekten.de/de/gesamtuebersicht/id-210-sonninhof.html'],['Stadt Hamburg · Begründung Hammerbrook 10, PDF','https://www.hamburg.de/resource/blob/68052/7f386990f30b3840949d54f360ea61f5/hb10-begruendung-oea-data.pdf#page=6']]
  },
  7:{
    title:'Spitalerstraße',place:'Altstadt · Hauptbahnhof',author:'Mohl und Martinsson',year:'1985',
    facts:[['1985','Gutachten'],['≈ 50 m','Platzbreite'],['1','Arkade']],
    text:'Ankommen in der Einkaufsstraße. Für die Neugestaltung von Mönckebergstraße und Spitalerstraße untersuchten Mohl und Martinsson den Auftakt am Hauptbahnhof. Der Vorschlag öffnet den Straßenraum zu einem Platz.',
    guide:'Am Steintorwall liegt der Eingang zur Spitalerstraße vor dir. Geh zum Brunnen und sieh durch die Arkade. Die Draufsicht zeigt den Unterschied zum bebauten Block am Bahnhof.',
    model:'Ausschnitt einer Bildtafel aus der Vorankündigung des Buchs. Das Modell interpretiert die Platzöffnung, das Bodenraster und die Randbebauung. Exakte Grenzen, Brunnen, Arkade, Bäume und Fassaden sind Annahmen. Die übrige Einkaufsstraße ist unverändert.',
    links:[['Hamburgische Architektenkammer · Bildtafel 1, S. 48, PDF','https://www.akhh.de/fileadmin/Kunden_Upload/Kammerversammlung-Berichte/KV_24_Praesentation_endg._f%C3%BCr_HP_kl.pdf#page=48'],['Archiv für Architektur · Werkverzeichnis Mohl, Nr. 152, PDF','https://www.saai.kit.edu/saai-pdf-bilder/saai7.pdf#page=10']]
  },
  10:{
    title:'Umweltbehörde',place:'Ottensen · Am Born',author:'Eigene Volumenstudie',year:'zum Wettbewerb 1991',
    facts:[['1991','Auslobung'],['45','Plan Ottensen'],['5','Modellgeschosse']],
    text:'Eine Behörde mitten im Wohnviertel. Die Auslobung von 1991 ist im Hamburgischen Architekturarchiv zusammen mit dem Bebauungsplan Ottensen 45 verzeichnet. Welche Wirkung hätte ein zusammenhängendes Verwaltungsgebäude am Park?',
    guide:'Vergleiche den Baukörper vom Grünzug aus. Der Lichthof zeigt, wie tief Tageslicht in einen geschlossenen Block gelangen könnte. Auf dem Dach ist die Nähe zur Nachbarbebauung sichtbar.',
    model:'Freie Standortstudie. Vom historischen Wettbewerb sind hier weder der Lageplan noch eine Teilnehmerzeichnung verfügbar. Als Annahme dient das Kerngebiet an der Nöltingstraße im späteren Plan von 1994. Der dort vermerkte Bürobau geht auf ein anderes Verfahren zurück. Innenhof, fünf Geschosse, Begrünung und Solardach sind eigene Entscheidungen.',
    links:[['Hamburgisches Architekturarchiv · M 31/2, PDF','https://www.architekturarchiv-web.de/downloads/buchliste.pdf#page=70'],['Ottensen 45 · Plankarte, PDF','https://daten-hamburg.de/infrastruktur_bauen_wohnen/bebauungsplaene/pdfs/bplan/Ottensen45.pdf'],['Ottensen 45 · Begründung, S. 5–6, PDF','https://daten-hamburg.de/infrastruktur_bauen_wohnen/bebauungsplaene/pdfs/bplan_begr/Ottensen45.pdf#page=5']]
  },
  17:{
    title:'City-West',place:'Ottensen · Bahnhof Altona',author:'Eigene Volumenstudie',year:'zur Planung 1968–1976',
    facts:[['8','Modellbauten'],['20','Etagen maximal'],['Westen','des Bahnhofs']],
    text:'Ein Gegenstück zur City Nord. Die Planung sah Bürohochhäuser westlich des Bahnhofs Altona vor. Dafür hätten Teile des gründerzeitlichen Ottensen weichen müssen. Initiativen aus dem Viertel setzten sich für den Erhalt der Häuser ein.',
    guide:'Am Bahnhof blickst du in das Viertel hinein. Vergleiche die gewachsene Ottenser Hauptstraße mit einem verbreiterten Boulevard. Von Westen aus siehst du die ganze Staffelung.',
    model:'Freies städtebauliches Experiment im dokumentierten Gebiet. Es gibt hier keinen historischen Parzellenplan. Um die Veränderung des Maßstabs zu zeigen, ersetzt die Studie einen Ausschnitt der heutigen Straßenblöcke durch acht Bürohäuser, Freiflächen und eine Durchgangsstraße. Standorte, Höhen, Verkehr und Architektur sind Annahmen.',
    links:[['Stadt Hamburg · 50 Jahre Städtebauförderung, Tafel 4, PDF','https://www.hamburg.de/resource/blob/286566/ab0531501e781a29fe03094e52a9c3d6/d-ausstellungstafeln-04-data.pdf'],['NDR · Stadtteilgeschichte und Protest','https://www.ndr.de/geschichte/chronologie/seit-1976-motte-mit-witz-und-raffinesse-gegen-spekulanten%2Cmotte-110.html']]
  },
  8:{
    title:'Kunsthalle',place:'Glockengießerwall',author:'Gottfried Böhm',year:'1986',
    facts:[['3','Dachspitzen'],['8','Modellstützen'],['2','Umläufe im Modell']],
    text:'Ein Museum auf Stelzen. Im Wettbewerb für die Erweiterung der Kunsthalle setzte Böhm die Ausstellungsräume hoch über den Platz. Eine Treppe schlingt sich um den Turm, oben setzen drei Pyramiden die Silhouette fort. Gebaut wurde die Galerie der Gegenwart von Oswald Mathias Ungers.',
    guide:'Sieh vom Platz unter den schmalen Fuß des Turms. Auf der Treppe bringt dich T nach oben. Du kannst unterwegs anhalten, über das Geländer zur Binnenalster blicken und mit der heutigen Dachlandschaft vergleichen.',
    model:'Freie räumliche Interpretation der Skizze in Abbildung 36 bei P. Kantzow. Die Proportionen folgen der Ansicht. Durchmesser, Höhe, Grundriss, Stützenzahl, Material und der genaue Verlauf der Außentreppe sind Schätzungen. Für das Modell wird die heutige Galerie samt Sockel ausgeblendet.',
    links:[['P. Kantzow · Abbildung 36 und S. 86, 94, 110, PDF','https://kups.ub.uni-koeln.de/2101/1/Dissertation_P.Kantzow_Gottfried_Boehm.pdf#page=313'],['Deutsches Architekturmuseum · Entwurfsarchiv, PDF','https://dam-online.de/wp-content/uploads/2020/05/B%C3%B6hmG_Suchausgabe.pdf#page=112'],['SZENE Hamburg · Wettbewerb um den Neubau','https://szene-hamburg.com/hamburger-kunsthalle-150-jahre/']]
  },
  9:{
    title:'Spiegel-Haus',place:'Deichtorplatz',author:'Jörg Friedrich + Partner',year:'1993',
    facts:[['1. Preis','Wettbewerb'],['14–19','Geschosse'],['≈ 65 m','Halle']],
    text:'Ein Nachrichtenhaus zwischen Stadt und Hafen. Der Entwurf für den Spiegel-Verlag verband mehrere Hochhausscheiben durch eine turmhohe Halle. Auf dem ehemaligen Marktgelände steht heute das Deichtorcenter. Der Verlag zog später auf die Ericusspitze.',
    guide:'Von der Oberbaumbrücke siehst du die Stahlrahmen und die Spitze des Hauses. In der Halle führen Stege zwischen den beiden Flügeln hindurch. Die vierte Perspektive zeigt den Bau von der anderen Seite des Wassers.',
    model:'Die Studie zeigt den 1993 prämierten und in der Buchbesprechung abgebildeten Zwischenstand. Das Grundstück folgt der Chronik des Deichtormarkts. Höhe und Geschosszahl sind belegt. Grundriss auf der heutigen Parzelle, Glashaut, Kerne und Stege sind aus der Perspektivzeichnung interpretiert.',
    links:[['Deutsches Architektenblatt · Perspektive, S. 7, PDF','https://www.akhh.de/fileadmin/Kunden_Upload/Deutsches_Architektenblatt/DAB_Lokalteil_Hamburg_Juli_2025.pdf#page=5'],['Quartier · Grundstück am Deichtormarkt, PDF','https://archiv.quartier-magazin.com/wp-content/themes/Quartier/images/PDF-Download/Quartier_18.pdf#page=7'],['ETH Zürich · Entwurf und Geschosse, PDF','https://www.e-periodica.ch/cntmng?pid=cen-002%3A1993%3A0%3A%3A334#page=2'],['Wettbewerbe aktuell · Ergebnis','https://www.wettbewerbe-aktuell.de/ergebnis/spiegel-haus-am-deichtor-13914']]
  },
  12:{
    title:'Dalmannkai',place:'HafenCity',author:'Baumschlager, Eberle & Grassmann',year:'2001',
    facts:[['6','Workshopteams'],['2','Hafenbecken'],['506 m','Modellkurve']],
    text:'Eine Welle zwischen Sandtorhafen und Grasbrookhafen. Der Workshop zur westlichen HafenCity brachte unter anderem eine geschwungene Gebäudezeile hervor. Sie sollte Wohnungen, Büros, Läden und Hotels so anordnen, dass sich das Quartier zu beiden Becken öffnet.',
    guide:'Vergleiche die Wellenlinie in der Draufsicht mit den heutigen Höfen. Auf dem Kaiserkai stehst du zwischen den nördlichen Riegeln und der Wohnzeile. Im Süden öffnen sich kleine Gärten.',
    model:'Die Achse folgt dem Lageplan im Arbeitsheft der HafenCity. Querriegel und nördliche Häuser sind vereinfacht. Geschosszahl, Fassaden, Durchlässe und Bepflanzung sind Annahmen. Der Kaispeicher A an der Spitze gehört zu Kapitel 11 und bleibt unabhängig umschaltbar.',
    links:[['HafenCity Hamburg · Workshop und Grundriss, S. 43–48, PDF','https://www.hafencity.com/_Resources/Persistent/5/f/e/3/5fe3e7d118f25454022d06a417be8ff7eec18a51/z_de_broschueren_7_arbeitsheft6_ger.pdf#page=47'],['Stadt Hamburg · Begründung zum Bebauungsplan, S. 7, PDF','https://www.daten-hamburg.de/infrastruktur_bauen_wohnen/bebauungsplaene/pdfs/bplan_begr/Hamburg-Altstadt32-Hafencity1.pdf#page=7']]
  },
  37:{
    chapter:16,title:'Fischmarkt',place:'St. Pauli · Pinnasberg',author:'Studie zur Flächensanierung',year:'1972',
    facts:[['16','Geschosse West'],['22','Geschosse Ost'],['142 m','Terrassenweg']],
    text:'Zwei Türme am St. Pauli Fischmarkt. Ein Rückblick auf den Wettbewerb für die westliche Innenstadt von 1972 beschreibt Läden, Lokale und Büros für die Passagierschifffahrt. Fußwege sollten eine Ebene über dem Verkehr verlaufen. Die geplanten Abrisse hätten das Leben der Anwohner tiefgreifend verändert.',
    guide:'Sieh vom Kai, wie sich die beiden Hochhäuser über das Ufer schieben. Gehe mit T an den Läden entlang. Über zwei Stege kommst du zur Terrasse am Wasser. Wechsle oben zwischen diesem Vorschlag und dem späteren Tchibo-Plan.',
    model:'Freie Studie nach dem Bericht in Schanzenleben, Dezember 1988, S. 19–20. Die Quelle nennt den Fischmarkt, die Geschosszahlen und die Wegeebene. Die genaue Position und Zuordnung der Türme, ihre Grundrisse, Geschosshöhen, Materialien, Läden und die Stege sind eigene Annahmen. Die Studie zeigt einen kleinen Teil der diskutierten Neuordnung. Die Buchabbildungen lagen nicht vor.',
    links:[['Archiv der Sozialen Bewegungen Hamburg · Schanzenleben, Ausgabe 12/1988, S. 19–20','https://asb.nadir.org/web_20261104/pinfo/einzelsatz.php?urlpara=2747'],['Architektenkammer Hamburg · Besprechung des Buchs, PDF','https://www.akhh.de/fileadmin/Kunden_Upload/Deutsches_Architektenblatt/DAB_Lokalteil_Hamburg_Juli_2025.pdf#page=5']]
  },
  16:{
    title:'Tchibo-Plan',place:'St. Pauli · Hafenstraße',author:'Planung am nördlichen Hafenrand',year:'1976',
    facts:[['2','Ebenen'],['317 m','Modellfront'],['1976','Bebauungsplan']],
    text:'Ein neues Gesicht für die Hafenstraße. An die Stelle der Mietshäuser sollte eine dicht bebaute Geschäftszone mit einer Konzernzentrale treten. Der Bebauungsplan von 1976 übernahm die Idee, den Fußverkehr und die Straße auf verschiedene Höhen zu legen.',
    guide:'Geh von der Hafenstraße auf die obere Terrasse. Wenn du auf „Heute“ wechselst, bleiben die Blickrichtung und die Höhe über den Häusern erhalten.',
    model:'Zum Kapitel über die Sanierung von 1969 bis 1972 zeigt diese Studie eine spätere Planung am selben Hafenrand. Die Staffelung folgt dem Modellfoto der Baubehörde von 1976. Lage der Baukörper, Ausdehnung, Höhen, Fenster und Terrasse sind aus dieser einen Perspektive frei abgeleitet. Ausgeblendet wird die heutige Bebauung des Streifens.',
    links:[['Perlenkette Hamburgs Hafenrand · Modell, S. 32, PDF','https://www.hcu-hamburg.de/fileadmin/documents/Professoren_und_Mitarbeiter/Prof._Dr._Kritzmann/perlenkette_hafenrand.pdf#page=31'],['Monika Sigmund · Sanierung und Verdrängung, PDF','https://www.junius-verlag.de/out/media/Beitrag_von_Monika_Sigmund_aus_WIR_WERDEN_NOCH_TANZEN.pdf#page=6']]
  },
  19:{
    title:'Inseln der Träume',place:'Altona · Neumühlen',author:'Theo Bosch · Hamburger Bauforum',year:'1985',
    facts:[['670 m','Modellstrand'],['2','Landungsstege'],['535 m','Außensteg']],
    text:'Vom Kai direkt an den Strand. Beim Hamburger Bauforum von 1985 zeichnete Theo Bosch einen langen Sandstreifen vor den Häusern, Stege über dem Wasser und einen gestreiften Leuchtturm. Die Stadt hatte zur Diskussion über die Zukunft des Ufers zwischen Neumühlen und Fischmarkt eingeladen.',
    guide:'Am Elbstrand kannst du bis zur Wasserlinie gehen. Folge einem der beiden Stege oder starte auf der Seebrücke mit T den Spaziergang am Wasser. Im Abendlicht blickst du nach Westen in Richtung Nordsee.',
    model:'Eine freie Übertragung der Perspektive „Strand und Inseln der Träume“ auf einen Abschnitt vor Neumühlen. Der konkrete Abschnitt, die Größe des Strands, die Wege, zwei symmetrische Leuchtfeuer und die Möblierung sind eigene Annahmen. Die bestehenden Häuser am Kai bleiben sichtbar.',
    links:[['Perlenkette Hamburgs Hafenrand · Zeichnung, S. 33, PDF','https://www.hcu-hamburg.de/fileadmin/documents/Professoren_und_Mitarbeiter/Prof._Dr._Kritzmann/perlenkette_hafenrand.pdf#page=32']]
  },
  27:{
    title:'Doppelbrücke',place:'Köhlbrand',author:'Hamburger Ausbauplanung',year:'1968',
    facts:[['325 m','Hauptöffnung'],['135 m','Pylone'],['88','Seile je Brücke']],
    text:'Zwei Paare von Pylonen über dem Hafen. 1968 sah die Verkehrsplanung eine stufenweise Erweiterung der Köhlbrandquerung vor. 1974 eröffnete die erste Brücke. Was wäre, wenn Hamburg eine zweite daneben gebaut hätte?',
    guide:'Am Deich siehst du die Silhouetten hintereinander. Wähle „Fahrbahn“ und fahre mit T von Westen auf die zusätzliche Brücke. Links liegt die Elbe. Rechts läuft die bestehende Fahrbahn mit.',
    model:'Gedankenexperiment zur historischen Verdoppelung. Die Strombrücke im Bestand folgt den Maßen des Gutachtens von 2022 und den Uferpunkten im Luftbild. Die zweite Brücke ist eine freie Kopie 38 Meter weiter nördlich. Seite und Abstand sind ungesichert. Zufahrten, Gründungen, Seilanschlüsse und Rampenhöhen sind vereinfacht. Der heutige Ersatzneubau ist ein anderes Vorhaben.',
    links:[['Bürgerschaft · Ausbauplanung von 1968, PDF','https://www.buergerschaft-hh.de/parldok/dokument/86324/zweite_koehlbrandquerung_in_die_planung_einbeziehen.pdf'],['WTM und MKP · Geometrie, S. 7–10, PDF','https://daten.transparenz.hamburg.de/Dataport.HmbTG.ZS.Webservice.GetRessource100/GetRessource100.svc/09dd5088-f1f1-4169-8a5e-f2d7737b0ea8/Upload__2022-01_WTM-MKP_MBS_Erhalt_Pylone_Nr49_geschwaerzt.PDF#page=7'],['NDR · Eröffnung und Tragwerk','https://www.ndr.de/geschichte/chronologie/hamburgs-koehlbrandbruecke-wahrzeichen-der-stadt-seit-1974%2Ckoehlbrandbruecke154.html']]
  },
  1:{
    title:'Chicago Square',place:'Elbbrücken',author:'Helmut Jahn · Murphy/Jahn',year:'2006',
    facts:[['350 m','Pyramide'],['2','Medientürme'],['5','Entwurfsteams']],
    text:'Ein neues Tor zur Stadt. Fünf Büros aus Chicago untersuchten, wie Hochhäuser am Ostende der HafenCity wirken könnten. Helmut Jahn setzte eine Pyramide an das Ende des Baakenhafens. Dazu kamen zwei Medientürme und ein schlanker Bau an der östlichen Spitze.',
    guide:'Sieh vom Baakenhafen entlang der Wasserachse auf die Pyramide. Der Panoramablick auf halber Höhe zeigt, wie weit der Turm die Innenstadt überragt hätte.',
    model:'Ergänzende Studie zur Hamburger Hochhausplanung. Die Grundidee und die Höhe der Pyramide folgen dem Bericht in Chicago Architect. Die Studie zeigt vier Hochpunkte. Standorte, Breiten, die übrigen Höhen und die Fassaden sind nach der Modellansicht frei interpretiert. Auf den beiden Medientürmen erscheint eine eigens gestaltete Karte des Hafens.',
    links:[['Chicago Architect · Modell und Projektbericht, S. 37–39, PDF','https://www.usmodernist.org/AIACH/AIACH-2009-05-06.pdf#page=37'],['BauNetz · Chicago Five, 2006','https://www.baunetz.de/meldungen/Meldungen_Hochhausstudien_fuer_Hamburger_HafenCity_vorgestellt_23014.html']]
  },
  4:{
    place:'HafenCity – Kleiner Grasbrook',author:'Hadi Teherani · BRT Architekten',year:'2004',
    facts:[['700 m','Länge'],['60 m','Breite'],['1.000','Wohnungen']],
    text:'Ein Stück Stadt über dem Fluss. In der Verlängerung des Lohseparks sollten zwei Häuserzeilen über den Baakenhafen und die Norderelbe führen. Dazwischen lag ein öffentlicher Park, darunter eine Straße.',
    guide:'Auf der Promenade startet die Taste T einen Spaziergang. Mit der Maus kannst du dich dabei umsehen. Durch die Lücken zwischen den Häusern gelangst du auf den sechs Meter breiten Außenweg. Von dort siehst du Richtung Elbphilharmonie.',
    model:'Die Studie folgt den Ansichten von 2004–2006 und den im Bürgerdialog genannten Maßen. Die Trasse orientiert sich am Lohsepark. Die Straßenrampen sind etwa 80 Meter lang. Zwischen den Beeten öffnen sich verglaste Einblicke zur unteren Ebene. Die schrägen Glasabschlüsse folgen den Perspektiven. Ihr Überstand und die geschwungenen Fenster dahinter sind geschätzt. Auch Zahl und Anordnung der Öffnungen, Stützen, Höhen, Bürohäuser am Baakenhöft, Fassaden und Zugänge sind angenähert. Die Vorplätze sind frei gestaltet. Die nördliche Zufahrt trifft auf die Versmannstraße. Der südliche Straßenanschluss und der Verkehr sind illustrativ. Mit dem Uni-Campus endet die südliche Rampe am Vorplatz. Die heutige Baakenhafenbrücke und 14 Gebäudeobjekte im Bereich der Studie werden ausgeblendet.',
    links:[['Projektseite von Hadi Teherani','https://www.haditeherani.com/projekt/living-bridge'],['Fünf Entwurfsansichten bei BauNetz','https://www.baunetz-architekten.de/hadi-teherani/4220591/projekt/4743060'],['Hamburger Bürgerdialog 2007–2008 · PDF','https://beteiligungskompass.org/media/123-_32_Living_Bridge_Wohnbruecke_ueber_die_Elbe.pdf']]
  },
  5:{
    place:'Magdeburger Hafen',author:'Rem Koolhaas · OMA',year:'2008',
    facts:[['72,6 m','Schnitthöhe'],['13,8 m','Terrasse'],['2008','Variante']],
    text:'Wie viel Himmel passt in ein Museum? OMA stapelte Ausstellungsräume zu einem stehenden Ring. Die Öffnung in seiner Mitte sollte den Blick zwischen HafenCity und Elbe freigeben.',
    guide:'Betrachte das Gebäude vom Kai und wechsle dann auf die Terrasse. Mit der Living Bridge im selben Stadtbild siehst du, wie nah die beiden Projekte beieinander gelegen hätten.',
    model:'Die Höhenstufen und die Öffnung folgen dem veröffentlichten Schnitt von OMA. Tiefe, Oberflächen und Position auf dem Grundstück am Westufer des Magdeburger Hafens sind geschätzt. Die unterirdischen Räume sind ausgelassen.',
    links:[['OMA · Hamburg Science Center','https://www.oma.com/projects/hamburg-science-center'],['Gebäudeschnitt von OMA','https://cdn.sanity.io/images/5azy6oei/production/7696322cbd9178fdebb27959eb6cb1657a69358f-3671x2923.jpg'],['HafenCity 15 · Planbegründung, PDF','https://archiv.transparenz.hamburg.de/hmbtgarchive/HMDK/hafencity15_24120_snap_1.PDF#page=62']]
  },
  6:{
    place:'Baumwall · Neustadt',author:'gmp · von Gerkan, Marg und Partner',year:'1980er',
    facts:[['1. Preis','gmp'],['12','Teilnehmer'],['2. Preis','ausgeführt']],
    text:'Ein geschlossener Block hinter der Flutschutzmauer. Der erste Preis für das Verlagshaus setzte auf einen durchgehenden Rand entlang der Straßen. Den Auftrag bekamen schließlich Steidle und Kiessler mit ihrer offenen Folge von Gebäuderiegeln.',
    guide:'Vergleiche von den Vorsetzen aus die beiden Fassaden am Hafenrand. Der Dachblick zeigt, wie die Höfe im Block vor dem Straßenverkehr geschützt wären.',
    model:'Freie Studie zum Prinzip der Blockrandbebauung auf dem Grundstück des heutigen Verlagsbaus. Lage und Zahl der Innenhöfe, Material, Eingang, Dachaufbau und Geschosse sind eigene Annahmen. Für den Wettbewerb werden 1985 und in der Hamburger Chronologie 1983 genannt. Eine zuvor für eine Elbtunnelzufahrt reservierte Fläche wurde dafür freigegeben.',
    links:[['Perlenkette Hamburgs Hafenrand · Chronologie, S. 32, PDF','https://www.hcu-hamburg.de/fileadmin/documents/Professoren_und_Mitarbeiter/Prof._Dr._Kritzmann/perlenkette_hafenrand.pdf#page=31'],['Entwicklungsstadt · Blockrand und gebautes Ensemble','https://www.entwicklungsstadt.de/revitalisierung-des-gruner-jahr-gebaeudes-bis-2027-geplant/']]
  },
  11:{
    place:'Kaispeicher A',author:'Benthem Crouwel',year:'2001',
    variants:['Benthem Crouwel','Dominique Perrault','Gigon Guyer'],
    variantNotes:['Der erste Preis ging nach Amsterdam. Zwei niedrige Gebäudeflügel fassen einen dreieckigen Hof. Am Ostende erhebt sich eine geknickte gläserne Scheibe.','Der zweite Preis ging an Dominique Perrault. Eine gerade Scheibe aus Glas steht quer über den niedrigeren, in Segmente geteilten Baukörpern.','Der dritte Preis ging nach Zürich. Vier farbige, gegeneinander gedrehte Prismen teilen sich einen massiven Sockel.'],
    facts:[['120','Beiträge'],['3','Varianten'],['90 m','Siegerentwurf']],
    text:'Ein Medienstandort anstelle der Elbphilharmonie. 2001 suchte Hamburg nach einer neuen Nutzung für den Kaispeicher A. Digitale Wirtschaft, Studios und Wohnungen sollten an der westlichen Spitze des Grasbrooks zusammenkommen.',
    guide:'Wechsle die Preisträger am selben Blickpunkt. Mit „Heute“ holst du die Elbphilharmonie zurück.',
    model:'Die Baukörper orientieren sich am vermessenen Umriss und an den drei veröffentlichten Wettbewerbsmodellen. Die Höhe der Siegerstudie folgt dem damaligen Wettbewerbsbericht. Geschossgliederung, Farben, Gebäudetiefen und die Höhen der übrigen Varianten sind angenähert.',
    links:[['Wettbewerbe aktuell · Modelle der drei Preisträger','https://www.wettbewerbe-aktuell.de/ergebnis/mediacityport-hamburg-hafencity-13938'],['BauNetz · Wettbewerbsentscheidung 2001','https://www.baunetz.de/meldungen/Meldungen-Wettbewerb_fuer_die_Hamburger_HafenCity_entschieden_9657.html'],['Zeitgenössischer Bericht · taz','https://taz.de/Das-neue-Wahrzeichen-der-Stadt/%211150735/']]
  },
  13:{
    place:'Reeperbahn · St. Pauli',author:'Planungsring Mumm · Sven Fuchs',year:'2004',
    facts:[['1. Preis','Wettbewerb'],['800','rote Leuchten'],['4 m','Anstieg im Westen']],
    text:'Ein Platz, auf dem du Nachrichten hinterlassen kannst. Uwe Mumm und Sven Fuchs wollten dafür rote Leuchten in den Edelstahlboden einlassen. Die Stadt entschied sich später für einen anderen Wettbewerbsbeitrag mit zwei verschiebbaren Bühnen.',
    guide:'Wähle „Text schreiben“ und dann „Nachts von oben“. In der Draufsicht kannst du deine Nachricht lesen. Mit „Lichtwelle“ laufen die roten Punkte wieder über den Platz. „Lichtfeld“ und T starten den Spaziergang.',
    model:'Grundriss und Schnitt von 2004 zeigen zwei Felder an der Taubenstraße und einen erhöhten Westteil. Der zeitgenössische Bericht nennt 800 rote Leuchten. Die Aufteilung in acht Reihen mit 28 und 72 Spalten, Schrift, Lichtwelle, Reaktion auf Schritte, Sitzstufen und die Darstellung der Unterseite sind Annahmen. Die Bühnenelemente des heutigen Platzes und das Straßenbild sind vereinfacht. Der Text erscheint nur lokal.',
    links:[['Planungsring Mumm · Lageplan, Schnitte und Modell','https://www.planungsring.eu/projekt/spielbudenplatz-hh'],['BauNetz · Lampenzahl und Platzlänge','https://www.baunetz.de/meldungen/Meldungen-Wettbewerb_fuer_die_Reeperbahn_in_Hamburg_entschieden_17419.html'],['taz · Vier Meter Anstieg und Lichtbotschaften','https://taz.de/Disco-Boden-fuer-den-Spielbudenplatz/%21733744/'],['Kunstforum · Stahl und Licht','https://www.kunstforum.de/en/article/aktionen-plane-projekte-111/'],['BauNetz · Entwurfswechsel','https://www.baunetz.de/meldungen/Meldungen-Entwurfswechsel_beim_Umbau_der_Reeperbahn_in_Hamburg_18803.html'],['Spengler Wiescholek · Bühnen','https://spengler-wiescholek.de/portfolio/spielbudenplatz']]
  },
  14:{
    place:'Hammaburg-Platz',author:'Auer Weber',year:'2005',
    facts:[['1. Preis','Wettbewerb'],['2005','Entwurfsjahr'],['39','Sitze heute']],
    text:'Ein gläserner Bau und ein Backsteinhaus an einem der ältesten Siedlungsorte Hamburgs. Hier sollten unter anderem die Zentralbibliothek, ein archäologisches Zentrum und Wohnungen Platz finden. Die Stadt entschied sich später für eine Grünfläche.',
    guide:'Schau von der Domstraße über den Platz. Die weißen Sitze im heutigen Park markieren Pfeiler des abgebrochenen Mariendoms. Mit V legst du die Glashülle über die heutige Wiese.',
    model:'Formstudie nach der Beschreibung von Hermann Hipp und der Perspektive in der Buchbesprechung. Die beiden Baukörper und die Materialwahl sind belegt. Für ihre genaue Anordnung, die Facetten, Höhe und Geschosszahl lag kein bemaßter Plan vor. Die Positionen der 39 heutigen Sitze sind dem Luftbild von 2026 entnommen.',
    links:[['Architektenkammer Hamburg · Domplatz, Abbildung 3, S. 6, PDF','https://www.akhh.de/fileadmin/Kunden_Upload/Deutsches_Architektenblatt/DAB_Lokalteil_Hamburg_Juli_2025.pdf#page=4'],['Stadt Hamburg · Hamburgs Wiege, S. 12 und 27, PDF','https://www.hamburg.de/resource/blob/277256/f0a99570b020a9c0dee9341693c416ce/broschuere-domplatz-data.pdf#page=12'],['Wettbewerbe aktuell · Domplatz','https://www.wettbewerbe-aktuell.de/ergebnis/neugestaltung-domplatz-hamburg-152187'],['R. Jóźwik · Der Domplatz als öffentlicher Raum, PDF','https://yadda.icm.edu.pl/baztech/element/bwmeta1.element.baztech-92ebb97c-2955-43ca-b34c-cc2daad8759d/c/jozwik_modern-day_public_ceer_2015_17_05.pdf#page=5']]
  },
  15:{
    place:'Klosterwall',author:'Piet und Wim Eckert · E2A',year:'2017',
    facts:[['2. Preis','geteilt'],['2','Innenhöfe'],['1','Hotelturm']],
    text:'Wie hätte ein neuer Eingang ins Kontorhausviertel ausgesehen? E2A trennten das Hotel an der Steinstraße vom langen Block mit Wohnungen und Büros. Zwischen beiden Baukörpern öffnet sich der Blick zum Johanniswall.',
    guide:'Sieh vom Klosterwall entlang der Fassaden. Aus der Luft erkennst du die beiden Innenhöfe. „Heute“ blendet die inzwischen entstandene Bebauung ein.',
    model:'Die Studie zeigt den Zürcher Wettbewerbsbeitrag. Grundfigur, Durchgang und Geschossrhythmus folgen dem Schwarzplan, der Axonometrie und den Perspektiven von E2A. Abmessungen, Geländesockel und Fensterteilung sind angenähert. Der frühere City-Hof der Nachkriegszeit ist nicht Gegenstand der Darstellung.',
    links:[['E2A · Klosterwall, Pläne und Ansichten','https://www.e2a.ch/de/node/373'],['BauNetz · Wettbewerbsentscheid','https://www.baunetz.de/meldungen/Meldungen-Wettbewerbsentscheid_in_Hamburg_5072856.html'],['ICOMOS · Stellungnahme, PDF','https://dokumente.hamburg.de/resource/blob/105620/73048f0f3f53d1b4241d9a4199de8a50/d-pm-stellungnahme-icomos-data.pdf#page=17']]
  },
  20:{
    place:'Kontorhausviertel',author:'Vogt Landschaftsarchitekten',year:'2021',
    facts:[['2. Preis','Wettbewerb'],['2021','Entwurf'],['Granit','Belag']],
    text:'Was würde aus einem Parkplatz ohne Autos? Vogt entwickelten für die Freiräume zwischen den Kontorhäusern einen durchgehenden Boden aus Naturstein. Bauminseln sollten Regenwasser aufnehmen, die Platzmitte sollte frei bleiben.',
    guide:'Stell dich an den nördlichen Rand und sieh zum Chilehaus. Anschließend geh über den Platz in Richtung des geschwungenen Sitzbogens.',
    model:'Teilstudie des Burchardplatzes. Die Gruppen der Bäume, die offene Fläche und der Bogen im Süden folgen dem veröffentlichten Lageplan. Ausstattung, Höhe der Bäume, Belag und Nutzung sind illustrativ. Der weitere Umbau des Quartiers und die Zisterne sind ausgelassen.',
    links:[['Vogt · Lageplan und Erläuterung bei Competitionline','https://www.competitionline.com/de/news/ergebnisse/aufwertung-burchardplatz-und-kontorhausviertel-in-hamburg-417829/prizegroup/2-preis-143283.html'],['Stadt Hamburg · Wettbewerb 2021','https://www.hamburg.de/politik-und-verwaltung/behoerden/behoerde-fuer-kultur-und-medien/aktuelles/pressemeldungen/2021-09-28-bsw-umgestaltung-borchardplatz-519772']]
  },
  22:{
    place:'Kleiner Grasbrook',author:'gmp Architekten',year:'2015',
    facts:[['60.000','Stadion'],['17.000','Schwimmhalle'],['15.000','Olympiahalle']],
    text:'Olympische Spiele im Hafen. 2015 entwarf das Team um Volkwin Marg und Nikolaus Goetze die Sportstätten für die Hamburger Bewerbung um die Spiele 2024. Nach dem Referendum zog die Stadt ihre Bewerbung zurück.',
    guide:'Vom Spielfeld blickst du unter den geschwungenen Dachrand. Aus der Luft siehst du die Sporthallen auf beiden Seiten des Stadions. Die Zahlen oben geben die geplanten Sitzplätze an.',
    model:'Teilstudie des Sportstättenensembles. Die Lage wurde aus dem Masterplan über die Uferspitzen abgeleitet. Höhen, Ränge, Stege, Spielfeld und Hallen sind schematisch. Das Olympische Dorf, die Anpassung der Hafenbecken und die spätere Nachnutzung sind nicht dargestellt.',
    links:[['gmp · Masterplan und Stadionansichten','https://www.gmp.de/de/projekte/10696/olympische-und-paralympische-spiele-2024']]
  },
  23:{
    title:'Universität am Hafen',place:'Kleiner Grasbrook',author:'gmp Architekten · Szenario 3',year:'2009',
    facts:[['60 × 60 m','Baufelder'],['3','Baustreifen'],['2','Hochhäuser']],
    text:'Zwischen Seminaren an die Elbe. Das dritte Szenario der Hamburger Entwicklungsstudie sah vor, die Naturwissenschaften auf die Fläche des Überseezentrums zu verlagern. Eine Allee verbindet die offenen Höfe am Moldauhafen mit dem zentralen Platz.',
    guide:'Geh über den Campusplatz zum Kai oder blick von Norden auf die Silhouette. Am selben Standort lässt sich auch der spätere Olympiaplan einblenden. Die Entwürfe beanspruchen teilweise dieselbe Fläche.',
    model:'Die Studie folgt den Abbildungen 76 bis 82 der Entwicklungsstudie vom April 2009. Die Baufelder waren als flexibles Raster gedacht. Höhen und Fassaden sind frei interpretiert. Dargestellt ist der nördliche Campus. Das Dresdner Ufer, neue Elbquerungen und die übrigen Szenarien sind ausgespart.',
    links:[['Stadt Hamburg · Entwicklungsstudie, Szenario 3, PDF','https://epub.epflicht.hamburg/files/2079/langfassung_entwicklungsstudie_niedrigaufgeloest.pdf#page=185'],['gmp · Lageplan und Freiflächen, PDF','https://epub.epflicht.hamburg/files/2079/langfassung_entwicklungsstudie_niedrigaufgeloest.pdf#page=189'],['Katalog der Staats- und Universitätsbibliothek','https://katalogplus.sub.uni-hamburg.de/vufind/Record/599715979']]
  },
  24:{
    place:'Wallring · Neustadt',author:'Hamburger Verkehrsplanung',year:'1950er',
    facts:[['1,98 km','im Modell'],['4','Fahrstreifen'],['8 m','über der Straße']],
    text:'Ein zweiter Straßenraum über der Esplanade. Der Wallring sollte zur Stadtautobahn werden. Im Osten entstand der Wallringtunnel. Die Hochstraße von der Lombardsbrücke zum Millerntor blieb ein Plan.',
    guide:'Sieh zuerst von der Esplanade unter das Bauwerk. Wähle anschließend „Fahrbahn“ und fahre mit T entlang der Wallanlagen nach Westen. Durch Umschalten siehst du die Straße aus der Luft.',
    model:'Freie Trassenstudie zwischen den beiden im historischen Rückblick genannten Endpunkten. Sie folgt Esplanade, Gorch-Fock-Wall und Holstenwall. Verlauf, Querschnitt, Viadukthöhe, Rampen, Beschilderung und Pfeiler sind Annahmen. Verknüpfungen mit dem übrigen Straßennetz fehlen.',
    links:[['Oliver Schirg · Hamburger Abendblatt, S. 2, PDF','https://verkehrswende-hamburg.net/wp-content/uploads/2017/03/1958-Die-irre-Vision-von-einer-Hamburger-Stadtautobahn-26032016.pdf#page=2']]
  },
  25:{
    title:'Baumwalltunnel',place:'Baumwall – Steinwerder',author:'Hamburger Verkehrsplanung',year:'1955–1977',
    facts:[['1,16 km','Ausschnitt'],['2','Richtungen'],['28 m','Modelltiefe']],
    text:'Eine weitere Straße unter dem Fluss. Lange diskutierte Hamburg eine Querung am Baumwall. Sie sollte die Innenstadt mit dem Hafen verbinden. Auch spätere Pläne für eine Hafenautobahn griffen den Gedanken auf.',
    guide:'Der Schnitt öffnet die Elbe bis zur Fahrbahn. Von unten ist der Tunnel geschlossen. Wähle „Durchfahrt“ und drücke T oder stelle dich auf den schmalen Seitenweg.',
    model:'Schematischer Abschnitt unter der Norderelbe. Der Rückblick und die Karte von 1979 belegen den Korridor. Trassenachse, Tiefe, Länge des Ausschnitts, Querschnitt und Beleuchtung sind eigene Annahmen. Die Einfahrten und die weitere Verbindung Richtung Spreehafen liegen außerhalb der Studie.',
    links:[['Hamburger Abendblatt · Vorgeschichte, S. 2, PDF','https://verkehrswende-hamburg.net/wp-content/uploads/2017/03/1958-Die-irre-Vision-von-einer-Hamburger-Stadtautobahn-26032016.pdf#page=2'],['Michael Rothschuh · Plan der Hafenquerspange, S. 11, PDF','https://www.hamburg-fuer-die-elbe.de/wordpress/wp-content/uploads/2013/10/hafenquerspange-geschichte.pdf#page=11'],['Wilhelmsburger InselRundblick · Rückblick, S. 8, PDF','https://inselrundblick.de/wp-content/uploads/2021/09/2019_07.pdf#page=8']]
  },
  28:{
    title:'Alstergarage',place:'Binnenalster',author:'Hamburgplan · Günter Timm',year:'2005',
    facts:[['4.000','Stellplätze'],['2','Parkebenen'],['Westen','der Binnenalster']],
    text:'Ein Parkhaus unter dem Wasser. Ein 2005 wieder aufgegriffener Vorschlag sah Platz für rund viertausend Autos im westlichen Teil der Binnenalster vor. Zu Fuß sollte man die Innenstadt über den Jungfernstieg erreichen.',
    guide:'Der Schnitt öffnet die Wasseroberfläche und nimmt die Hälfte des oberen Parkdecks ab. Auf den beiden Parkebenen kannst du unter der Alster umhergehen. Wenn du dort „Heute“ wählst, liegt dein Standort unter Wasser.',
    model:'Schematischer Schnitt nach dem zeitgenössischen Bericht. Die Fläche von 198 × 288 Metern ist eine eigene Ableitung aus der Zahl der Stellplätze. Lage im westlichen Becken, Tiefe, Stützen, Licht und Markierungen sind Annahmen. Zufahrten und Zugänge sind ausgespart.',
    links:[['Die Welt · Parkplatz unter der Binnenalster, 2005','https://www.welt.de/print-welt/article363354/Parkplatz-unter-der-Binnenalster.html']]
  },
  29:{
    place:'Hauptbahnhof – Hammerbrook',author:'Magnetschnellbahn Berlin–Hamburg',year:'1990er',
    facts:[['292 km','Gesamtstrecke'],['53 min','bis Berlin'],['2,84 km','im Modell']],
    text:'Ein neues Dach für den Hauptbahnhof. Die Magnetschwebebahn sollte südlich der Bahnhofshalle starten und am Hühnerposten vorbei Richtung Högerdamm fahren. Der nächste Halt war in Moorfleet geplant. Anfang 2000 endete das Projekt.',
    guide:'Geh auf den Bahnsteig und sieh dir den Zug unter dem Glasraster an. In der Zugfahrt startet T die Ausfahrt nach Osten. Über den Regler kannst du an einer bestimmten Stelle halten und den Blick aus dem Fahrzeug mit dem heutigen Hamburg vergleichen.',
    model:'Ausgewählt ist die südliche Station aus dem NDR-Bericht. Das T-förmige Dach orientiert sich am Modellfoto. Die Abmessungen der Fahrzeugsektionen folgen dem TR08. Gleisachse, Höhen, Brücke, Stützen, Führerstand und Fahrgeschwindigkeit sind angenähert. Dargestellt ist der Anfang der Strecke innerhalb des Stadtmodells.',
    links:[['NDR · Entwurf der Station und Streckenbeschreibung','https://www.ndr.de/geschichte/chronologie/Vor-30-Jahren-Transrapid-Hamburg-Berlin-geplant%2Ctransrapid323.html'],['Bundestag · Diskussion um die Einfahrt, 1997, PDF','https://dserver.bundestag.de/btd/13/090/1309097.pdf'],['Federal Railroad Administration · TR08, Tab. 1-1, PDF','https://rosap.ntl.bts.gov/view/dot/8507/dot_8507_DS1.pdf#page=43']]
  },
  30:{
    place:'Hauptbahnhof – Jungfernstieg',author:'Hamburger Hochbahn',year:'2010',
    facts:[['4','Linien im Netz'],['85','Haltestellen'],['1,33 km','im Modell']],
    text:'Mit der Stadtbahn zur Binnenalster. Die Hochbahn plante ein Netz mit mehr als 50 Kilometern Länge. Der erste Bauabschnitt sollte im Norden beginnen. Ein späterer Korridor führte vom Hauptbahnhof zum Jungfernstieg und weiter nach Norden.',
    guide:'Steig in der Mönckebergstraße auf den Bahnsteig. Bei der Mitfahrt verlässt du den Hauptbahnhof Richtung Rathaus und fährst über die Reesendammbrücke an die Binnenalster. T startet und stoppt die Bahn.',
    model:'Freie Trassenstudie im Korridor des Zielnetzes von 2010. Gleise, Straßenwahl und vier Haltestellen sind eine Interpretation auf dem heutigen Straßengrundriss. Das Erscheinungsbild der Bahn orientiert sich an der damaligen Visualisierung. Der Abschnitt gehörte nicht zum ersten Bauabschnitt.',
    links:[['Hochbahn · Die Stadtbahn, S. 2–3 und 6–13, PDF','https://www.lok-report.de/images/news/news_2021_49/hha_stadtbahn-studie-2010_prellbock.pdf#page=2'],['Stadt Hamburg · Entwicklung des Schienennetzes, PDF','https://www.hamburg.de/resource/blob/192884/9f0d5284eda588d0cd9fea1b76a21621/vortrag-historie-schienenentwicklung-wolfgang-maertens-data.pdf#page=10']]
  },
  31:{
    place:'St. Pauli – Steinwerder',author:'Stage Entertainment · Doppelmayr',year:'2014',
    facts:[['1,37 km','Fahrt im Modell'],['24','Gondeln'],['135 m','Südstütze']],
    text:'Vom Millerntor über die Landungsbrücken bis zu den Musicaltheatern. Über dem Fluss sollten die Gondeln hoch genug schweben, um der Schifffahrt mindestens 80 Meter Platz zu lassen. 2014 lehnte ein Bürgerentscheid die Seilbahn ab.',
    guide:'Am Millerntor stehst du vor der Station. Der Blick vom Elbufer zeigt die Stütze auf Steinwerder. Wähle die Gondel und ziehe den Regler ganz nach links. T startet die gut vierminütige Fahrt von St. Pauli über den Alten Elbpark und die Landungsbrücken.',
    model:'Die nördliche Teilstrecke beginnt am Parkeingang vor der alten Feuerwache und endet westlich der Musicaltheater. Die Station am Millerntor, die geschwungenen Stützen und die Kabinen folgen den Ansichten von KKP. Die Südstation ist frei gestaltet. Die genauen Standorte, Maße, Innenräume, die Seilkurve und das Tempo sind angenähert. Die Stützen sind hier rund 92 und 135 Meter hoch. Je nach Planungsstand weichen die Angaben ab. 2012 war von 1,5 Kilometern die Rede. In der Studie legen die Gondeln zwischen den Bahnsteigen rund 1,37 Kilometer zurück.',
    links:[['KKP Architekten · Station, Stützen und Kabinen','https://www.kk-p.de/hamburger-seilbahn/'],['Lage am Parkeingang · Angaben der Bürgerinitiative, 2014','https://keine-seilbahn.de/fragen-antworten.html'],['Bürgerinitiative · Größenvergleich und Fotomontagen, 2014','https://keine-seilbahn.de/bilder/index.html'],['WELT · Streckenlänge und Zahl der Gondeln, 2012','https://www.welt.de/regionales/hamburg/article109762350/Tourismusprojekt-Olaf-Scholz-kuemmert-sich-um-Hamburgs-Seilbahn.html'],['KIT · Praxis urbaner Luftseilbahnen, PDF','https://www.itas.kit.edu/pub/v/2017/repu17a.pdf#page=57'],['Bürgerentscheid 2014 · taz','https://taz.de/Buergerentscheid-ueber-Seilbahn-Bau-in-Hamburg/%215034524/']]
  }
}

// Chapter numbers come from the printed index. Internal IDs above 35
// denote further independent studies, with their own comparison mask.
export const chapterFor=id=>chapters[(studies[id]?.chapter??Number(id))-1]
export const studyIds=chapters.flatMap(c=>c.id===1?[36,1]:c.id===2?[39,2]:c.id===16?[37,16]:[c.id])
export const numberOf=id=>id===36?'01a':id===1?'01b':id===39?'02a':id===2?'02b':id===37?'16a':id===16?'16b':String(id).padStart(2,'0')
export const titleOf=id=>studies[id].title||chapterFor(id).title

// Visitor-facing catalogue organised by parts of Hamburg and infrastructure.
// The original identifiers remain stable for existing deep links and PNGs.
export const collectionGroups=[
  {prefix:'H',title:'HafenCity und Elbufer',ids:[4,5,12,36,11,1,21,22,23,6]},
  {prefix:'I',title:'Altstadt und Innenstadt',ids:[7,8,9,14,15,20,28]},
  {prefix:'W',title:'St. Pauli und Altona',ids:[13,37,16,19,17,10]},
  {prefix:'O',title:'Hammerbrook und Osten',ids:[39,2,3,18]},
  {prefix:'V',title:'Verkehr und Hafeninfrastruktur',ids:[31,25,27,24,29,30,26,32]}
]
export const collectionIds=collectionGroups.flatMap(group=>group.ids)
export const collectionGroupOf=id=>collectionGroups.find(group=>group.ids.includes(id))
export function collectionCodeOf(id){
  const group=collectionGroupOf(id)
  return group.prefix+(group.ids.indexOf(id)+1)
}

export const methods={
  plan:{title:'Nach Plan',note:'Eine Zeichnung zeigt Grundriss, Schnitt oder Lage. Höhen und Details sind teilweise ergänzt.'},
  view:{title:'Nach Ansicht',note:'Perspektiven oder Modellfotos zeigen die Hauptform. Verdeckte Seiten und Tiefen sind interpretiert.'},
  free:{title:'Freie Studie',note:'Quellen belegen die Idee oder den Ort. Die räumliche Ausarbeitung ist eine eigene Interpretation.'},
  later:{title:'Spätere Variante',note:'Das Modell zeigt eine später dokumentierte Planung am Standort oder zu einem ähnlichen Thema.'},
  theme:{title:'Themenbeispiel',note:'Ein ergänzender, öffentlich dokumentierter Entwurf.'}
}
const sources={
  plan:[5,12,13,15,20,22,23,26],
  view:[4,7,8,9,11,14,19,29,31,36],
  free:[6,10,37,17,18,21,24,25,27,28,30,32],
  later:[39,2,3,16],
  theme:[1]
}
for(const [type,ids] of Object.entries(sources))for(const id of ids)studies[id].basis=type
export const methodOf=id=>methods[studies[id].basis]
